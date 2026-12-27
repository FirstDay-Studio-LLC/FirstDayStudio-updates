// node --test tools/*.test.mjs — runs sync-feed.mjs against a small local site.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

const file = Buffer.from('installer');
const good = { version: '2.0.0', versioned: '/downloads/versions/Pro-2.0.0.exe', size: file.length, sha256: createHash('sha256').update(file).digest('hex'), notes: 'New.' };
const old = { version: '1.0.0', notes: 'Old.', url: 'https://firstdaystudio.app/#download' };

async function run(t, manifest, drop = 0) {
  const asked = [], dir = mkdtempSync(join(tmpdir(), 'feed-')), feed = join(dir, 'latest.json');
  const server = createServer((q, s) => {
    const path = q.url.split('?')[0]; asked.push(path);
    if (asked.length <= drop) { q.socket.destroy(); return; }
    if (path === '/downloads/manifest.json') { s.writeHead(typeof manifest === 'number' ? manifest : 200); s.end(JSON.stringify(manifest)); } else s.end(file);
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  t.after(() => { server.close(); rmSync(dir, { recursive: true }); });
  writeFileSync(feed, JSON.stringify({ pro: old, studio: old, lite: old }));
  const { code, out } = await new Promise((ok) => execFile(process.execPath, ['tools/sync-feed.mjs', '--site', `http://127.0.0.1:${server.address().port}`, '--feed', feed],
    { env: { ...process.env, FDD_ALLOW_HTTP: '1', FDD_RETRY_MS: '10' } }, (e, stdout) => ok({ code: e ? e.code : 0, out: stdout.trim().split('\n').at(-1) })));
  return { code, out, asked, feed: JSON.parse(readFileSync(feed, 'utf8')) };
}

test('a problem with Lite does not hold back Pro, and one installer is downloaded once', async (t) => {
  const r = await run(t, { apps: { pro: { win: good }, lite: { win: { ...good, versioned: '/downloads/versions/Lite-2.0.0.exe', sha256: '0'.repeat(64) } } } });
  assert.deepEqual([r.code, r.out], [1, 'changed']);
  assert.deepEqual([r.feed.pro.version, r.feed.studio.version, r.feed.lite.version], ['2.0.0', '2.0.0', '1.0.0']);
  assert.equal(r.asked.filter((p) => p.includes('Pro-')).length, 1);
});
test('no manifest yet is fine, a site that is down is not', async (t) => {
  const none = await run(t, 404); assert.deepEqual([none.code, none.out], [0, 'unchanged']);
  const down = await run(t, 503); assert.equal(down.code, 1); assert.equal(down.feed.pro.version, '1.0.0');
});
test('a dropped connection is tried again, but not for ever', async (t) => {
  const site = { apps: { pro: { win: good } } };
  const back = await run(t, site, 2); assert.deepEqual([back.code, back.feed.pro.version], [0, '2.0.0']);
  const gone = await run(t, site, 99); assert.deepEqual([gone.code, gone.asked.length, gone.feed.pro.version], [1, 5, '1.0.0']);
});
