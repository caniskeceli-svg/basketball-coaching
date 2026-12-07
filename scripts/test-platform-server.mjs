/* global document */
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import postgres from 'postgres';
import { connect, emailOtp, settings, until } from './native-supabase-test.mjs';

const root = new URL('../', import.meta.url);
const nonce = randomUUID().slice(0, 6);
const email = (type) => 'platform-'+nonce+'-'+type+'@example.test';
const id = () => randomUUID();
const noticeVersion = '2026-12-07.1';
const consentVersion = '2026-12-07.1';
const declaration = {p_notice:noticeVersion,p_guardian:true};

function okay(result, label) {
  assert.ok(!result.error, label + ' ' + (result.error?.code ?? '') + ' ' + (result.error?.message ?? ''));
  return result.data;
}

const request = (client, fn, args) => client.rpc('platform_'+fn,args??{});
const rpc = async (client, fn, args) => okay(await request(client,fn,args),fn);
async function denies(client, fn, args) {
  const result = await request(client,fn,args);
  assert.ok(result.error && [401,403].includes(result.status),fn + ' must deny access');
}
async function adult(config, label) {
  const client=connect(config);
  const address=email(label);
  okay(await client.auth.signInWithOtp({email:address}),'email request');
  const data=okay(await client.auth.verifyOtp({email:address,token:await emailOtp(config,address),type:'email'}),'email verify');
  assert.ok(data.user.email_confirmed_at);
  return {client,address,user:data.user.id};
}
async function child(config) {
  const client=connect(config);
  const data=okay(await client.auth.signInAnonymously(),'anonymous device');
  assert.equal(data.user.is_anonymous,true);
  return client;
}
const redeem = (client, invite, kind, extra={}) => rpc(client,'invite_redeem',{p_code:invite.code,p_kind:kind,...declaration,...extra});
const issue = (client, kind, flags={}) => rpc(client,'invite_issue',{
  p_kind:kind,p_notice:noticeVersion,p_school_declared:kind==='player',...flags,
});
const target = (binding) => ({ p_player:binding.player, p_device:binding.device });

async function applyMigrations(sql) {
  const [schema] = await sql`select to_regprocedure('public.platform_privacy_account()') is not null as applied`;
  if (schema.applied) return;
  for (const file of ['20261203000200_platform_accounts.sql','20261203000300_platform_progress.sql',
    '20261204000100_academy_review.sql','20261204000200_academy_activity.sql','20261205000100_skill_assessments.sql',
    '20261206000100_skill_list_v2.sql','20261207000100_platform_privacy.sql']) {
    await sql.unsafe(await readFile(new URL('supabase/migrations/'+file,root),'utf8')).simple();
  }
}

test('Platform with native Supabase Auth, Data API and PostgreSQL', {timeout:150_000}, async context=>{
  const config=settings();
  const sql=postgres(config.db.href,{onnotice:()=>{},connect_timeout:5});
  context.after(()=>sql.end({timeout:3}));
  await applyMigrations(sql);
  const admin=await adult(config,'admin');
  const schoolA=await adult(config,'school-a');
  const schoolB=await adult(config,'school-b');
  const parentA=await adult(config,'parent-a');
  const parentB=await adult(config,'parent-b');
  const noSession=connect(config);
  await sql.unsafe('insert into platform_private.admins(user_id) values($1)',[admin.user]);
  const school={};
  const example={};

  await context.test('privacy tables have RLS and new public RPCs have only the required grants',async()=>{
    const tables=await sql`select c.relname,c.relrowsecurity as rls,
      exists (select 1 from pg_roles r where r.rolname in ('anon','authenticated','service_role')
        and has_table_privilege(r.oid,c.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')) as granted
      from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='platform_private'
      and c.relname in ('account_notices','device_notices','school_declarations','usage_consents','usage_events',
        'usage_erasures','anonymous_usage','erasure_requests')`;
    assert.equal(tables.length,8);
    assert.ok(tables.every(table=>table.rls&&!table.granted));
    const endpoints=await sql`select p.proname,p.prosecdef as definer, 'search_path=""'=any(p.proconfig) as pinned,
      has_function_privilege('anon',p.oid,'EXECUTE') as anon,
      has_function_privilege('authenticated',p.oid,'EXECUTE') as signed_in,
      has_function_privilege('service_role',p.oid,'EXECUTE') as service
      from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public'
      and (p.proname like 'platform_privacy_%' or p.proname in
        ('platform_record','platform_invite_issue','platform_invite_redeem','platform_usage_report','platform_usage_anonymous'))`;
    assert.equal(endpoints.length,16);
    for (const endpoint of endpoints) {
      const isAvailability=endpoint.proname==='platform_privacy_available';
      assert.equal(endpoint.definer,!isAvailability,endpoint.proname);
      assert.ok(endpoint.pinned && endpoint.signed_in && !endpoint.service,endpoint.proname);
      assert.equal(endpoint.anon,isAvailability||endpoint.proname==='platform_usage_anonymous',endpoint.proname);
    }
    assert.equal(await rpc(noSession,'privacy_available'),true);
    await denies(noSession,'privacy_account');
  });

  await context.test('verified adult notice stores the exact version; acknowledgement grants no analytics rights',async()=>{
    for(const account of [admin,schoolA,schoolB,parentA,parentB]) {
      assert.equal(await rpc(account.client,'privacy_account'),false);
      assert.ok((await request(account.client,'privacy_ack',{p_version:'unknown'})).error);
      assert.equal(await rpc(account.client,'privacy_ack',{p_version:noticeVersion}),true);
      assert.equal(await rpc(account.client,'privacy_account'),true);
      const [read]=await sql`select version,read_at from platform_private.account_notices where user_id=${account.user}`;
      assert.equal(read.version,noticeVersion);
      assert.ok(read.read_at);
    }
    await denies(noSession,'privacy_account');
  });

  await context.test('verified platform administrator; no self-promotion or raw table access',async()=>{
    assert.equal((await rpc(admin.client,'context')).admin,true);
    assert.equal((await rpc(schoolA.client,'context')).admin,false);
    okay(await schoolA.client.auth.updateUser({data:{role:'platform_admin',platform_admin:true}}),'user metadata edit');
    await denies(schoolA.client,'player_create',{p_name:'Synthetic unsafe'});
    await denies(noSession,'overview');
    assert.ok((await admin.client.schema('platform_private').from('players').select('id')).error);
    assert.ok((await schoolA.client.schema('platform_private').from('admins').insert({user_id:schoolA.user})).error);
  });

  await context.test('coach-only decisions, version history, and sanitized public approval',async()=>{
    const coach=await adult(config,'coach');
    const lesson='synthetic-review-'+nonce;
    const review=(client,version,status,expected,notes='Synthetic editorial observation') =>
      request(client,'academy_review_write',{p_lesson:lesson,p_version:version,p_status:status,p_notes:notes,p_expected:expected});
    const approved=(version)=>rpc(noSession,'academy_review_public',{p_lesson:lesson,p_version:version});
    const read=(client)=>rpc(client,'academy_review_read',{p_lesson:lesson});

    await denies(noSession,'academy_review_read',{p_lesson:lesson});
    await denies(parentA.client,'academy_review_read',{p_lesson:lesson});
    await denies(schoolA.client,'academy_review_read',{p_lesson:lesson});
    await denies(await child(config),'academy_review_read',{p_lesson:lesson});
    assert.ok((await admin.client.schema('platform_private').from('academy_reviewers').select('user_id')).error);
    assert.ok((await review(coach.client,1,'pending',null)).error);
    assert.equal(okay(await review(admin.client,1,'pending',null),'request review'),true);
    const first=(await read(admin.client)).events[0];
    assert.equal(first.status,'pending');
    assert.ok((await review(admin.client,1,'approved',first.id)).error);
    assert.ok((await review(coach.client,1,'approved',first.id)).error);
    assert.equal(await approved(1),false);

    await sql`insert into platform_private.academy_reviewers(user_id,display_name) values(${coach.user},'Synthetic Coach')`;
    assert.equal((await read(coach.client)).canReview,true);
    assert.ok((await review(coach.client,1,'approved',first.id,' ')).error);
    assert.equal(okay(await review(coach.client,1,'revision',first.id),'request revision'),true);
    assert.equal(await approved(1),false);
    assert.equal(okay(await review(admin.client,2,'pending',null),'request updated version'),true);
    const second=(await read(coach.client)).events[0];
    assert.ok((await review(coach.client,1,'approved',first.id)).error);
    const outcomes=await Promise.all([
      review(coach.client,2,'approved',second.id),
      review(coach.client,2,'approved',second.id),
    ]);
    assert.equal(outcomes.filter(({error})=>!error).length,1);
    assert.equal((await read(admin.client)).events[0].reviewerName,'Synthetic Coach');
    assert.equal(await approved(1),false);
    assert.equal(await approved(2),true);
    assert.equal(okay(await review(admin.client,3,'pending',null),'request third version'),true);
    assert.equal(await approved(2),false);
    const third=(await read(coach.client)).events[0];
    await sql`update platform_private.academy_reviewers set revoked_at=now() where user_id=${coach.user}`;
    await denies(coach.client,'academy_review_read',{p_lesson:lesson});
    await denies(coach.client,'academy_review_write',{
      p_lesson:lesson,p_version:3,p_status:'approved',p_expected:third.id,p_notes:'Previously authenticated reviewer',
    });
  });

  await context.test('independent player, one-time activation and email-bound read-only parent',async()=>{
    example.id=await rpc(admin.client,'player_create',{p_name:'Bağımsız '+nonce});
    const invite=await issue(admin.client,'player',{p_player:example.id});
    const a=await child(config), b=await child(config);
    assert.equal((await redeem(a,invite,'player',{p_guardian:false})).state,'notice');
    assert.equal((await rpc(a,'context')).player,null);
    const accepted=await Promise.all([redeem(a,invite,'player'),redeem(b,invite,'player')]);
    assert.equal(accepted.filter(item=>item.state==='accepted').length,1);
    assert.equal(accepted.filter(item=>item.state==='unavailable').length,1);
    const index=accepted.findIndex(item=>item.state==='accepted');
    example.client=[a,b][index];example.binding=accepted[index];
    assert.equal(example.binding.player,example.id);
    const [receipt]=await sql`select version,declaration from platform_private.device_notices where device_id=${example.binding.device}`;
    assert.deepEqual({...receipt},{version:noticeVersion,declaration:'guardian'});
    const guardian=await issue(admin.client,'parent',{p_player:example.id,p_email:parentA.address});
    assert.equal((await redeem(parentB.client,guardian,'parent')).state,'unavailable');
    assert.equal((await redeem(parentA.client,guardian,'player')).state,'unavailable');
    assert.equal((await redeem(parentA.client,guardian,'parent')).state,'accepted');
    assert.equal((await redeem(parentA.client,guardian,'parent')).state,'unavailable');
    assert.equal((await rpc(parentA.client,'player_report',{p_player:example.id})).player.id,example.id);
    await denies(parentA.client,'record',{...target(example.binding),p_events:[],p_minutes:[]});
    await denies(parentB.client,'player_report',{p_player:example.id});
    assert.ok((await rpc(admin.client,'roster',{p_search:nonce,p_status:'individual'})).rows.some(row=>row.id===example.id));
  });

  await context.test('two schools; invitation status, player and parent isolation',async()=>{
    school.a=await rpc(admin.client,'school_create',{p_name:'Okul A '+nonce});
    school.b=await rpc(admin.client,'school_create',{p_name:'Okul B '+nonce});
    const adminA=await issue(admin.client,'school_admin',{p_school:school.a,p_email:schoolA.address});
    const adminB=await issue(admin.client,'school_admin',{p_school:school.b,p_email:schoolB.address});
    assert.equal((await redeem(schoolB.client,adminA,'school_admin')).state,'unavailable');
    assert.equal((await redeem(schoolA.client,adminA,'school_admin')).state,'accepted');
    assert.equal((await redeem(schoolB.client,adminB,'school_admin')).state,'accepted');
    await denies(schoolA.client,'roster',{p_school:school.b});
    await denies(schoolA.client,'overview',{p_school:school.b});
    await denies(schoolA.client,'invite_issue',{p_kind:'player',p_school:school.b});
    await denies(schoolA.client,'invite_issue',{p_kind:'parent',p_player:example.id,p_email:parentB.address});
    assert.ok((await request(schoolA.client,'invite_issue',{p_kind:'player',p_school:school.a,p_school_declared:false})).error);
    const cancelled=await issue(schoolA.client,'player',{p_school:school.a});
    assert.equal(await rpc(schoolA.client,'invite_cancel',{p_invite:cancelled.id}),true);
    const expired=await issue(schoolA.client,'player',{p_school:school.a});
    await sql.unsafe('update platform_private.invites set expires_at=now()-interval \'1 second\' where id=$1',[expired.id]);
    const entryA=await issue(schoolA.client,'player',{p_school:school.a});
    const entryB=await issue(schoolB.client,'player',{p_school:school.b});
    const a=await child(config), b=await child(config);
    assert.equal((await redeem(a,cancelled,'player',{p_name:'Synthetic'})).state,'unavailable');
    assert.equal((await redeem(a,expired,'player',{p_name:'Synthetic'})).state,'unavailable');
    school.playerA=await redeem(a,entryA,'player',{p_name:'A Oyuncu '+nonce});
    school.playerB=await redeem(b,entryB,'player',{p_name:'B Oyuncu '+nonce});
    assert.equal(school.playerA.state,'accepted');assert.equal(school.playerB.state,'accepted');
    school.clientA=a;school.clientB=b;
    const [schoolRead]=await sql`select declaration,declared_by from platform_private.device_notices where device_id=${school.playerA.device}`;
    assert.deepEqual({...schoolRead},{declaration:'school',declared_by:schoolA.user});
    const invite=await issue(schoolB.client,'parent',{p_player:school.playerB.player,p_email:parentB.address});
    assert.equal((await redeem(parentB.client,invite,'parent')).state,'accepted');
    await denies(parentA.client,'player_report',{p_player:school.playerB.player});
    await denies(schoolA.client,'player_report',{p_player:school.playerB.player});
    const list=await rpc(schoolA.client,'invites',{p_school:school.a,p_limit:100});
    for (const [ticket,status] of [[cancelled,'revoked'],[expired,'expired'],[entryA,'used']]) {
      assert.equal(list.rows.find(row=>row.id===ticket.id)?.status,status);
    }
    assert.equal(list.rows.find(row=>row.id===entryA.id)?.player,'A Oyuncu '+nonce);
    assert.deepEqual((await rpc(schoolA.client,'roster',{p_school:school.a})).rows.map(row=>row.id),[school.playerA.player]);
    assert.equal((await rpc(admin.client,'overview',{p_school:school.a})).registered,1);
  });

  await context.test('legacy player notice blocks only new uploads and essential minutes write without analytics consent',async()=>{
    const device=await child(config);
    const user=okay(await device.auth.getUser(),'legacy fixture user').user.id;
    const [player]=await sql`insert into platform_private.players(name,activated_at) values('Synthetic pre-notice',now()) returning id`;
    const [binding]=await sql`insert into platform_private.devices(player_id,user_id,label) values(${player.id},${user},'Synthetic pre-notice device') returning id`;
    const args={p_player:player.id,p_device:binding.id};
    const progress={id:id(),kind:'progress',ref:'fw:hoop-dreams-1994',at:Date.now(),value:Date.now()};
    const minute={at:Math.floor(Date.now()/60000)*60000,mask:'0100'+'0'.repeat(56)};
    const batch={...args,p_events:[progress],p_minutes:[minute]};
    assert.equal((await rpc(device,'context')).player.id,player.id);
    assert.equal((await rpc(device,'privacy_device',args)).acknowledged,false);
    const blocked=await request(device,'record',batch);
    assert.equal(blocked.error?.message,'platform_notice');
    assert.equal((await sql`select count(*)::int as n from platform_private.events where player_id=${player.id}`)[0].n,0);
    assert.equal(await rpc(device,'privacy_ack',{...args,p_version:noticeVersion}),true);
    assert.equal((await rpc(device,'privacy_device',args)).consent,null);
    assert.equal(await rpc(device,'record',batch),true);
    assert.equal((await sql`select count(*)::int as n from platform_private.minutes where player_id=${player.id}`)[0].n,1);
    assert.equal((await rpc(device,'history',args)).progress[progress.ref],progress.value);
  });

  await context.test('player analytics are opt-in, versioned, scoped and separately erasable',async()=>{
    const solo={p_player:example.id};
    const enrolled={p_player:school.playerB.player};
    const set=(client,player,allow,version=consentVersion)=>request(client,'privacy_consent',{
      ...player,p_allow:allow,p_version:version,p_confirm:true,
    });
    const write=(consent,events)=>request(example.client,'record',{
      ...target(example.binding),p_events:events.map(event=>({...event,consent})),p_minutes:[],
    });
    const feature=()=>({id:id(),kind:'feature',ref:'game:jam-arena:start',at:Date.now(),value:1});
    const current=()=>rpc(example.client,'privacy_device',target(example.binding));
    assert.equal((await rpc(parentA.client,'privacy_state',solo)).status,'closed');
    assert.equal((await write(null,[feature()])).error?.message,'platform_usage_consent');
    await denies(parentB.client,'privacy_state',solo);
    await denies(parentB.client,'privacy_export',solo);
    await denies(noSession,'privacy_state',solo);
    await denies(noSession,'usage_report');
    await denies(schoolA.client,'usage_report',{p_school:school.b});
    await denies(schoolA.client,'usage_report',enrolled);
    assert.ok((await set(parentB.client,solo,true)).error);
    assert.ok((await set(example.client,solo,true)).error);
    assert.ok((await set(admin.client,solo,true)).error);
    assert.ok((await set(parentB.client,enrolled,true)).error);
    assert.equal(okay(await set(schoolB.client,enrolled,true),'school consent'),true);
    assert.equal((await rpc(parentB.client,'privacy_state',enrolled)).status,'open');
    assert.equal((await rpc(parentB.client,'privacy_state',enrolled)).canChange,false);
    assert.equal(okay(await set(parentA.client,solo,true),'parent consent'),true);
    const {consent}=await current();
    assert.ok(consent>0);
    const recorded=feature();
    const screen={id:id(),kind:'screen',ref:'filmler',value:9,at:Date.now()};
    assert.equal(okay(await write(consent,[recorded,screen]),'usage'),true);
    assert.equal(okay(await write(consent,[recorded,screen]),'usage retry'),true);
    assert.ok((await write(consent,[{...feature(),ref:'game:synthetic-free-text:start'}])).error);
    assert.ok((await write(consent,[{...screen,id:id(),value:61}])).error);
    const rows=await rpc(parentA.client,'usage_report',{...solo,p_days:30});
    assert.deepEqual(rows.features,[{ref:recorded.ref,opens:1,seconds:0}]);
    assert.deepEqual(rows.screens,[{ref:'filmler',opens:0,seconds:9}]);
    assert.equal(rows.anonymous,null);
    assert.equal(rows.devices,1);
    assert.equal(okay(await set(parentA.client,solo,false),'withdraw'),true);
    assert.equal((await current()).consent,null);
    assert.equal((await write(consent,[feature()])).error?.message,'platform_usage_consent');
    assert.equal((await rpc(parentA.client,'usage_report',solo)).features[0].opens,1);
    assert.equal(okay(await set(parentA.client,solo,true),'fresh grant'),true);
    assert.notEqual((await current()).consent,consent);
    assert.equal((await write(consent,[feature()])).error?.message,'platform_usage_consent');
    await sql.unsafe("create or replace function platform_private.privacy_consent_version() returns text language sql immutable set search_path='' as $$ select 'synthetic-change'::text $$").simple();
    try {
      assert.equal((await rpc(parentA.client,'privacy_state',solo)).status,'renew');
      assert.equal((await current()).consent,null);
      assert.equal((await write(consent,[feature()])).error?.message,'platform_usage_consent');
    } finally {
      await sql.unsafe("create or replace function platform_private.privacy_consent_version() returns text language sql immutable set search_path='' as $$ select '2026-12-07.1'::text $$").simple();
    }
    const [old]=await sql`insert into platform_private.usage_events(player_id,device_id,id,kind,ref,at_ms,value) values(${example.id},${example.binding.device},${id()},'screen','home',${Date.now()-181*86400000},1) returning id`;
    await rpc(parentA.client,'usage_report',solo);
    assert.equal((await sql`select 1 from platform_private.usage_events where id=${old.id}`).length,0);
    const history=await rpc(example.client,'history',target(example.binding));
    const exported=await rpc(parentA.client,'privacy_export',solo);
    assert.equal(exported.player.id,example.id);
    assert.equal(exported.usage.length,2);
    assert.equal(exported.accounts[0].email,parentA.address);
    assert.ok(exported.notice.some(row=>row.version===noticeVersion));
    assert.equal(await rpc(parentA.client,'privacy_purge_usage',{...solo,p_confirm:true}),2);
    assert.equal((await current()).consent,null);
    assert.deepEqual(await rpc(example.client,'history',target(example.binding)),history);
    const [audit]=await sql`select actor,removed from platform_private.usage_erasures where player_id=${example.id}`;
    assert.deepEqual({...audit},{actor:parentA.user,removed:2});
    await denies(parentB.client,'privacy_purge_usage',{...solo,p_confirm:true});
    const contribution={kind:'screen',ref:'ozetler',opens:2,seconds:13};
    assert.equal(await rpc(noSession,'usage_anonymous',{p_rows:[contribution]}),true);
    assert.ok((await request(noSession,'usage_anonymous',{p_rows:[{...contribution,kind:'feature',ref:'film:arbitrary-text:trailer'}]})).error);
    assert.ok((await rpc(admin.client,'usage_report')).anonymous.some(row=>row.ref==='ozetler'&&row.seconds>=13));
    assert.equal((await rpc(schoolA.client,'usage_report',{p_school:school.a})).anonymous,null);
  });

  await context.test('school usage erasure is limited to its current enrollment period',async()=>{
    const player=school.playerB;
    const past=id(),current=id();
    const now=Date.now();
    await sql`insert into platform_private.usage_events(player_id,device_id,id,kind,ref,at_ms,value)
      values(${player.player},${player.device},${past},'screen','filmler',${now-86400000},7),
        (${player.player},${player.device},${current},'screen','filmler',${now},9)`;
    const args={p_player:player.player,p_confirm:true};
    await denies(schoolA.client,'privacy_purge_usage',args);
    assert.equal(await rpc(schoolB.client,'privacy_purge_usage',args),1);
    assert.deepEqual((await sql`select id from platform_private.usage_events where player_id=${player.player}`).map(row=>row.id),[past]);
    assert.equal((await rpc(parentB.client,'privacy_state',{p_player:player.player})).status,'closed');
  });

  await context.test('only a verified parent can request erasure and only Platform Admin can complete it',async()=>{
    const deletionName='Silme provası '+nonce;
    const testPlayer=await rpc(admin.client,'player_create',{p_name:deletionName});
    const args={p_player:testPlayer};
    const device=await child(config);
    const binding=await redeem(device,await issue(admin.client,'player',args),'player');
    const parent=await issue(admin.client,'parent',{...args,p_email:parentA.address});
    assert.equal((await redeem(parentA.client,parent,'parent')).state,'accepted');
    assert.equal(await rpc(device,'record',{...target(binding),p_events:[{id:id(),kind:'lesson_done',ref:'r-mini-kurallar',at:Date.now()}],
      p_minutes:[{at:Math.floor(Date.now()/60000)*60000,mask:'1'+'0'.repeat(59)}]}),true);
    assert.equal((await rpc(parentA.client,'skill_save',{...args,p_values:{layup:31}})).rater,1);
    await denies(device,'privacy_request_erasure',{...args,p_confirm:true});
    await denies(parentB.client,'privacy_request_erasure',{...args,p_confirm:true});
    assert.equal(await rpc(parentA.client,'privacy_request_erasure',{...args,p_confirm:true}),true);
    assert.equal(await rpc(parentA.client,'privacy_request_erasure',{...args,p_confirm:true}),true);
    const queue=await rpc(admin.client,'privacy_erasure_list');
    const wanted=queue.filter(row=>row.name===deletionName);
    assert.equal(wanted.length,1);
    await denies(parentA.client,'privacy_erase',{p_request:wanted[0].id,p_confirm:true});
    await denies(schoolA.client,'privacy_erase',{p_request:wanted[0].id,p_confirm:true});
    assert.ok((await request(admin.client,'privacy_erase',{p_request:wanted[0].id,p_confirm:false})).error);
    assert.equal(await rpc(admin.client,'privacy_erase',{p_request:wanted[0].id,p_confirm:true}),true);
    assert.equal(await rpc(admin.client,'privacy_erase',{p_request:wanted[0].id,p_confirm:true}),false);
    await denies(device,'history',target(binding));
    const [remaining]=await sql`select (select count(*)::int from platform_private.players where id=${testPlayer}) as player, (select count(*)::int from platform_private.events where player_id=${testPlayer}) as events, (select count(*)::int from platform_private.minutes where player_id=${testPlayer}) as minutes, (select count(*)::int from platform_private.invites where player_id=${testPlayer}) as invites`;
    assert.deepEqual({...remaining},{player:0,events:0,minutes:0,invites:0});
    const [audit]=await sql`select status,player_id,requested_at from platform_private.erasure_requests where id=${wanted[0].id}`;
    assert.equal(audit.status,'completed');assert.equal(audit.player_id,null);assert.ok(audit.requested_at);
  });

  await context.test('retries, concurrent active seconds, school transfer and device recovery preserve progress',async()=>{
    const at=Date.now(), minute=Math.floor(at/60000)*60000;
    const events=[
      {id:id(),kind:'lesson_open',ref:'bosluk',at},
      {id:id(),kind:'lesson_done',ref:'bosluk',at},
      {id:id(),kind:'answer',ref:'iq:bosluk:1',at,value:1,details:{s:'quiz',k:'off',p:1}},
      {id:id(),kind:'game',ref:'pas-yolu',at,value:11},
      {id:id(),kind:'match',ref:'1v1',at,value:7,details:{against:4}},
      {id:id(),kind:'tactic',ref:'02-bosluk',at},
      {id:id(),kind:'progress',ref:'ak:stars:bosluk',at,value:2},
    ];
    const payload={...target(example.binding),p_events:events,p_minutes:[{at:minute,mask:'111'+'0'.repeat(57)}]};
    await Promise.all([
      rpc(example.client,'record',payload),
      rpc(example.client,'record',{...payload,p_minutes:[{at:minute,mask:'00111'+'0'.repeat(55)}]}),
    ]);
    const report=await rpc(parentA.client,'player_report',{p_player:example.id});
    assert.equal(report.lessons.length,1);assert.equal(report.games[0].played,1);
    assert.equal(report.iq.correct,1);assert.equal(report.matches.wins,1);
    assert.equal(report.stars.bosluk,2);assert.equal(report.days[0].seconds,5);
    await denies(school.clientA,'record',payload);
    assert.equal(await rpc(admin.client,'player_update',{p_player:example.id,p_name:'Bağımsız '+nonce,p_school:school.a,p_enabled:true}),true);
    assert.equal((await rpc(parentA.client,'player_report',{p_player:example.id})).lessons.length,1);
    assert.equal((await rpc(schoolA.client,'player_report',{p_player:example.id})).lessons.length,0);
    await rpc(admin.client,'player_update',{p_player:example.id,p_name:'Bağımsız '+nonce,p_school:school.b,p_enabled:true});
    await denies(schoolA.client,'player_report',{p_player:example.id});
    const code=await issue(example.client,'device',{p_player:example.id});
    const restored=await child(config), binding=await redeem(restored,code,'device',{p_label:'Yeni cihaz'});
    assert.equal(binding.player,example.id);
    const history=await rpc(restored,'history',target(binding));
    assert.equal(history.progress.bosluk,at);
    assert.equal(history.games['pas-yolu'].played,1);
    const secondParent=await issue(admin.client,'parent',{p_player:example.id,p_email:parentB.address});
    assert.equal((await redeem(parentB.client,secondParent,'parent')).state,'accepted');
    assert.equal((await rpc(parentB.client,'context')).children.length,2);
    await rpc(admin.client,'access_revoke',{p_kind:'device',p_player:example.id,p_subject:example.binding.device});
    await denies(example.client,'history',target(example.binding));
    await denies(example.client,'record',payload);
    await rpc(admin.client,'access_revoke',{p_kind:'parent',p_player:example.id,p_subject:parentA.user});
    await denies(parentA.client,'player_report',{p_player:example.id});
    assert.equal((await rpc(parentB.client,'player_report',{p_player:example.id})).lessons.length,1);
    assert.ok((await rpc(restored,'history',target(binding))).progress.bosluk);
  });

  await context.test('academy activity uses the same player, school and parent scopes',async()=>{
    const at=Date.now();
    const refs=['ak:training:completed:match','ak:film:ilk-acik-pas','ak:scenario:elite-second-action'];
    const args={...target(school.playerB),
      p_events:refs.map(ref=>({id:id(),kind:'progress',ref,at,value:at})),p_minutes:[]};
    await rpc(school.clientB,'record',args);
    await rpc(school.clientB,'record',args);
    const player={p_player:school.playerB.player};
    const expected={plans:1,films:1,scenarios:1};
    assert.deepEqual(await rpc(parentB.client,'academy_activity',player),expected);
    assert.deepEqual(await rpc(schoolB.client,'academy_activity',{p_school:school.b}),expected);
    assert.deepEqual(await rpc(admin.client,'academy_activity',{p_school:school.b}),expected);
    assert.deepEqual(await rpc(schoolA.client,'academy_activity',{p_school:school.a}),{plans:0,films:0,scenarios:0});
    await denies(schoolA.client,'academy_activity',player);
    await denies(parentA.client,'academy_activity',player);
    await denies(parentB.client,'academy_activity',{p_school:school.b});
    await denies(school.clientB,'academy_activity',player);
    const history=await rpc(school.clientB,'history',target(school.playerB));
    assert.ok(refs.every(ref=>history.progress[ref]===at));
  });

  await context.test('Game Center results are counted once and stay within player, school and parent scopes',async()=>{
    const at=Date.now();
    const session=id(), other=id();
    const game=(eventId,ref,value)=>({id:eventId,kind:'game',ref,at,value});
    const args={...target(school.playerB),p_events:[game(session,'jam-arena',42),game(other,'retro-hoops',61)],p_minutes:[]};
    // Çevrimdışı kuyruk aynı oturumu tekrar ve eşzamanlı gönderebilir.
    await Promise.all([rpc(school.clientB,'record',args),rpc(school.clientB,'record',args)]);
    await rpc(school.clientB,'record',{...target(school.playerB),p_events:[game(session,'jam-arena',42)],p_minutes:[]});
    const history=await rpc(school.clientB,'history',target(school.playerB));
    assert.equal(history.games['jam-arena'].played,1);assert.equal(history.games['jam-arena'].best,42);
    assert.equal(history.games['retro-hoops'].played,1);
    const report=await rpc(parentB.client,'player_report',{p_player:school.playerB.player});
    assert.equal(report.games.find(row=>row.ref==='jam-arena')?.played,1);
    assert.equal((await rpc(schoolB.client,'player_report',{p_player:school.playerB.player})).games.find(row=>row.ref==='jam-arena')?.played,1);
    await denies(schoolA.client,'player_report',{p_player:school.playerB.player});
    await denies(parentA.client,'player_report',{p_player:school.playerB.player});
    const popular=(await rpc(admin.client,'overview',{p_school:school.b})).popularGames;
    assert.equal(popular.find(row=>row.ref==='jam-arena')?.count,1);
    assert.ok(!(await rpc(schoolA.client,'overview',{p_school:school.a})).popularGames.some(row=>row.ref==='jam-arena'));
    const invalid=await request(school.clientB,'record',{...args,p_events:[game(id(),'jam-arena',1_000_001)]});
    assert.ok(invalid.error,'out-of-range game score must be rejected');
    assert.equal((await rpc(school.clientB,'history',target(school.playerB))).games['jam-arena'].played,1);
  });

  await context.test('skill assessments: individual parent, school staff and admin rate; devices and outsiders cannot',async()=>{
    const skills=(result)=>Object.entries(result.progress).filter(([ref])=>ref.startsWith('sk:v:'));
    const solo={id:await rpc(admin.client,'player_create',{p_name:'Yetenek '+nonce})};
    solo.client=await child(config);
    solo.binding=await redeem(solo.client,await issue(admin.client,'player',{p_player:solo.id}),'player');
    const family=await adult(config,'skill-parent');
    await rpc(family.client,'privacy_ack',{p_version:noticeVersion});
    assert.equal((await redeem(family.client,await issue(admin.client,'parent',{p_player:solo.id,p_email:family.address}),'parent')).state,'accepted');
    // Münferit oyuncu: bağlı veli puanlar, başka veli ve cihaz puanlayamaz.
    const saved=await rpc(family.client,'skill_save',{p_player:solo.id,p_values:{layup:55,passing:70},p_goals:['passing']});
    assert.equal(saved.rater,1);
    await denies(parentB.client,'skill_save',{p_player:solo.id,p_values:{layup:99}});
    await denies(parentB.client,'skill_read',{p_player:solo.id});
    await denies(solo.client,'skill_save',{p_player:solo.id,p_values:{layup:99}});
    for (const bad of [{layup:120},{bilinmeyen:50},{layup:5.5},{}]) {
      const result=await request(family.client,'skill_save',{p_player:solo.id,p_values:bad});
      assert.ok(result.error,'invalid skill values must be rejected '+JSON.stringify(bad));
    }
    const tooMany=await request(family.client,'skill_save',{p_player:solo.id,p_values:{layup:50},p_goals:['layup','passing','iq','jump']});
    assert.ok(tooMany.error,'more than three goals must be rejected');
    // Cihaz değerlendirme anahtarı yazamaz; antrenman kaydı (sk:s) geçer.
    const forged={id:id(),kind:'progress',ref:'sk:v:'+(saved.at+5)+':layup',at:Date.now(),value:99};
    const training={id:id(),kind:'progress',ref:'sk:s:'+Date.now()+':layup',at:Date.now(),value:1};
    assert.equal(await rpc(solo.client,'record',{...target(solo.binding),p_events:[forged,training],p_minutes:[]}),true);
    const mine=await rpc(solo.client,'skill_read',{p_player:solo.id});
    assert.equal(mine.rater,0);
    assert.deepEqual(skills(mine).map(([ref,value])=>[ref.split(':')[3],value]).sort(),[['layup',55],['passing',70]]);
    assert.equal(mine.progress[training.ref],1);
    assert.equal(mine.progress['sk:r:'+saved.at],1);
    assert.equal(mine.progress['sk:g:passing'],saved.at);
    const history=await rpc(solo.client,'history',target(solo.binding));
    assert.equal(history.progress['sk:v:'+saved.at+':layup'],55);
    assert.equal(history.progress[forged.ref],undefined);
    // Yönetici puanlar; yeni hedef listesi eski hedefi kaldırır; silme izi yazılır.
    const byAdmin=await rpc(admin.client,'skill_save',{p_player:solo.id,p_values:{layup:60},p_goals:['iq']});
    assert.equal(byAdmin.rater,3);
    assert.ok(byAdmin.at>saved.at);
    const after=await rpc(family.client,'skill_read',{p_player:solo.id});
    assert.equal(after.rater,1);
    assert.ok(after.progress['sk:ug:passing']>=byAdmin.at);
    assert.equal(after.progress['sk:g:iq'],byAdmin.at);
    assert.equal(await rpc(family.client,'skill_delete',{p_player:solo.id,p_at:byAdmin.at}),true);
    assert.equal((await rpc(admin.client,'skill_read',{p_player:solo.id})).progress['sk:x:'+byAdmin.at],1);
    await denies(parentB.client,'skill_delete',{p_player:solo.id,p_at:saved.at});

    // Okul oyuncusu: okul yöneticisi ve koç puanlar; veli yalnız görür; diğer okul göremez.
    const player=school.playerB.player;
    assert.equal((await rpc(schoolB.client,'skill_save',{p_player:player,p_values:{freeThrow:48}})).rater,2);
    const coach=await adult(config,'coach');
    await sql.unsafe('insert into platform_private.staff(school_id,user_id,role) values($1,$2,\'coach\')',[school.b,coach.user]);
    assert.equal((await rpc(coach.client,'skill_save',{p_player:player,p_values:{freeThrow:50}})).rater,2);
    await denies(parentB.client,'skill_save',{p_player:player,p_values:{freeThrow:99}});
    const seen=await rpc(parentB.client,'skill_read',{p_player:player});
    assert.equal(seen.rater,0);
    assert.deepEqual(skills(seen).map(([,value])=>value).sort(),[48,50]);
    await denies(schoolA.client,'skill_save',{p_player:player,p_values:{freeThrow:10}});
    await denies(schoolA.client,'skill_read',{p_player:player});
    await denies(coach.client,'skill_save',{p_player:solo.id,p_values:{layup:10}});
  });

  await context.test('production rollback closes public RPCs and keeps player progress', async () => {
    const args = { p_player: example.id };
    const original = await rpc(parentB.client, 'player_report', args);
    const disable = await readFile(new URL('supabase/operations/disable_platform_api.sql', root), 'utf8');
    const grants = await sql`select format('grant execute on function %s to %I;',p.oid::regprocedure,r.rolname) as ddl from pg_proc p join pg_namespace n on n.oid=p.pronamespace cross join pg_roles r where n.nspname='public' and starts_with(p.proname,'platform_') and r.rolname in ('anon','authenticated','service_role') and has_function_privilege(r.rolname,p.oid,'execute')`;
    await sql.unsafe(disable).simple();
    await sql.unsafe(disable).simple();

    await denies(admin.client, 'context');
    await denies(parentB.client, 'player_report', args);
    await denies(example.client, 'context');
    const [permissions] = await sql`select count(*)::int as callable
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and starts_with(p.proname, 'platform_')
        and (has_function_privilege('anon', p.oid, 'execute')
          or has_function_privilege('authenticated', p.oid, 'execute')
          or has_function_privilege('service_role', p.oid, 'execute'))`;
    assert.equal(permissions.callable, 0);

    await sql.unsafe(grants.map(row=>row.ddl).join('\n')+"\nnotify pgrst, 'reload schema';").simple();
    assert.deepEqual(await rpc(parentB.client, 'player_report', args), original);
    await denies(parentA.client, 'player_report', args);
  });
});

test('Browser administration, player activation and parent progress', {timeout:180_000,skip:process.env.PLATFORM_BROWSER!=='1'},async context=>{
  const { chromium, expect } = await import('@playwright/test');
  const { build, preview } = await import('vite');
  const config=settings();
  const sql=postgres(config.db.href,{onnotice:()=>{},connect_timeout:5});
  context.after(()=>sql.end({timeout:3}));
  await applyMigrations(sql);
  const outDir='node_modules/.basket-platform-test/dist';
  await build({
    envFile:false,logLevel:'silent',base:'/',build:{outDir,emptyOutDir:true},
    define:{
      'import.meta.env.VITE_SUPABASE_URL':JSON.stringify(config.api.origin),
      'import.meta.env.VITE_SUPABASE_ANON_KEY':JSON.stringify(config.publicKey),
    },
  });
  const vite=await preview({envFile:false,base:'/',build:{outDir},preview:{host:'127.0.0.1',port:0,strictPort:true}});
  context.after(()=>new Promise(resolve=>vite.httpServer.close(resolve)));
  const base=vite.resolvedUrls.local[0];
  const browser=await chromium.launch({executablePath:process.env.PW_CHROMIUM || undefined});
  context.after(()=>browser.close());
  const errors=[];
  const createPage=async viewport=>{
    const device=await browser.newContext({viewport,locale:'tr-TR'});
    await device.addInitScript(()=>{
      localStorage.setItem('basket-taktik.lang','tr');
      localStorage.setItem('basket-taktik.device-test-marker','local-device-copy');
    });
    const page=await device.newPage();
    page.on('pageerror',error=>errors.push(error.message));
    return {device,page};
  };
  const admin=await createPage({width:1360,height:920});
  await admin.page.addInitScript(()=>{
    Object.defineProperty(navigator.clipboard,'writeText',{value:async text=>{globalThis.copiedInvite=text;}});
    Object.defineProperty(navigator,'share',{value:async data=>{globalThis.sharedInvite=data;}});
  });
  const parent=await createPage({width:390,height:844});
  const school=await createPage({width:1024,height:768});
  const login=async (page, route, address, isAdmin=false)=>{
    await page.goto(base+'#/platform/'+route);
    await page.getByLabel('E-posta adresi').fill(address);
    await page.getByRole('button',{name:'E-posta kodu gönder',exact:true}).click();
    const code=await emailOtp(config,address);
    if (isAdmin) {
      await sql.unsafe('insert into platform_private.admins(user_id) select id from auth.users where email=$1',[address]);
    }
    await page.getByLabel('E-postadaki doğrulama kodu').fill(code);
    await page.getByRole('button',{name:'Kodu doğrula',exact:true}).click();
    await page.getByRole('checkbox',{name:'Aydınlatma metnini okudum',exact:true}).check();
    await page.getByRole('button',{name:'Okuma kaydını kaydet',exact:true}).click();
  };
  const screenshot=async (page,file,fullPage=true)=>{
    if (process.env.PLATFORM_SCREENSHOT_DIR) {
      await page.screenshot({path:[process.env.PLATFORM_SCREENSHOT_DIR,file].join('/'),fullPage});
    }
  };
  await login(admin.page,'admin',email('browser-admin'),true);
  await expect(admin.page.getByRole('heading',{name:'Genel bakış',exact:true})).toBeVisible();
  await screenshot(admin.page,'01-admin.png');
  await admin.page.getByRole('link',{name:'Münferit oyuncu oluştur'}).click();
  const playerName='Tarayıcı '+nonce;
  await admin.page.getByLabel('Oyuncunun adı').fill(playerName);
  await admin.page.getByRole('button',{name:'Münferit oyuncu oluştur',exact:true}).click();
  await expect(admin.page.getByRole('heading',{name:playerName,exact:true})).toBeVisible();
  const playerId=new URL(admin.page.url()).hash.split('/').at(-1);
  await admin.page.getByRole('button',{name:'Oyuncu kayıt daveti oluştur',exact:true}).click();
  const playerCode=await admin.page.locator('.bt-secret').first().innerText();
  await admin.page.getByLabel('Davet edilecek kişinin e-postası').fill(email('browser-parent'));
  await admin.page.getByRole('button',{name:'Veli takip kodu oluştur',exact:true}).click();
  await expect(admin.page.locator('.bt-secret')).toHaveCount(2);
  const parentCode=await admin.page.locator('.bt-secret').last().innerText();
  assert.ok(playerCode && parentCode && playerCode!==parentCode);
  const links=await admin.page.locator('[data-invite-link]').evaluateAll(els=>els.map(e=>e.getAttribute('href')));
  assert.equal(links.length,2,JSON.stringify([links,playerCode,parentCode]));
  assert.ok(links[0].includes('davet='+playerCode) && links[0].endsWith('#/platform/oyuncu'));
  assert.ok(links[1].includes('davet='+parentCode) && links[1].endsWith('#/platform/veli'));
  const parentInvite=admin.page.locator('.bt-invitation').filter({hasText:parentCode});
  await parentInvite.getByRole('button',{name:'Bağlantıyı ve kodu kopyala',exact:true}).click();
  const copiedInvite=await admin.page.evaluate(()=>globalThis.copiedInvite);
  const inviteLines=copiedInvite.split('\n');
  assert.equal(inviteLines[inviteLines.indexOf(links[1])+1],parentCode);
  await parentInvite.getByRole('button',{name:'Paylaş',exact:true}).click();
  assert.deepEqual(await admin.page.evaluate(()=>globalThis.sharedInvite),{text:copiedInvite});
  await login(parent.page,'veli',email('browser-parent'));
  await parent.page.getByLabel('Davet kodu').fill(parentCode);
  await parent.page.getByRole('button',{name:'Kodu kullan',exact:true}).click();
  await expect(parent.page.getByRole('heading',{name:playerName,exact:true,level:1})).toBeVisible();

  const player=await createPage({width:393,height:852});
  // Cihazda daha önce kullanılan yerel profil (sentetik): aktarım seçeneği çıkar.
  await player.page.goto(base);
  await player.page.evaluate(()=>{
    const at=1762000000000;
    localStorage.setItem('basket-taktik.data.v2',JSON.stringify({version:2,activeId:'p-yerel',myPlays:[],stamps:{},deleted:{},updatedAt:at,
      profiles:[{id:'p-yerel',name:'Yerel Profil',jersey:'9',position:2,teamColor:'blue',theme:'kid',quizScope:'mine',favStar:null,favTeam:null,createdAt:at}],
      progress:{'p-yerel':{'r-yerel-ders':at,'ak:stars:r-yerel-ders':3,'sk:v:1762000000000:layup':80,'sk:r:1762000000000':1}},
      games:{'p-yerel':{smac:{best:42,played:2,last:at+5000}}},
      answers:{'p-yerel':[{i:'a-yerel-1',t:at+1000,s:'quiz',k:'off',p:2,q:'sit:yerel',ok:1}]}}));
  });
  // Paylaşılan bağlantı kodu hazır doldurur.
  await player.page.goto(links[0]);
  await expect(player.page.getByLabel('Davet kodu')).toHaveValue(playerCode);
  // Tür yanlış seçilse de oyuncu kaydı kodu kabul edilir.
  await player.page.getByLabel('Tür').selectOption('device');
  await expect(player.page.getByRole('button',{name:'Kodu kullan',exact:true})).toBeDisabled();
  await player.page.getByRole('checkbox',{name:/Bu çocuğun velisiyim/}).check();
  await player.page.getByRole('button',{name:'Kodu kullan',exact:true}).click();
  const importPanel=player.page.locator('[data-import]');
  await expect(importPanel.getByRole('radio',{name:/Yerel Profil/})).toBeChecked();
  await expect(importPanel).toContainText('1 ders · 2 oyun · 1 cevap');
  await screenshot(player.page,'06-import.png');
  await player.page.getByRole('button',{name:'Oyuncu uygulamasını aç',exact:true}).click();
  await player.page.waitForURL('**/?oyuncu=1#/');
  await expect(player.page.locator('.home h1')).toBeVisible();
  await until(async()=>{
    const rows=await sql`select kind,ref,value from platform_private.events where player_id=${playerId} and (id like 'imp-%' or id='a-yerel-1')`;
    return rows.some(r=>r.kind==='lesson_done'&&r.ref==='r-yerel-ders') && rows.filter(r=>r.kind==='game').length===2
      && rows.some(r=>r.kind==='answer') && !rows.some(r=>r.ref.startsWith('sk:v:'));
  },'Local profile progress must reach the platform player once');
  assert.equal((await sql`select count(*)::int as n from platform_private.events where player_id=${playerId} and ref like 'sk:v:%'`)[0].n,0);
  assert.equal(await player.page.evaluate(()=>JSON.parse(localStorage.getItem('basket-taktik.data.v2')).profiles[0].name),'Yerel Profil');
  // Eşzamanlı koşul: async bir koşul Promise döndürür ve hemen doğru sayılır; kurulum beklenmezdi.
  await player.page.waitForFunction(() => navigator.serviceWorker.controller?.state==='activated',null,{timeout:30_000});
  const managed=new URL(player.page.url());
  managed.hash='#/ogren/r-mini-kurallar';
  await player.page.close();
  player.page=await player.device.newPage();
  player.page.on('pageerror',error=>errors.push(error.message));
  await player.page.goto(managed.href);
  const lessonTitle=await player.page.locator('main h1').innerText();
  await player.page.locator('.learn-card .btn-primary').first().waitFor();
  // Bildirimi yayından önce görmemiş, bağlı bir cihazın sonraki açılışı.
  await sql`delete from platform_private.device_notices where device_id in (select id from platform_private.devices where player_id=${playerId})`;
  await player.device.setOffline(true);
  const offlinePage=await player.page.reload({waitUntil:'domcontentloaded'});
  assert.ok(offlinePage?.ok() && offlinePage.fromServiceWorker());
  for (let i=0;i<2;i++) await player.page.locator('.learn-card .btn-primary').click();
  for (const [correct,wrong] of [
    ['Ligden lige değişir, koça soralım','Evet, her yerde aynıdır'],
    ['Oyunun basit kuralı, resmî kural değil','Resmî basketbol kuralı'],
  ]) {
    await expect(player.page.locator('.choice:not([disabled])')).toHaveCount(2);
    await player.page.getByRole('button',{name:wrong,exact:true}).click();
    await player.page.getByRole('button',{name:correct,exact:true}).click();
    await player.page.locator('.feedback button').click();
  }
  await expect(player.page.locator('.lesson-review')).toBeVisible();
  await until(async()=>{
    const rows=await sql.unsafe("select count(*)::int as n from platform_private.events where player_id=$1 and kind='lesson_done' and ref='r-mini-kurallar'",[playerId]);
    return rows[0]?.n===0;
  },'Offline completion must not already be on the server');
  await expect(player.page.getByText('Çevrimdışı çalışıyorsun.',{exact:false})).toBeVisible();
  await player.device.setOffline(false);
  await expect(player.page.getByRole('button',{name:'Aydınlatmayı oku',exact:true})).toBeVisible();
  assert.equal((await sql`select count(*)::int as n from platform_private.events where player_id=${playerId} and kind='lesson_done' and ref='r-mini-kurallar'`)[0].n,0);
  await player.page.getByRole('button',{name:'Aydınlatmayı oku',exact:true}).click();
  await player.page.getByRole('checkbox',{name:'Aydınlatma metnini okudum',exact:true}).check();
  await player.page.getByRole('button',{name:'Okuma kaydını kaydet',exact:true}).click();
  await until(async()=>{
    const rows=await sql.unsafe("select count(*)::int as n from platform_private.events where player_id=$1 and kind='lesson_done' and ref='r-mini-kurallar'",[playerId]);
    return rows[0]?.n===1;
  },'Offline completion must be uploaded to the persistent player');
  await parent.page.reload();
  await expect(parent.page.getByText(lessonTitle,{exact:true}).first()).toBeVisible();
  assert.ok(await parent.page.evaluate(()=>document.documentElement.scrollWidth<=document.defaultView.innerWidth+1));
  await screenshot(parent.page,'03-parent-mobile.png');
  assert.equal(await player.page.evaluate(()=>localStorage.getItem('basket-taktik.device-test-marker')),'local-device-copy');

  const film=new URL(managed);
  film.hash='#/ogren/film/ilk-acik-pas';
  await player.device.setOffline(true);
  await player.page.goto(film.href);
  await player.page.getByRole('button',{name:'Kareyi incele'}).click();
  await player.page.getByRole('button',{name:'Kare 2',exact:true}).click();
  await player.page.getByRole('button',{name:'2 numara',exact:true}).click();
  await player.page.getByRole('button',{name:'Boş kanada pas'}).click();
  await player.page.getByRole('button',{name:'Yakın el üzerinden şut'}).click();
  await player.page.getByRole('button',{name:'Analizi bitir'}).click();
  await expect(player.page.getByText(/Analiz tamamlandı/)).toBeVisible();
  await player.device.setOffline(false);
  await until(async()=> {
    const rows=await sql`select count(*)::int as n from platform_private.events
      where player_id=${playerId} and kind='progress' and ref='ak:film:ilk-acik-pas'`;
    return rows[0]?.n===1;
  },'Offline film completion must reach the existing player event stream');
  await parent.page.reload();
  await expect(parent.page.locator('.bt-metric').filter({hasText:'Tamamlanan film analizi'}).locator('strong')).toHaveText('1');

  // Film listesi eski aktif zaman izin listesine dahil değildi.
  const movies=new URL(managed); movies.hash='#/filmler';
  await player.page.goto(movies.href);
  const afterNavigation=Math.floor(Date.now()/1000)+1;
  await player.page.locator('.film-filter button').nth(1).click();
  await until(async()=>{
    const [row]=await sql`select count(*)::int as n from platform_private.minutes m cross join generate_series(0,59) s(i) where player_id=${playerId} and m.minute_ms/1000+s.i>=${afterNavigation} and get_bit(m.active_seconds,s.i)=1`;
    return row.n>0;
  },'A trusted interaction in the film list must write active minutes');
  assert.equal((await sql`select count(*)::int as n from platform_private.usage_events where player_id=${playerId}`)[0].n,0);

  const allow=parent.page.getByRole('button',{name:'İzin ver',exact:true});
  const consentDialog=parent.page.getByRole('dialog',{name:'Kullanım istatistiği için açık rıza'});
  await expect(parent.page.locator('.privacy-status')).toContainText('Kapalı');
  await allow.click();
  await expect(consentDialog).toBeVisible();
  await parent.page.keyboard.press('Tab');
  assert.equal(await consentDialog.evaluate(node=>node.contains(document.activeElement)),true);
  await parent.page.keyboard.press('Escape');
  await expect(consentDialog).toBeHidden();
  await expect(allow).toBeFocused();
  await allow.click();
  await consentDialog.getByRole('button',{name:'Vazgeç',exact:true}).click();
  await expect(parent.page.locator('.privacy-status')).toContainText('Kapalı');
  await allow.click();
  const consentConfirm=consentDialog.getByRole('button',{name:'Onayla',exact:true});
  await expect(consentConfirm).toBeDisabled();
  await consentDialog.getByRole('checkbox',{name:'Okudum, onaylıyorum',exact:true}).check();
  await expect(consentConfirm).toBeDisabled();
  await consentDialog.locator('[data-consent-text]').evaluate(node=>{node.scrollTop=node.scrollHeight;});
  await expect(consentConfirm).toBeEnabled();
  await screenshot(parent.page,'07-consent-phone.png',false);
  await consentConfirm.click();
  await expect(parent.page.locator('.privacy-status')).toContainText('Açık');
  await screenshot(parent.page,'08-consent-open.png',false);
  await player.page.reload();
  await until(async()=>{
    const [row]=await sql`select count(*)::int as n from platform_private.usage_events where player_id=${playerId} and kind='screen' and ref='filmler'`;
    return row.n>0;
  },'Consented film screen must appear in the usage stream');
  const exportReady=parent.page.waitForEvent('download');
  await parent.page.getByRole('button',{name:'Kişisel veriyi JSON indir',exact:true}).click();
  const exported=JSON.parse(await readFile(await (await exportReady).path(),'utf8'));
  assert.equal(exported.player.id,playerId);
  assert.ok(exported.usage.some(row=>row.ref==='filmler'));
  parent.page.once('dialog',popup=>popup.accept());
  await parent.page.getByRole('button',{name:'İzni kaldır',exact:true}).click();
  await expect(parent.page.locator('.privacy-status')).toContainText('Kapalı');
  parent.page.once('dialog',popup=>popup.accept());
  await parent.page.getByRole('button',{name:'Kullanım verilerini sil',exact:true}).click();
  await until(async()=>!(await sql`select 1 from platform_private.usage_events where player_id=${playerId}`).length,'Usage data must be removed');
  await expect(parent.page.getByText(lessonTitle,{exact:true}).first()).toBeVisible();

  // Yetenek Kartı: yönetici puanlar, cihaz görür, münferit oyuncunun velisi de puanlayabilir.
  const rateSkills=async (page,values)=>{
    const panel=page.locator('[data-player-skills]');
    const form=panel.locator('details.bt-skill-form');
    if (!(await form.evaluate(e=>e.open))) await panel.locator('details.bt-skill-form > summary').click();
    for (const [skill,value] of Object.entries(values)) {
      const row=panel.locator(`.sk-field[data-skill="${skill}"]`);
      if (await row.getByRole('button',{name:'Puan ver'}).count()) await row.getByRole('button',{name:'Puan ver'}).click();
      await row.getByRole('slider').fill(String(value));
    }
    await panel.getByRole('button',{name:'Değerlendirmeyi kaydet',exact:true}).click();
    await expect(panel.getByText('Değerlendirme kaydedildi.')).toBeVisible();
  };
  await admin.page.reload();
  await expect(admin.page.locator('[data-player-skills]').getByText('Henüz değerlendirme yok.')).toBeVisible();
  await rateSkills(admin.page,{layup:70,layupLeft:45,drive:52,freeThrow:40});
  await expect(admin.page.locator('[data-player-skills] .sk-group li',{hasText:'Sağ turnike'}).locator('.sk-val')).toHaveText('70');
  await screenshot(admin.page,'04-admin-skills.png');
  const skillUrl=new URL(managed); skillUrl.hash='#/yetenek';
  await player.page.goto(skillUrl.href);
  await player.page.reload();
  await expect(player.page.locator('.sk-group li',{hasText:'Sağ turnike'}).locator('.sk-val')).toHaveText('70',{timeout:20_000});
  await expect(player.page.getByText(/Son değerlendirme.*Yönetici/)).toBeVisible();
  await parent.page.reload();
  await expect(parent.page.locator('[data-player-skills] .sk-group li',{hasText:'Sağ turnike'}).locator('.sk-val')).toHaveText('70');
  await parent.page.waitForTimeout(5);
  await rateSkills(parent.page,{freeThrow:46});
  await expect(parent.page.locator('[data-player-skills] .sk-history li')).toHaveCount(2);
  assert.ok(await parent.page.evaluate(()=>document.documentElement.scrollWidth<=document.defaultView.innerWidth+1));
  await screenshot(parent.page,'05-parent-skills.png');

  await admin.page.getByRole('link',{name:'Basketbol okulları',exact:true}).click();
  await admin.page.getByRole('link',{name:'Basketbol okulu oluştur',exact:true}).click();
  const schoolName='Tarayıcı Okulu '+nonce;
  await admin.page.getByLabel('Okulun adı').fill(schoolName);
  await admin.page.getByRole('button',{name:'Basketbol okulu oluştur',exact:true}).click();
  await expect(admin.page.getByRole('heading',{name:schoolName,exact:true})).toBeVisible();
  await admin.page.getByLabel('Davet edilecek kişinin e-postası').fill(email('browser-school'));
  await admin.page.getByRole('button',{name:'Okul yöneticisi davet et',exact:true}).click();
  const schoolCode=await admin.page.locator('.bt-secret').innerText();
  await login(school.page,'okul',email('browser-school'));
  await school.page.getByLabel('Davet kodu').fill(schoolCode);
  await school.page.getByRole('button',{name:'Kodu kullan',exact:true}).click();
  await school.page.getByRole('link',{name:'Oyuncular',exact:true}).click();
  await school.page.getByRole('checkbox',{name:/Okul adına, velilere aydınlatma/}).check();
  await school.page.getByRole('button',{name:'Oyuncu kayıt daveti oluştur',exact:true}).click();
  const schoolPlayerCode=await school.page.locator('.bt-secret').innerText();
  const schoolChild=await createPage({width:393,height:852});
  await schoolChild.page.goto(base+'#/platform/oyuncu');
  await schoolChild.page.getByLabel('Davet kodu').fill(schoolPlayerCode);
  const schoolPlayerName='Öğrenci '+nonce;
  await schoolChild.page.getByLabel('Oyuncunun adı').fill(schoolPlayerName);
  await schoolChild.page.getByRole('checkbox',{name:/Bu çocuğun velisiyim/}).check();
  await schoolChild.page.getByRole('button',{name:'Kodu kullan',exact:true}).click();
  await expect(schoolChild.page.getByRole('heading',{name:schoolPlayerName,exact:true})).toBeVisible();
  await school.page.reload();
  await expect(school.page.getByRole('link',{name:schoolPlayerName,exact:true})).toBeVisible();
  await expect(school.page.getByRole('link',{name:playerName,exact:true})).toHaveCount(0);
  await screenshot(school.page,'02-school.png');
  await school.page.getByRole('link',{name:schoolPlayerName,exact:true}).click();
  await rateSkills(school.page,{passing:55});
  await expect(school.page.locator('[data-player-skills]').getByText(/Son değerlendirme.*Okul \/ koç/)).toBeVisible();

  await admin.page.goto(base+'#/platform/admin/inceleme/pro-cember-14');
  await admin.page.getByLabel('İnceleme notu').fill('Sentetik antrenör inceleme isteği');
  await admin.page.getByRole('button',{name:'İncelemeye gönder',exact:true}).click();
  await expect(admin.page.getByRole('heading',{name:'Uzman incelemesi bekliyor',exact:true})).toBeVisible();
  await expect(admin.page.getByRole('button',{name:'Bu sürümü onayla',exact:true})).toHaveCount(0);
  const coach=await createPage({width:1024,height:768});
  const coachEmail=email('browser-coach');
  const coachName='Sentetik Antrenör '+nonce;
  await login(coach.page,'inceleme/pro-cember-14',coachEmail);
  await expect(coach.page.getByRole('alert')).toBeVisible();
  await sql`insert into platform_private.academy_reviewers(user_id,display_name)
    select id,${coachName} from auth.users where email=${coachEmail}`;
  await coach.page.reload();
  await coach.page.getByLabel('İnceleme notu').fill('Sentetik veri ile bu sürüm kontrol edildi.');
  await coach.page.getByRole('button',{name:'Bu sürümü onayla',exact:true}).click();
  await expect(coach.page.getByRole('heading',{name:'Uzman onaylı',exact:true})).toBeVisible();
  await expect(coach.page.locator('.bt-review-history > li').first().getByText(coachName,{exact:true})).toBeVisible();

  const unlinked=await createPage({width:390,height:844});
  const anonymousRequests=[];
  const anonymousEndpoint='/rest/v1/rpc/platform_usage_anonymous';
  unlinked.page.on('request',item=>{if (item.url().endsWith(anonymousEndpoint)) anonymousRequests.push(item);});
  await unlinked.page.goto(base);
  await unlinked.page.getByRole('textbox').first().fill('Sentetik Adsız');
  await unlinked.page.getByRole('button',{name:'Devam',exact:true}).click();
  await unlinked.page.getByRole('button',{name:'Atla',exact:true}).click();
  await unlinked.page.locator('.onboarding-actions .btn-primary').click();
  await unlinked.page.getByRole('button',{name:'Sonra seçerim',exact:true}).click();
  await unlinked.page.goto(base+'#/filmler');
  await unlinked.page.locator('.film-filter button').first().click();
  await unlinked.page.goto(base+'#/ayarlar');
  const toggle=unlinked.page.getByRole('switch',{name:'Anonim kullanım istatistiği'});
  await expect(toggle).not.toBeChecked();
  assert.equal(anonymousRequests.length,0);
  await toggle.click();
  const anonymousDialog=unlinked.page.getByRole('dialog',{name:'Kullanım istatistiği için açık rıza'});
  await anonymousDialog.locator('[data-consent-text]').evaluate(node=>{node.scrollTop=node.scrollHeight;});
  await anonymousDialog.getByRole('checkbox',{name:/Veli veya yasal temsilci olarak okudum/}).check();
  await anonymousDialog.getByRole('button',{name:'Onayla',exact:true}).click();
  await expect(toggle).toBeChecked();
  const contribution=unlinked.page.waitForResponse(item=>item.url().endsWith(anonymousEndpoint)&&item.ok());
  await unlinked.page.goto(base+'#/filmler');
  await unlinked.page.locator('.film-filter button').first().click();
  assert.equal(await (await contribution).json(),true);
  const sent=anonymousRequests[0];
  assert.ok(sent);
  assert.equal((await sent.allHeaders()).cookie,undefined);
  for(const item of sent.postDataJSON().p_rows) assert.deepEqual(Object.keys(item).sort(),['kind','opens','ref','seconds']);
  await unlinked.page.goto(base+'#/ayarlar');
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  assert.deepEqual(errors,[]);
});
