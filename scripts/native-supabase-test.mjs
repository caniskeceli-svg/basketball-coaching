import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const root = new URL('../', import.meta.url);

function loopback(value, protocol) {
  let url;
  try { url = new URL(value ?? ''); }
  catch { assert.fail('A local Supabase endpoint is missing'); }
  assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) && url.protocol === protocol, 'An isolated loopback endpoint is required');
  return url;
}

export function settings() {
  let output;
  let command = process.env.FAMILY_SUPABASE_CLI || 'supabase';
  const workdir = process.env.FAMILY_SUPABASE_WORKDIR || fileURLToPath(root);
  const args = ['stack', 'status', '--output-format', 'json'];
  if (process.env.FAMILY_SUPABASE_STACK) args.push('--stack', process.env.FAMILY_SUPABASE_STACK);
  if (process.env.FAMILY_SUPABASE_WSL) {
    const localPath = workdir.match(/^([a-z]):[\\/](.*)$/i);
    assert.ok(localPath, 'A local Windows drive is required for the WSL runner');
    const wslPath = '/mnt/' + localPath[1].toLowerCase() + '/' + localPath[2].replaceAll('\\', '/');
    args.unshift('--distribution', process.env.FAMILY_SUPABASE_WSL, '--cd', wslPath, '--exec', command);
    command = 'wsl.exe';
  }
  try {
    output = execFileSync(command, args, {
      cwd: workdir, env: { ...process.env, SUPABASE_EXPERIMENTAL_STACK: '1' }, encoding: 'utf8',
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

export async function until(read, label) {
  for (let attempt = 0; attempt < 50; attempt++) {
    const result = await read();
    if (result) return result;
    await delay(100);
  }
  assert.fail(label);
}

export function connect(config) {
  return createClient(config.api.origin, config.publicKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: { fetch: (url, options) => fetch(url, { ...options, signal: AbortSignal.timeout(12_000) }) },
  });
}

export async function emailOtp(config, address) {
  return until(async () => {
    const list = await fetch(new URL('/api/v1/search?query=' + encodeURIComponent('to:' + address), config.mail), { signal: AbortSignal.timeout(5_000) });
    assert.ok(list.ok, 'Mailpit search failed');
    const row = (await list.json()).messages?.[0];
    if (!row) return null;
    const message = await fetch(new URL('/api/v1/message/' + row.ID, config.mail), { signal: AbortSignal.timeout(5_000) });
    assert.ok(message.ok, 'Mailpit message unavailable');
    const { Text, HTML } = await message.json();
    return `${Text ?? ''} ${HTML ?? ''}`.match(/\b\d{6,8}\b/)?.[0];
  }, 'Synthetic email code was not received');
}
