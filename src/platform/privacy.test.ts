import { afterEach, describe, expect, it, vi } from 'vitest';
import { activeClock, measuredScreen, measuredScreens } from './activityClock';
import { batchPayload } from './outbox';
import { CONSENT_VERSION, NOTICE_VERSION, USAGE_RETENTION_DAYS } from '../legal/privacy';
import { CATALOG } from '../gamecenter/catalog';
import { BUILTIN_PLAYS } from '../plays';
import { FILMS, filmId } from '../films/data';
import migration from '../../supabase/migrations/20261207000100_platform_privacy.sql?raw';

const fixture = vi.hoisted(()=>({
  configured:true,
  family:false,
  player:null as {id: string; name: string; device: string} | null,
  send:vi.fn(async () => true),
}));
vi.mock('../sync/auth',()=>({supabaseConfigured:()=>fixture.configured,sendAnonymousUsage:fixture.send}));
vi.mock('../sync/client',()=>({familyConnection:()=>fixture.family}));
vi.mock('./workspace',()=>({
  get managedPlayer() { return fixture.player; },
  get managedWorkspace() { return !!fixture.player; },
  playerBinding:()=>fixture.player,
}));

import { anonymousUsageEnabled, collectFeature, collectScreen, flushAnonymousUsage, mergeUsage, setAnonymousUsage, updateUsageConsent } from './usage';

describe('Active service and screen time',()=>{
  it('counts a visible, recent interaction once and stops when idle, hidden, paused or delayed',()=>{
    const clock=activeClock(0);
    expect(clock.tick(1000,1000,true,false)).toBeUndefined();
    clock.interact(1000);
    expect(clock.tick(2000,2000,true,false)).toBe(2);
    expect(clock.tick(2100,2100,true,false)).toBeUndefined();
    expect(clock.tick(3000,3000,false,false)).toBeUndefined();
    expect(clock.tick(4000,4000,true,true)).toBeUndefined();
    expect(clock.tick(6000,6000,true,false)).toBeUndefined();
    for(let time=7000;time<31000;time+=1000) clock.tick(time,time,true,false);
    expect(clock.tick(31000,31000,true,false)).toBeUndefined();
    clock.reset(31000);
    expect(clock.tick(32000,32000,true,false)).toBeUndefined();
    expect(measuredScreen()).toBe('home');
    expect(measuredScreen('filmler')).toBe('filmler');
    expect(measuredScreen('ozetler')).toBe('ozetler');
    expect(measuredScreen('gizlilik')).toBeUndefined();
  });

  it('produces bounded 60-bit service minutes regardless of usage consent',()=>{
    const seconds=[117,118,118,120,121, -1,Number.NaN];
    expect(batchPayload(seconds.map((second,index)=>({key:String(index),player:'synthetic',second}))).p_minutes)
      .toEqual([{at:60000,mask:'0'.repeat(57)+'110'},{at:120000,mask:'11'+'0'.repeat(58)}]);
  });

  it('keeps published documents, routes and usage catalog compatible with the database',()=>{
    expect(migration).toContain(`select '${NOTICE_VERSION}'::text`);
    expect(migration).toContain(`select '${CONSENT_VERSION}'::text`);
    expect(migration).toContain(`interval '${USAGE_RETENTION_DAYS} days'`);
    for(const ref of [...measuredScreens,...CATALOG.map(entry=>entry.id),...BUILTIN_PLAYS.map(play=>play.id),...FILMS.map(filmId)])
      expect(migration).toContain(`'${ref}'`);
  });
});

describe('Optional statistics',()=>{
  function browser() {
    const saved=new Map<string,string>();
    vi.stubGlobal('localStorage',{
      getItem:(key:string)=>saved.get(key)??null,
      setItem:(key:string,value:string)=>saved.set(key,value),
      removeItem:(key:string)=>saved.delete(key),
    });
    vi.stubGlobal('navigator',{onLine:true});
  }
  afterEach(()=>{
    setAnonymousUsage(false);
    updateUsageConsent();
    fixture.configured=true;fixture.family=false;fixture.player=null;fixture.send.mockClear();
    vi.unstubAllGlobals();
  });

  it('merges screen openings, seconds and feature counts without a person or device key',()=>{
    const rows=new Map();
    mergeUsage(rows,'screen','filmler',0);
    mergeUsage(rows,'screen','filmler',11);
    mergeUsage(rows,'screen','filmler',8);
    mergeUsage(rows,'feature','game:jam-arena:start',1);
    expect([...rows.values()]).toEqual([
      {kind:'screen',ref:'filmler',opens:1,seconds:19},
      {kind:'feature',ref:'game:jam-arena:start',opens:1,seconds:0},
    ]);
  });

  it('never produces or sends optional events by default or from a linked device without consent',()=>{
    browser();
    expect(anonymousUsageEnabled()).toBe(false);
    expect(collectFeature('game:jam-arena:start')).toBe(false);
    flushAnonymousUsage();
    expect(fixture.send).not.toHaveBeenCalled();
    fixture.player={id:'synthetic',name:'Test',device:'synthetic-device'};
    expect(collectScreen('filmler',1)).toBe(false);
    updateUsageConsent({acknowledged:true,notice:NOTICE_VERSION,version:'outdated',consent:2});
    expect(collectFeature('game:jam-arena:start')).toBe(false);
    expect(setAnonymousUsage(true)).toBe(false);
  });

  it('sends only an opted-in, unlinked aggregate and discards unsent counts after opt-out',()=>{
    browser();
    fixture.configured=false;
    expect(setAnonymousUsage(true)).toBe(false);
    fixture.configured=true;
    fixture.family=true;
    expect(setAnonymousUsage(true)).toBe(false);
    fixture.family=false;
    expect(setAnonymousUsage(true)).toBe(true);
    collectScreen('ozetler',0);
    collectScreen('ozetler',7);
    flushAnonymousUsage();
    expect(fixture.send).toHaveBeenCalledExactlyOnceWith([{kind:'screen',ref:'ozetler',opens:1,seconds:7}]);
    collectScreen('filmler',0);
    setAnonymousUsage(false);
    flushAnonymousUsage();
    expect(fixture.send).toHaveBeenCalledTimes(1);
  });
});
