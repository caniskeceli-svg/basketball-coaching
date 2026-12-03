/* global document, window */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';
import postgres from 'postgres';

const root = new URL('../', import.meta.url);
const wait = { timeout: 150_000 };
const empty = { profiles: [], myPlays: [], games: {}, progress: {}, answers: {}, stamps: {}, deleted: {} };
const snapshot = (name) => ({
  ...empty,
  profiles: [{ id: 'synthetic-player', name, jersey: '12', position: 3, teamColor: 'red', theme: 'kid', quizScope: 'mine', favStar: null, favTeam: null, createdAt: 1 }],
  progress: { 'synthetic-player': { bosluk: 123 } },
  games: { 'synthetic-player': { 'pas-yolu': { played: 2, best: 7, last: 124 } } },
  answers: { 'synthetic-player': [{ i: 'a-local', t: 125, s: 'ders', k: 'off', p: 3, q: 'ders:bosluk:1', ok: 1 }] },
  stamps: { 'profile:synthetic-player': 126 },
});
const nonce = randomUUID().slice(0, 12);
const day = new Date().toISOString().slice(0, 10);
const sha256 = (input) => createHash('sha256').update(input).digest('hex');
const fail = (result, label) => assert.ok(!result.error, `${label} failed (${result.error?.code ?? result.status ?? 'unknown'})`);
const claim = (session) => JSON.parse(Buffer.from(session.access_token.split('.')[1], 'base64url').toString());

function loopback(value, protocol) {
  let url;
  try { url = new URL(value ?? ''); }
  catch { assert.fail('A local Supabase endpoint is missing'); }
  assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) && url.protocol === protocol, 'An isolated loopback endpoint is required');
  return url;
}

function settings() {
  let output;
  let command = process.env.FAMILY_SUPABASE_CLI || 'supabase';
  const args = ['stack', 'status', '--output-format', 'json'];
  if (process.env.FAMILY_SUPABASE_STACK) args.push('--stack', process.env.FAMILY_SUPABASE_STACK);
  if (process.env.FAMILY_SUPABASE_WSL) {
    const localPath = fileURLToPath(root).match(/^([a-z]):[\\/](.*)$/i);
    assert.ok(localPath, 'A local Windows drive is required for the WSL runner');
    const wslPath = '/mnt/' + localPath[1].toLowerCase() + '/' + localPath[2].replaceAll('\\', '/');
    args.unshift('--distribution', process.env.FAMILY_SUPABASE_WSL, '--cd', wslPath, '--exec', command);
    command = 'wsl.exe';
  }
  try {
    output = execFileSync(command, args, {
      cwd: root, env: { ...process.env, SUPABASE_EXPERIMENTAL_STACK: '1' }, encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'], timeout: 25_000,
    });
  } catch {
    assert.fail('Start the isolated Supabase stack before running this test');
  }
  const stack = JSON.parse(output);
  assert.equal(stack.runtime, 'native', 'Use the loopback-only Supabase native runtime');
  const env = stack.env;
  const api = loopback(env.API_URL, 'http:');
  const db = loopback(env.DB_URL, 'postgresql:');
  const mail = loopback(env.MAILPIT_URL ?? env.INBUCKET_URL, 'http:');
  const publicKey = env.PUBLISHABLE_KEY ?? env.ANON_KEY;
  assert.ok(publicKey && db.username === 'postgres' && db.pathname === '/postgres', 'The isolated Supabase credentials are required');
  return { api, db, mail, publicKey };
}

async function until(read, label) {
  for (let attempt = 0; attempt < 50; attempt++) {
    const result = await read();
    if (result) return result;
    await delay(100);
  }
  assert.fail(label);
}

function connect(config) {
  return createClient(config.api.origin, config.publicKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: { fetch: (url, options) => fetch(url, { ...options, signal: AbortSignal.timeout(12_000) }) },
  });
}

async function emailOtp(config, address) {
  return until(async () => {
    const list = await fetch(new URL('/api/v1/search?query=' + encodeURIComponent('to:' + address), config.mail), { signal: AbortSignal.timeout(5_000) });
    assert.ok(list.ok, 'Mailpit search failed');
    const row = (await list.json()).messages?.[0];
    if (!row) return null;
    const message = await fetch(new URL('/api/v1/message/' + row.ID, config.mail), { signal: AbortSignal.timeout(5_000) });
    assert.ok(message.ok, 'Mailpit message unavailable');
    const { Text, HTML } = await message.json();
    return `${Text ?? ''} ${HTML ?? ''}`.match(/\b\d{6}\b/)?.[0];
  }, 'Synthetic email code was not received');
}

async function parent(config, name) {
  const client = connect(config);
  const address = `basket-${nonce}-${name}@example.test`;
  fail(await client.auth.signInWithOtp({ email: address }), 'email OTP request');
  const token = await emailOtp(config, address);
  const result = await client.auth.verifyOtp({ email: address, token, type: 'email' });
  fail(result, 'email OTP verification');
  return { client, address, claims: claim(result.data.session) };
}

async function child(config) {
  const client = connect(config);
  const result = await client.auth.signInAnonymously();
  fail(result, 'anonymous session');
  return { client, claims: claim(result.data.session) };
}

async function rpc(client, fn, args = {}) {
  const result = await client.rpc('family_v2_' + fn, args);
  fail(result, fn);
  return result.data;
}

async function denied(client, fn, args = {}) {
  const result = await client.rpc('family_v2_' + fn, args);
  assert.ok(result.error && [401, 403].includes(result.status), `${fn} must deny access`);
}

async function locked(sql, action) {
  let release;
  let ready;
  const gate = new Promise((resolve) => { release = resolve; });
  const acquired = new Promise((resolve) => { ready = resolve; });
  const done = sql.begin(async (tx) => {
    await action(tx);
    ready();
    await gate;
  });
  await Promise.race([acquired, done]);
  return async () => { release(); await done; };
}
async function waitsForDb(sql, name, count = 1) {
  await until(async () => {
    const [row] = await sql`select count(*)::int as waiting from pg_stat_activity
      where backend_type = 'client backend' and wait_event_type = 'Lock' and query like ${'%family_v2_' + name + '%'}`;
    return row.waiting >= count;
  }, `Expected ${count} blocked ${name} request(s)`);
}

test('Real local Supabase Auth + PostgREST + PostgreSQL', wait, async (context) => {
  const config = settings();
  const sql = postgres(config.db.href, { onnotice: () => {}, connect_timeout: 6 });
  context.after(() => sql.end({ timeout: 3 }));
  const a = await parent(config, 'parent-a');
  const b = await parent(config, 'parent-b');
  const anon = connect(config);
  const firstChild = await child(config);
  const bindingA = await rpc(a.client, 'open', { p_create: true, p_label: 'Synthetic parent A', p_data: snapshot('Synthetic A') });
  const bindingB = await rpc(b.client, 'open', { p_create: true, p_label: 'Synthetic parent B', p_data: snapshot('Synthetic B') });
  const familyA = { p_family: bindingA.familyId };
  const familyB = { p_family: bindingB.familyId };
  const issue = () => rpc(a.client, 'issue', familyA);
  const redeem = (actor, invite) => rpc(actor.client, 'redeem', { p_code: invite.code, p_label: 'Synthetic tablet' });
  const data = (actor, family = familyA) => rpc(actor.client, 'get', family);

  await context.test('01 — owner OTP, child session, isolated A/B read, write and role scope', async () => {
    assert.equal(a.claims.is_anonymous, false);
    assert.equal(firstChild.claims.is_anonymous, true);
    assert.equal(bindingA.role, 'owner');
    const invite = await issue();
    const [stored] = await sql`select encode(code_hash,'hex') as hash from family_private.invites
      where family_id = ${bindingA.familyId} and used_at is null and revoked_at is null`;
    assert.ok(stored.hash === sha256(invite.code), 'Only the invite hash should be stored');
    const paired = await redeem(firstChild, invite);
    assert.equal(paired.role, 'device');
    assert.equal(paired.familyId, bindingA.familyId);
    assert.equal((await data(firstChild)).data.profiles[0].name, 'Synthetic A');
    await denied(firstChild.client, 'get', familyB);
    await denied(firstChild.client, 'put', { ...familyB, p_data: empty, p_version: 1 });
    await denied(a.client, 'get', familyB);
    await denied(a.client, 'put', { ...familyB, p_data: empty, p_version: 1 });
    await denied(anon, 'get', familyA);
    await denied(anon, 'put', { ...familyA, p_data: empty, p_version: 1 });
    await denied(firstChild.client, 'open', { p_label: 'owner', p_create: true, p_data: empty });
    await denied(firstChild.client, 'issue', familyA);
    await denied(firstChild.client, 'devices', familyA);
    await denied(firstChild.client, 'revoke', { ...familyA, p_device: bindingA.deviceId });
    await denied(anon, 'context');
    const beforeUse = await child(config);
    assert.equal((await redeem(beforeUse, invite)).state, 'unavailable');
    assert.equal(await rpc(beforeUse.client, 'context'), null);
    const otherInvite = await rpc(b.client, 'issue', familyB);
    assert.equal((await redeem(firstChild, otherInvite)).state, 'unavailable');
    assert.equal((await rpc(firstChild.client, 'context')).familyId, bindingA.familyId);
  });

  await context.test('02 — rotation, cancellation, expiry and atomic redemption under overlapping SQL requests', async () => {
    const one = await child(config);
    const two = await child(config);
    const old = await issue();
    const current = await issue();
    assert.equal((await redeem(one, old)).state, 'unavailable');
    assert.equal(await rpc(a.client, 'cancel_invite', familyA), true);
    assert.equal((await redeem(one, current)).state, 'unavailable');
    const expired = await issue();
    await sql`update family_private.invites set expires_at = clock_timestamp() - interval '1 second'
      where family_id = ${bindingA.familyId} and revoked_at is null and used_at is null`;
    assert.equal((await redeem(one, expired)).state, 'unavailable');
    const racing = await issue();
    const release = await locked(sql, (tx) => tx`select id from family_private.families where id = ${bindingA.familyId} for update`);
    const outcomes = Promise.all([redeem(one, racing), redeem(two, racing)]);
    try { await waitsForDb(sql, 'redeem', 2); }
    finally { await release(); }
    const results = await outcomes;
    assert.equal(results.filter((row) => row.role === 'device').length, 1);
    assert.equal(results.filter((row) => row.state === 'unavailable').length, 1);
    const success = results[0].role === 'device' ? one : two;
    const lost = success === one ? two : one;
    assert.equal((await rpc(success.client, 'context')).familyId, bindingA.familyId);
    assert.equal(await rpc(lost.client, 'context'), null);
    assert.equal((await redeem(lost, racing)).state, 'unavailable');
  });

  await context.test('03 — independent request limits persist after invalid attempts', async () => {
    const actor = await child(config);
    const invalid = { code: '12345678901234567890' };
    // Keep the assertion stable at the edge of a fixed window.
    const bucket = (scope, subject, span, hits) => sql`insert into family_private.limits(scope,subject,bucket,hits)
      values (${scope},${subject},date_bin(${span}::interval,clock_timestamp() + interval '5 seconds','2000-01-01 UTC'::timestamptz),${hits})
      on conflict (scope,subject) do update set hits=excluded.hits,bucket=excluded.bucket`;
    await bucket('redeem-user', actor.claims.sub, '5 minutes', 0);
    for (let i = 0; i < 5; i++) assert.equal((await redeem(actor, invalid)).state, 'unavailable');
    assert.equal((await redeem(actor, invalid)).state, 'limited');
    const other = await child(config);
    await bucket('redeem-global', 'all', '1 minute', 120);
    assert.equal((await redeem(other, invalid)).state, 'limited');
    await sql`delete from family_private.limits where scope = 'redeem-global' and subject = 'all'`;
    await bucket('sync', bindingA.deviceId, '1 minute', 47);
    assert.ok((await data(a)).version > 0);
    assert.equal((await data(a)).state, 'limited');
    const blockedWrite = await rpc(a.client, 'put', { ...familyA, p_data: empty, p_version: 1 });
    assert.equal(blockedWrite.state, 'limited');
    await sql`delete from family_private.limits where scope = 'sync' and subject = ${bindingA.deviceId}`;
  });

  await context.test('04 — concurrent versions, preserved content and owner-only backups', async () => {
    const start = await data(a);
    const left = { ...start.data, stamps: { ...start.data.stamps, 'synthetic-left': 127 } };
    const right = { ...start.data, stamps: { ...start.data.stamps, 'synthetic-right': 128 } };
    const write = (person, next, version) => rpc(person.client, 'put', { ...familyA, p_data: next, p_version: version });
    const writes = await Promise.all([write(a, left, start.version), write(firstChild, right, start.version)]);
    assert.equal(writes.filter((result) => result.ok).length, 1);
    const latest = await data(a);
    const merged = { ...latest.data, stamps: { ...left.stamps, ...right.stamps } };
    assert.equal((await write(a, merged, latest.version)).ok, true);
    assert.deepEqual((await data(firstChild)).data, merged);
    assert.equal((await write(a, { ...merged, access_token: 'synthetic-invalid-field' }, latest.version + 1)).state, 'invalid');
    assert.equal((await write(a, { ...merged, deleted: { large: 'x'.repeat(2_000_000) } }, latest.version + 1)).state, 'invalid');
    const established = await data(a);
    const tactic = { ...JSON.parse(await readFile(new URL('src/plays/02-bosluk.json', root), 'utf8')), id: 'synthetic-test-play' };
    const accepted = { ...established.data, myPlays: [tactic] };
    assert.equal((await write(firstChild, accepted, established.version)).ok, true);
    const checked = await data(a);
    const shapes = [
      { profiles: [null] },
      { profiles: [{ ...checked.data.profiles[0], name: 24 }] },
      { profiles: [...checked.data.profiles, checked.data.profiles[0]] },
      { myPlays: [{ ...tactic, steps: ['invalid fixture'] }] },
      { myPlays: [{ ...tactic, steps: [{ ...tactic.steps[0], players: { ...tactic.steps[0].players, O1: { x: 0, y: 16 } } }] }] },
      { games: { 'synthetic-player': { 'pas-yolu': { best: 'invalid fixture', played: 1, last: 124 } } } },
      { progress: { 'synthetic-player': { bosluk: null } } },
      { answers: { 'synthetic-player': [checked.data.answers['synthetic-player'][0], checked.data.answers['synthetic-player'][0]] } },
    ];
    for (const fields of shapes) {
      const result = await write(firstChild, { ...checked.data, ...fields }, checked.version);
      assert.equal(result.state, 'invalid', 'The proposed nested data is rejected');
    }
    assert.deepEqual(await data(a), checked);
    assert.ok((await rpc(a.client, 'list_backups', familyA)).some((backup) => backup.day === day));
    assert.deepEqual(await rpc(a.client, 'get_backup', { ...familyA, p_day: day }), start.data);
    for (const actor of [firstChild.client, b.client, anon]) {
      await denied(actor, 'list_backups', familyA);
      await denied(actor, 'get_backup', { ...familyA, p_day: day });
    }
  });

  await context.test('05 — revocation precedes waiting read, old token denied, new device moves with new credentials', async () => {
    const oldBinding = await rpc(firstChild.client, 'context');
    const release = await locked(sql, async (tx) => {
      await tx`set local role authenticated`;
      await tx`select set_config('request.jwt.claims',${JSON.stringify(a.claims)},true)`;
      const [row] = await tx`select public.family_v2_revoke(${bindingA.familyId},${oldBinding.deviceId}) as revoked`;
      assert.equal(row.revoked, true);
    });
    const overlapping = denied(firstChild.client, 'get', familyA);
    try { await waitsForDb(sql, 'get'); }
    finally { await release(); }
    await overlapping;
    await denied(firstChild.client, 'context');
    await denied(firstChild.client, 'put', { ...familyA, p_data: empty, p_version: 1 });
    assert.ok(!(await rpc(a.client, 'devices', familyA)).some((device) => device.id === oldBinding.deviceId));
    const invite = await rpc(b.client, 'issue', familyB);
    assert.equal((await redeem(firstChild, invite)).state, 'unavailable');
    const fresh = await child(config);
    assert.equal((await redeem(fresh, invite)).familyId, bindingB.familyId);
    await denied(fresh.client, 'get', familyA);
    assert.equal((await data(fresh, familyB)).data.profiles[0].name, 'Synthetic B');

    const finishRead = await locked(sql, async (tx) => {
      await tx`set local role authenticated`;
      await tx`select set_config('request.jwt.claims',${JSON.stringify(fresh.claims)},true)`;
      const [row] = await tx`select public.family_v2_get(${bindingB.familyId}) as result`;
      assert.ok(row.result.data);
    });
    const revoking = rpc(b.client, 'revoke', { ...familyB, p_device: (await rpc(fresh.client, 'context')).deviceId });
    try { await waitsForDb(sql, 'revoke'); }
    finally { await finishRead(); }
    assert.equal(await revoking, true);
    await denied(fresh.client, 'get', familyB);
  });

  await context.test('06 — expired Auth session, owner recovery, old RPCs and private tables stay unavailable', async () => {
    const [account] = await sql`select email_confirmed_at from auth.users where id = ${a.claims.sub}`;
    assert.ok(account.email_confirmed_at);
    const jwt = (await a.client.auth.getSession()).data.session.access_token;
    fail(await a.client.auth.signOut({ scope: 'local' }), 'owner logout');
    const retainedJwt = createClient(config.api.origin, config.publicKey, {
      auth: { persistSession: false, autoRefreshToken: false }, accessToken: async () => jwt,
    });
    await denied(retainedJwt, 'get', familyA);
    // Actual new login, with a fresh email sent to the same mailbox.
    await sql`update auth.users set confirmation_sent_at = null, recovery_sent_at = null where id = ${a.claims.sub}`;
    const recovered = connect(config);
    fail(await recovered.auth.signInWithOtp({ email: a.address }), 'recover OTP request');
    const token = await emailOtp(config, a.address);
    fail(await recovered.auth.verifyOtp({ email: a.address, token, type: 'email' }), 'recover OTP verification');
    const opened = await rpc(recovered, 'open', { p_label: 'Recovered synthetic owner', p_create: false });
    assert.equal(opened.familyId, bindingA.familyId);
    assert.notEqual(opened.deviceId, bindingA.deviceId);
    assert.ok((await rpc(recovered, 'get', familyA)).data.profiles.length > 0);

    for (const actor of [anon, firstChild.client, recovered]) {
      for (const [method, params] of Object.entries({
        get_family: { p_code: 'SYNTHETIC001' }, put_family: { p_code: 'SYNTHETIC001', p_data: empty, p_version: 1 },
        list_family_backups: { p_code: 'SYNTHETIC001' }, get_family_backup: { p_code: 'SYNTHETIC001', p_day: day },
        import_legacy: { p_source_hash: '0'.repeat(64), p_family: bindingA.familyId, p_case: randomUUID() },
      })) {
        assert.ok((await actor.rpc(method, params)).error, `${method} must be unavailable`);
      }
      assert.ok((await actor.schema('family_private').from('families').select('id')).error, 'Private tables must be unavailable');
    }
    const groups = await sql`select relname, relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'family_private' and c.relkind = 'r'`;
    assert.ok(groups.length >= 6 && groups.every((group) => group.relrowsecurity));
    for (const role of ['anon', 'authenticated', 'service_role']) {
      const [acl] = await sql`select has_schema_privilege(${role}, 'family_private', 'usage') as visible,
        has_function_privilege(${role}, 'family_private.import_legacy(text,uuid,uuid)', 'execute') as permitted`;
      assert.deepEqual(acl, { visible: false, permitted: false });
    }
  });
});

test('Real PostgreSQL legacy transition, interrupted transaction and replay', wait, async (context) => {
  const config = settings();
  const admin = postgres(config.db.href, { onnotice: () => {}, connect_timeout: 6 });
  const name = 'family_test_' + randomUUID().replaceAll('-', '').slice(0, 14);
  let created = false;
  let sql;
  context.after(async () => {
    try {
      if (sql) await sql.end({ timeout: 3 });
      if (created) await admin`drop database ${admin(name)}`;
    } finally { await admin.end({ timeout: 3 }); }
  });
  await admin`create database ${admin(name)} template template0`;
  created = true;
  const connection = new URL(config.db);
  connection.pathname = '/' + name;
  sql = postgres(connection.href, { onnotice: () => {}, connect_timeout: 6 });
  const file = (path) => readFile(new URL(path, root), 'utf8');
  const schema = await file('supabase/schema.sql');
  const backups = await file('supabase/002_backups.sql');
  const migration = await file('supabase/migrations/20261202000100_secure_family.sql');
  const validation = await file('supabase/migrations/20261203000100_validate_family_payload.sql');
  const disableApi = await file('supabase/operations/disable_family_api.sql');
  await sql.unsafe(`create schema auth; create table auth.sessions(id uuid, user_id uuid);
    create table auth.users(id uuid, is_anonymous boolean, email_confirmed_at timestamptz);
    create function auth.uid() returns uuid language sql as 'select null::uuid';
    create function auth.jwt() returns jsonb language sql as 'select null::jsonb';`).simple();
  await sql.unsafe(schema).simple();
  await sql.unsafe(backups).simple();
  const old = 'SYNTHETIC001';
  const play = { ...JSON.parse(await file('src/plays/02-bosluk.json')), id: 'synthetic-play', title: 'Synthetic play' };
  const legacyData = (label) => ({ ...snapshot(label), myPlays: [play] });
  await sql`insert into public.families(code,data) values (${old},${sql.json(legacyData('Synthetic v1'))})`;
  await sql`update public.families set data=${sql.json(legacyData('Synthetic v2'))},version=2 where code=${old}`;
  const [original] = await sql`select f.data, (select jsonb_agg(b) from public.family_backups b) as backups from public.families f`;
  const reserved = await sql.reserve();
  try {
    await assert.rejects(reserved.unsafe(migration.replace(/commit;\s*$/i, 'select 1/0;')).simple(), { code: '22012' });
    await reserved`rollback`;
  } finally { reserved.release(); }
  const [interrupted] = await sql`select to_regclass('public.families') is not null as old_data,
    to_regprocedure('public.get_family(text)') is not null as old_api,
    to_regclass('family_private.families') is not null as new_data`;
  assert.deepEqual(interrupted, { old_data: true, old_api: true, new_data: false });
  await context.test('the rollback script seals a restored old schema and preserves its rows', async () => {
    await sql.unsafe(disableApi).simple();
    const [legacy] = await sql`select has_function_privilege('anon', 'public.get_family(text)', 'execute') as exposed,
      has_function_privilege('anon', 'public.list_family_backups(text)', 'execute') as backup_exposed,
      (select count(*)::int from public.families) as families`;
    assert.deepEqual(legacy, { exposed: false, backup_exposed: false, families: 1 });
  });
  await sql.unsafe(migration).simple();
  await sql.unsafe(migration).simple();
  await sql.unsafe(validation).simple();
  await sql.unsafe(validation).simple();
  const [archived] = await sql`select f.data, (select jsonb_agg(b) from family_private.legacy_backups b) as backups
    from family_private.legacy_families f`;
  assert.deepEqual(archived, original);
  const [publicObjects] = await sql`select to_regclass('public.families') as families, to_regclass('public.family_backups') as backups,
    to_regprocedure('public.get_family(text)') as old_read, to_regprocedure('public.put_family(text,jsonb,bigint)') as old_write,
    to_regprocedure('public.get_family_backup(text,date)') as old_backup, to_regprocedure('public.list_family_backups(text)') as old_list`;
  assert.ok(Object.values(publicObjects).every((value) => value === null));
  const retry = await sql.reserve();
  try {
    await assert.rejects(retry.unsafe(schema).simple(), { code: 'P0001' });
    await retry`rollback`;
    await assert.rejects(retry.unsafe(backups).simple(), { code: 'P0001' });
    await retry`rollback`;
  } finally { retry.release(); }

  const target = randomUUID(), different = randomUUID(), filled = randomUUID(), verification = randomUUID();
  await sql`insert into family_private.families(id,owner_id) values (${target},${randomUUID()}),(${different},${randomUUID()})`;
  await sql`insert into family_private.families(id,owner_id,data) values (${filled},${randomUUID()},${sql.json(snapshot('Do not overwrite'))})`;
  const place = async (fingerprint, family, visit) => (await sql`select family_private.import_legacy(${fingerprint},${family},${visit}) as ok`)[0].ok;
  await assert.rejects(place(old, target, verification), { code: '22023' });
  const hash = sha256(old);
  assert.equal(await place(hash, filled, verification), false);
  assert.equal(await place(hash, target, verification), true);
  assert.equal(await place(hash, target, verification), true);
  assert.equal(await place(hash, different, randomUUID()), false);
  assert.equal(await place(hash, target, randomUUID()), false);
  const [copied] = await sql`select data, version::int from family_private.families where id=${target}`;
  assert.deepEqual(copied, { data: original.data, version: 2 });
  const [backup] = await sql`select data, version::int from family_private.backups where family_id=${target}`;
  assert.deepEqual(backup, { data: original.backups[0].data, version: original.backups[0].version });
  const [receipt] = await sql`select count(*)::int as count from family_private.legacy_imports`;
  assert.equal(receipt.count, 1);
  await context.test('inactive family backup retention preserves the archived originals', async () => {
    await sql`insert into family_private.backups(family_id,day,data,version)
      values (${target}, current_date - 31, ${sql.json(empty)}, 1)`;
    const [acl] = await sql`select has_function_privilege('authenticated','family_private.prune_expired()', 'execute') as permitted`;
    assert.equal(acl.permitted, false);
    await sql`select family_private.prune_expired()`;
    const [count] = await sql`select (select count(*)::int from family_private.backups where family_id=${target}) as live,
      (select count(*)::int from family_private.legacy_backups) as archive`;
    assert.deepEqual(count, { live: 1, archive: 1 });
  });
  await context.test('the rollback script closes new endpoints and can be applied twice', async () => {
    await sql.unsafe(disableApi).simple();
    await sql.unsafe(disableApi).simple();
    const [policy] = await sql`select has_function_privilege('authenticated','public.family_v2_get(uuid)', 'execute') as exposed,
      has_function_privilege('authenticated','public.family_v2_get_backup(uuid,date)', 'execute') as backup_exposed,
      (select count(*)::int from family_private.legacy_families) as archives,
      to_regprocedure('public.get_family(text)') is not null as legacy_rpc`;
    assert.deepEqual(policy, { exposed: false, backup_exposed: false, archives: 1, legacy_rpc: false });
  });
});


test('Browser family access in Turkish and English with two tabs', { ...wait, skip: process.env.FAMILY_BROWSER !== '1' }, async (context) => {
  const { chromium } = await import('@playwright/test');
  const { createServer } = await import('vite');
  const config = settings();
  const sql = postgres(config.db.href, { onnotice: () => {}, connect_timeout: 6 });
  context.after(() => sql.end({ timeout: 3 }));
  const vite = await createServer({
    envFile: false,
    logLevel: 'silent',
    server: { host: '127.0.0.1', port: 0, strictPort: true },
    define: {
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(config.api.origin),
      'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(config.publicKey),
    },
  });
  context.after(() => vite.close());
  await vite.listen();
  const app = vite.resolvedUrls.local[0];
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
  context.after(() => browser.close());

  const prepare = async (lang, name, viewport) => {
    const device = await browser.newContext({ viewport });
    await device.addInitScript(({ lang, data }) => {
      localStorage.setItem('basket-taktik.lang', lang);
      if (!localStorage.getItem('basket-taktik.data.v2')) localStorage.setItem('basket-taktik.data.v2', JSON.stringify(data));
    }, { lang, data: { ...snapshot(name), version: 2, activeId: 'synthetic-player', updatedAt: 126 } });
    return device;
  };
  const mother = await prepare('tr', 'Synthetic parent profile', { width: 1150, height: 850 });
  const ownerPage = await mother.newPage();
  await ownerPage.goto(app + '#/aile');
  await ownerPage.getByRole('button', { name: 'Aile oluştur' }).click();
  const address = `basket-${nonce}-browser@example.test`;
  await ownerPage.getByLabel('Veli e-posta adresi').fill(address);
  await ownerPage.getByRole('button', { name: 'E-posta kodu gönder' }).click();
  await ownerPage.getByLabel('E-postadaki 6 haneli kod').fill(await emailOtp(config, address));
  await ownerPage.getByLabel('Cihaz adı (isteğe bağlı)').fill('Synthetic laptop');
  const seed = ownerPage.getByRole('checkbox', { name: 'Bu cihazdaki kayıtları oluşturduğum aileye ekle' });
  assert.equal(await seed.isChecked(), false);
  await seed.check();
  await ownerPage.getByRole('button', { name: 'Kodu doğrula ve bağlan' }).click();
  await ownerPage.getByRole('heading', { name: 'Cihaz daveti' }).waitFor();
  await ownerPage.getByRole('button', { name: 'Davet oluştur veya yenile' }).click();
  const invite = ownerPage.locator('output.family-code');
  await invite.waitFor();
  const code = await invite.innerText();

  const tablet = await prepare('en', 'Prior test device', { width: 393, height: 852 });
  const childPage = await tablet.newPage();
  let secretInUrl = false;
  childPage.on('request', (request) => {
    if (request.url().includes(code) || request.url().includes('SYNTHETIC001')) secretInUrl = true;
  });
  await childPage.goto(app + '#/aile/SYNTHETIC001');
  await childPage.getByText('This older family link has expired.', { exact: false }).waitFor();
  assert.ok(childPage.url().endsWith('#/aile'));
  await childPage.getByLabel('Invite code').fill(code);
  await childPage.getByLabel('Device name (optional)').fill('Synthetic tablet');
  await childPage.getByRole('button', { name: 'Connect device' }).click();
  await childPage.waitForURL('**/#/ayarlar');
  await childPage.getByText('Family transition backup', { exact: false }).waitFor();
  assert.equal(await childPage.getByRole('heading', { name: 'Device invite' }).count(), 0);
  assert.ok(!secretInUrl && !childPage.url().includes(code), 'Invite must not appear in navigated or requested URLs');
  const cache = () => childPage.evaluate(() => JSON.parse(localStorage.getItem('basket-taktik.data.v2')));
  assert.equal((await cache()).profiles[0].name, 'Synthetic parent profile');
  const persistedCode = await childPage.evaluate((value) => Object.values(localStorage).some((entry) => entry.includes(value)), code.replaceAll('-', ''));
  assert.equal(persistedCode, false, 'The displayed invite is never saved in the browser');
  assert.ok(await childPage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'Family settings fit a mobile viewport');

  const anotherTab = await tablet.newPage();
  await anotherTab.goto(app + '#/ayarlar');
  const sync = (page) => page.getByRole('button', { name: 'Sync now' });
  await anotherTab.locator('.sync-ok').waitFor();
  let release;
  let started;
  const gate = new Promise((resolve) => { release = resolve; });
  const active = new Promise((resolve) => { started = resolve; });
  await childPage.route('**/rest/v1/rpc/family_v2_get', async (route) => {
    started();
    await gate;
    await route.continue();
  }, { times: 1 });
  try {
    await sync(childPage).click();
    await active;
    await sync(anotherTab).click();
    await until(() => anotherTab.evaluate(async () => (await navigator.locks.query()).pending.some((lock) => lock.name === 'basket-taktik.family.v2')),
      'The other tab must wait for the family sync lock');
  } finally { release(); }
  await childPage.locator('.sync-ok').waitFor();
  await anotherTab.locator('.sync-ok').waitFor();

  await tablet.setOffline(true);
  await sync(childPage).click();
  await childPage.locator('.sync-offline').waitFor();
  assert.equal((await cache()).profiles[0].name, 'Synthetic parent profile');
  await tablet.setOffline(false);

  const familyId = await ownerPage.evaluate(() => JSON.parse(localStorage.getItem('basket-taktik.sync.v2')).familyId);
  const recoveryDay = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  await sql.begin(async (tx) => {
    await tx`insert into family_private.backups(family_id,day,data,version)
      values (${familyId},${recoveryDay},${tx.json(snapshot('Recovered test player'))},1)`;
    // Seed a historical damaged row through the test database, outside the public write validator.
    await tx`update family_private.families set data=${tx.json({ ...empty, profiles: [null] })}, version=version+1 where id=${familyId}`;
  });
  await ownerPage.getByRole('button', { name: 'Şimdi eşitle' }).click();
  await ownerPage.locator('.sync-invalid').waitFor();
  await sync(childPage).click();
  await childPage.locator('.sync-invalid').waitFor();
  assert.equal((await cache()).profiles[0].name, 'Synthetic parent profile');
  await ownerPage.getByRole('button', { name: 'Cihazları ve yedekleri göster' }).click();
  const recovery = ownerPage.getByRole('listitem').filter({ hasText: recoveryDay });
  ownerPage.once('dialog', (dialog) => dialog.accept());
  await recovery.getByRole('button', { name: 'Geri yükle' }).click();
  await ownerPage.locator('.sync-ok').waitFor();
  const [restored] = await sql`select data from family_private.families where id=${familyId}`;
  assert.equal(restored.data.profiles[0].name, 'Recovered test player');
  assert.ok(await ownerPage.evaluate(() => {
    const backup = JSON.parse(localStorage.getItem('basket-taktik.backup.safety'));
    return JSON.parse(backup.raw).profiles[0].name === 'Synthetic parent profile';
  }), 'The owner keeps the pre-restore local data');
  await sync(childPage).click();
  await childPage.locator('.sync-ok').waitFor();
  assert.equal((await cache()).profiles[0].name, 'Recovered test player');

  await ownerPage.getByRole('button', { name: 'Cihazları ve yedekleri göster' }).click();
  const entry = ownerPage.getByRole('listitem').filter({ hasText: 'Synthetic tablet' });
  ownerPage.once('dialog', (dialog) => dialog.accept());
  await entry.getByRole('button', { name: 'Erişimi kaldır' }).click();
  await entry.waitFor({ state: 'hidden' });
  const syncButton = sync(childPage);
  if (await syncButton.isVisible()) await syncButton.click();
  await childPage.locator('.sync-revoked').waitFor();
  assert.equal((await cache()).profiles[0].name, 'Recovered test player');
  assert.ok(!secretInUrl, 'No family code was sent in a URL');
});
