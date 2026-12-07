import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import test from 'node:test';
import { chromium, expect } from '@playwright/test';
import postgres from 'postgres';
import { build, preview } from 'vite';
import { connect, emailOtp, settings, until } from './native-supabase-test.mjs';

const migration = new URL('../supabase/migrations/20261207000100_platform_privacy.sql', import.meta.url);
const storage = 'node_modules/.basket-platform-release';

function result(response) {
  assert.equal(response.error,null,response.error?.code);
  return response.data;
}

async function packageSite(root, outDir, config) {
  await build({root,envFile:false,logLevel:'silent',base:'/',build:{outDir,emptyOutDir:true},define:{
    'import.meta.env.VITE_SUPABASE_URL':JSON.stringify(config.api.origin),
    'import.meta.env.VITE_SUPABASE_ANON_KEY':JSON.stringify(config.publicKey),
  }});
}

async function openSite(context, outDir, port=0) {
  const server=await preview({configFile:false,envFile:false,base:'/',build:{outDir},
    preview:{host:'127.0.0.1',port,strictPort:true},logLevel:'silent'});
  const url=server.resolvedUrls.local[0];
  const close=()=>server.httpServer.listening
    ? new Promise(done=>{ server.httpServer.close(done); server.httpServer.closeAllConnections(); })
    : Promise.resolve();
  context.after(close);
  return {url,close};
}

async function activate(page, origin, code) {
  await page.goto(origin+'#/platform/oyuncu');
  await page.getByLabel('Davet kodu').fill(code);
  await expect(page.getByRole('checkbox',{name:/Bu çocuğun velisiyim/})).toHaveCount(0);
  await page.getByRole('button',{name:'Kodu kullan',exact:true}).click();
  await page.getByRole('button',{name:'Oyuncu uygulamasını aç',exact:true}).click();
  await page.waitForURL('**/?oyuncu=1#/');
  await expect(page.locator('.home h1')).toBeVisible();
  return page.evaluate(()=>JSON.parse(localStorage.getItem('basket-taktik-platform.binding')));
}

async function enqueue(page, player, event) {
  await page.evaluate(({player,event})=>new Promise((done,fail)=>{
    const request=globalThis.indexedDB.open('basket-taktik-platform',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('outbox',{keyPath:'key'}).createIndex('player','player');
    request.onerror=()=>fail(request.error);
    request.onsuccess=()=>{
      const db=request.result;
      const tx=db.transaction('outbox','readwrite');
      tx.objectStore('outbox').put({key:`${player}:e:${event.id}`,player,event:{at:Date.now(),...event}});
      tx.onerror=()=>{db.close();fail(tx.error);};
      tx.oncomplete=()=>{db.close();globalThis.dispatchEvent(new Event('basket-taktik:platform-outbox'));done();};
    };
  }),{player,event});
}

function queued(page, player, id) {
  return page.evaluate(key=>new Promise((done,fail)=>{
    const request=globalThis.indexedDB.open('basket-taktik-platform',1);
    request.onerror=()=>fail(request.error);
    request.onsuccess=()=>{
      const db=request.result;
      const entry=db.transaction('outbox').objectStore('outbox').get(key);
      entry.onerror=()=>{db.close();fail(entry.error);};
      entry.onsuccess=()=>{db.close();done(!!entry.result);};
    };
  }),`${player}:e:${id}`);
}

async function acceptNotice(page) {
  await page.getByRole('button',{name:'Aydınlatmayı oku',exact:true}).click();
  await page.getByRole('checkbox',{name:'Aydınlatma metnini okudum',exact:true}).check();
  await page.getByRole('button',{name:'Okuma kaydını kaydet',exact:true}).click();
}

test('old and new browser packages across the privacy migration with two existing devices', {timeout:180_000}, async context=>{
  assert.ok(process.env.PLATFORM_BASELINE_DIR,'Provide an archive of 59ea174 and start its separate native stack');
  const config=settings();
  const sql=postgres(config.db.href,{onnotice:()=>{},connect_timeout:5});
  context.after(()=>sql.end({timeout:3}));
  const [schema]=await sql`select to_regprocedure('public.platform_privacy_account()') is null as old,
    'layupLeft'=any(platform_private.skill_ids()) and 'drive'=any(platform_private.skill_ids()) as latest`;
  assert.equal(schema.old,true,'A newly started stack with the baseline migrations is required');
  assert.equal(schema.latest,true,'Baseline must include 20261206000100');
  const anon=connect(config);
  assert.equal((await anon.rpc('platform_privacy_available')).error?.code,'PGRST202');

  const mail=`upgrade-${randomUUID().slice(0,8)}@example.test`;
  const admin=connect(config);
  result(await admin.auth.signInWithOtp({email:mail}));
  const {user,session}=result(await admin.auth.verifyOtp({email:mail,token:await emailOtp(config,mail),type:'email'}));
  await sql`insert into platform_private.admins(user_id) values(${user.id})`;
  const players=[];
  for (const name of ['Sentetik Geçiş A','Sentetik Geçiş B']) {
    const id=result(await admin.rpc('platform_player_create',{p_name:name}));
    const {code}=result(await admin.rpc('platform_invite_issue',{p_kind:'player',p_player:id}));
    players.push({id,code});
  }

  await mkdir(storage,{recursive:true});
  const baseline=resolve(storage,'baseline-dist');
  const current=resolve(storage,'candidate-dist');
  await packageSite(resolve(process.env.PLATFORM_BASELINE_DIR),baseline,config);
  await packageSite(process.cwd(),current,config);
  const oldSite=await openSite(context,baseline);
  const newSite=await openSite(context,current);
  const browser=await chromium.launch({executablePath:process.env.PW_CHROMIUM||undefined});
  context.after(()=>browser.close());
  const pageFor=async()=>{
    const device=await browser.newContext({locale:'tr-TR',serviceWorkers:'block'});
    await device.addInitScript(()=>localStorage.setItem('basket-taktik.lang','tr'));
    return {device,page:await device.newPage()};
  };
  const oldDevice=await pageFor();
  const newDevice=await pageFor();
  const adminPage=(await pageFor()).page;
  await adminPage.addInitScript(value=>localStorage.setItem('basket-taktik-platform.auth.adult',JSON.stringify(value)),session);
  await adminPage.goto(newSite.url+'#/platform/admin');
  await expect(adminPage.getByRole('heading',{name:'Genel bakış',exact:true})).toBeVisible();
  await expect(adminPage.getByRole('checkbox',{name:'Aydınlatma metnini okudum'})).toHaveCount(0);

  const a=await activate(oldDevice.page,oldSite.url,players[0].code);
  const b=await activate(newDevice.page,newSite.url,players[1].code);
  assert.equal(a.id,players[0].id);
  assert.equal(b.id,players[1].id);
  const basic=id=>({id,kind:'lesson_open',ref:'synthetic-upgrade-lesson'});
  const usage={id:'audit-optional-held',kind:'screen',ref:'filmler',value:5,consent:1};
  const written=async (player,id)=>(await sql`select exists (select 1 from platform_private.events where player_id=${player} and id=${id}) as ok`)[0].ok;
  await enqueue(oldDevice.page,a.id,basic('audit-old-before'));
  await enqueue(newDevice.page,b.id,usage);
  await enqueue(newDevice.page,b.id,basic('audit-new-before'));
  await until(()=>written(a.id,'audit-old-before'),'59ea174 writes on 59ea174');
  await until(()=>written(b.id,'audit-new-before'),'candidate writes essential progress on 59ea174');
  assert.ok(await queued(newDevice.page,b.id,usage.id));
  const film=async page=>{
    await page.bringToFront();
    await page.evaluate(()=>{globalThis.location.hash='#/filmler';});
    await page.getByRole('heading',{name:'Basketbol filmleri',exact:true}).click();
  };
  const seconds=async player=>(await sql`select coalesce(sum(bit_count(active_seconds)),0)::int as n
    from platform_private.minutes where player_id=${player}`)[0].n;
  await film(oldDevice.page);
  await delay(3200);
  assert.equal(await seconds(a.id),0,'59ea174 does not measure trusted film activity');
  await film(newDevice.page);
  await until(async()=>await seconds(b.id)>0,'candidate measures film activity with optional usage off');
  const bSession=await newDevice.page.evaluate(()=>JSON.parse(localStorage.getItem('basket-taktik-platform.auth.player')));
  const bClient=connect(config);
  result(await bClient.auth.setSession({access_token:bSession.access_token,refresh_token:bSession.refresh_token}));
  await newDevice.device.setOffline(true);

  const migrationSql=await readFile(migration,'utf8');
  await sql.unsafe(migrationSql).simple();
  await until(async()=> (await anon.rpc('platform_privacy_available')).data===true,'PostgREST sees migration');
  let receiptRequests=0;
  adminPage.on('request',request=>{
    if (new URL(request.url()).pathname==='/rest/v1/rpc/platform_privacy_account') receiptRequests++;
  });
  await adminPage.reload();
  await expect(adminPage.getByRole('checkbox',{name:'Aydınlatma metnini okudum',exact:true})).toBeVisible();
  await delay(750);
  assert.equal(receiptRequests,1,'Waiting for receipt does not repeatedly call the same RPC');
  const grants=async()=>sql`select id,legacy_sync_until from platform_private.devices where id in (${a.device},${b.device}) order by id`;
  const before=await grants();
  assert.equal(before.length,2);
  assert.ok(before.every(device=>device.legacy_sync_until>Date.now()));
  await sql.unsafe(migrationSql).simple();
  assert.deepEqual(await grants(),before,'A retry cannot extend the legacy window');
  assert.ok(await written(a.id,'audit-old-before') && await written(b.id,'audit-new-before'));

  await enqueue(oldDevice.page,a.id,basic('audit-old-after'));
  await until(()=>written(a.id,'audit-old-after'),'59ea174 still writes core progress after the migration');
  const bRecord=event=>bClient.rpc('platform_record',{p_player:b.id,p_device:b.device,
    p_events:[{at:Date.now(),...event}],p_minutes:[]});
  assert.equal((await bRecord(usage)).error?.message,'platform_notice','Legacy path never accepts optional events');
  await sql`update platform_private.devices set legacy_sync_until=now()-interval '1 second' where id=${b.device}`;
  assert.equal((await bRecord(basic('audit-expired'))).error?.message,'platform_notice');
  assert.ok(!await written(b.id,'audit-expired'));

  await oldSite.close();
  await openSite(context,current,Number(new URL(oldSite.url).port));
  await oldDevice.page.reload();
  const notice=oldDevice.page.getByRole('button',{name:'Aydınlatmayı oku',exact:true});
  await expect(notice).toBeVisible();
  assert.deepEqual(await oldDevice.page.evaluate(()=>JSON.parse(localStorage.getItem('basket-taktik-platform.binding'))),a);
  assert.equal((await sql`select legacy_sync_until from platform_private.devices where id=${a.device}`)[0].legacy_sync_until,null);
  await enqueue(oldDevice.page,a.id,basic('audit-new-after'));
  assert.ok(await queued(oldDevice.page,a.id,'audit-new-after'));
  assert.ok(!await written(a.id,'audit-new-after'));
  await acceptNotice(oldDevice.page);
  await until(()=>written(a.id,'audit-new-after'),'queued progress is delivered after the receipt');
  await until(async()=>!await queued(oldDevice.page,a.id,'audit-new-after'),'acknowledged queue entry is removed');
  assert.ok(await written(a.id,'audit-old-before') && await written(a.id,'audit-old-after'));
  await newDevice.device.setOffline(false);
  await expect(newDevice.page.getByRole('button',{name:'Aydınlatmayı oku',exact:true})).toBeVisible();
  await enqueue(newDevice.page,b.id,basic('audit-new-second-after'));
  assert.ok(!await written(b.id,'audit-new-second-after'));
  await acceptNotice(newDevice.page);
  await until(()=>written(b.id,'audit-new-second-after'),'second existing device sends after its independent receipt');
  assert.equal((await sql`select count(*)::int as count from platform_private.usage_events`)[0].count,0);
});
