#!/usr/bin/env node
// Sends one installer to firstdaystudio.app (the FirstDay Downloads plugin), in signed 4 MB pieces.
// Usage:
//   SITE_PUBLISH_KEY="-----BEGIN PRIVATE KEY-----..." node publish-to-site.mjs \
//     --site https://firstdaystudio.app --app pro --platform win --version 2.8.0 --file dist/X.exe \
//     [--date 2026-11-22] [--notes-file notes.txt] [--tag v2.8.0] [--repo owner/name]
// Training videos (the website theme's /firstday-videos/v1 routes, same key and signing):
//   SITE_PUBLISH_KEY=... node publish-to-site.mjs --site https://firstdaystudio.app --kind video \
//     --file out/FirstDayDisplayPro-2.13.0-03-static-slides-and-pictures.mp4
// Exit 0 when the site serves the file (newly published, or it already had exactly this file). For a video, a
// different file already on the site under the same name is reported as a warning (videos are never replaced).
import { createHash, createPrivateKey, createPublicKey, randomBytes, sign } from 'node:crypto';
import { openSync, readSync, closeSync, statSync, readFileSync, createReadStream } from 'node:fs';
import { basename, extname } from 'node:path';

const CHUNK = 4 * 1024 * 1024;
const NS_APPS = '/firstday-downloads/v1';
const NS_VIDEOS = '/firstday-videos/v1';

// Training video names the site accepts (same rule as the theme's inc/video-upload.php).
export function videoNameOk(name) {
  return typeof name === 'string' && name.length <= 120 &&
    /^FirstDay[A-Z][A-Za-z]{1,30}(-(0|[1-9]\d{0,3})\.(0|[1-9]\d{0,3})\.(0|[1-9]\d{0,3}))?-\d{2}-[a-z0-9]+(-[a-z0-9]+)*\.mp4$/.test(name);
}

function args(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) throw new Error(`Unexpected argument ${a}`);
    out[a.slice(2)] = argv[++i];
  }
  return out;
}

export function canonical(method, route, time, nonce, upload, offset, body) {
  const h = createHash('sha256').update(body).digest('hex');
  return `FDD1\n${method}\n${route}\n${time}\n${nonce}\n${upload}\n${offset}\n${h}`;
}

export function fingerprint(key) {
  const raw = createPublicKey(key).export({ format: 'der', type: 'spki' }).subarray(-32);
  const h = createHash('sha256').update(raw).digest('hex').slice(0, 16).toUpperCase();
  return h.match(/.{4}/g).join(' ');
}

// Short "what's new" text for the website and the update notice: the release notes without headings,
// list marks, links or the licensing footer, cut at a sentence end before 300 characters. It is never cut in the
// middle of a sentence when a whole sentence fits (Display Lite 2.12.0's card once ended "...or the PC is…"); only
// notes with no sentence end in their first 300 characters are cut at a word, with "…".
export function shortNotes(md) {
  let t = String(md || '').split(/\n-{3,}\s*\n/)[0];
  t = t.replace(/^#+ .*$/gm, ' ').replace(/^\s*[-*+]\s+/gm, ' ').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
       .replace(/[*_`]/g, '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  if (t.length <= 300) return t;
  const cut = t.slice(0, 301); // a sentence ending exactly at character 300 still counts
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  return end > 0 ? cut.slice(0, end + 1) : cut.slice(0, 300).replace(/\s+\S*$/, '') + '…';
}

async function sha256File(path) {
  const h = createHash('sha256');
  for await (const c of createReadStream(path)) h.update(c);
  return h.digest('hex');
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const o = args(process.argv.slice(2));
  const video = o.kind === 'video';
  if (o.kind && !video) throw new Error('--kind must be video (or left out for an installer)');
  for (const k of video ? ['site', 'file'] : ['site', 'app', 'platform', 'version', 'file']) if (!o[k]) throw new Error(`--${k} is required`);
  if (video && !videoNameOk(basename(o.file))) throw new Error(`${basename(o.file)} is not a training video name the site accepts`);
  const NS = video ? NS_VIDEOS : NS_APPS;
  const pem = process.env.SITE_PUBLISH_KEY;
  if (!pem || !pem.includes('PRIVATE KEY')) throw new Error('SITE_PUBLISH_KEY is not set (Settings > Secrets and variables > Actions).');
  const key = createPrivateKey(pem);
  if (key.asymmetricKeyType !== 'ed25519') throw new Error('SITE_PUBLISH_KEY is not an Ed25519 key.');
  const site = new URL(o.site);
  if (site.protocol !== 'https:' && process.env.FDD_ALLOW_HTTP !== '1') throw new Error('--site must be https://');
  console.log(`Publishing key fingerprint: ${fingerprint(key)} (Settings > FirstDay Downloads on the site shows the same)`);

  const size = statSync(o.file).size;
  const sha = await sha256File(o.file);
  const ext = extname(o.file).slice(1).toLowerCase();
  const notes = o['notes-file'] ? shortNotes(readFileSync(o['notes-file'], 'utf8')) : '';

  async function call(route, { body = Buffer.alloc(0), upload = '', offset = '', json = false } = {}) {
    const full = `${NS}/${route}`;
    for (let attempt = 1; ; attempt++) {
      const time = String(Math.floor(Date.now() / 1000));
      const nonce = randomBytes(16).toString('hex');
      const sig = sign(null, Buffer.from(canonical('POST', full, time, nonce, upload, offset, body)), key).toString('base64');
      let res, data;
      try {
        res = await fetch(new URL(`${site.pathname.replace(/\/$/, '')}/wp-json${full}`, site), {
          method: 'POST',
          headers: {
            'Content-Type': json ? 'application/json' : 'application/octet-stream',
            'X-FirstDay-Time': time, 'X-FirstDay-Nonce': nonce, 'X-FirstDay-Upload': upload,
            'X-FirstDay-Offset': offset, 'X-FirstDay-Signature': sig,
          },
          body,
          redirect: 'error',
          signal: AbortSignal.timeout(120000),
        });
        const text = await res.text();
        try { data = JSON.parse(text); } catch { data = { message: text.slice(0, 300) }; }
      } catch (e) {
        res = null; data = { message: String(e.message || e) };
      }
      if (res && res.ok) return data;
      const status = res ? res.status : 0;
      // The offset answer says how much the site has; the caller resumes from there.
      if (status === 409 && data?.code === 'fdd_offset') return { resume: data.data?.have };
      const retry = status === 0 || status === 429 || status >= 500;
      if (!retry || attempt >= 4) {
        throw new Error(`${route}: HTTP ${status || 'no answer'}: ${data?.message || ''}`);
      }
      console.log(`  ${route}: HTTP ${status || 'no answer'} (${data?.message || ''}); trying again`);
      await sleep(5000 * attempt);
    }
  }

  const what = video ? basename(o.file) : `${o.app} ${o.platform} ${o.version}`;
  const meta = (extra = {}) => Buffer.from(JSON.stringify(video
    ? { name: basename(o.file), size, sha256: sha, ...extra }
    : { app: o.app, platform: o.platform, ext, version: o.version, size, sha256: sha,
        date: o.date || new Date().toISOString().slice(0, 10), notes, tag: o.tag || '', repo: o.repo || '', ...extra }));
  let begin;
  try {
    begin = await call('begin', { json: true, body: meta() });
  } catch (e) {
    if (video && /HTTP 409/.test(e.message)) {
      console.log(`::warning::${what}: ${e.message.replace(/^begin: /, '')} (left as it is)`);
      return;
    }
    throw e;
  }
  if (begin.status === 'current') {
    console.log(`The site already serves this exact ${what} file. Nothing to do.`);
    return;
  }
  const id = begin.upload;
  const step = Math.min(CHUNK, begin.chunk || CHUNK);
  console.log(`Uploading ${o.file} (${(size / 1048576).toFixed(1)} MB, SHA-256 ${sha}) as upload ${id.slice(0, 8)}…`);

  const fd = openSync(o.file, 'r');
  try {
    let off = 0, lastPct = -1, best = 0, stuck = 0;
    while (off < size) {
      const n = Math.min(step, size - off);
      const buf = Buffer.alloc(n);
      readSync(fd, buf, 0, n, off);
      const r = await call('chunk', { body: buf, upload: id, offset: String(off) });
      if (r.resume !== undefined) {
        const have = Number(r.resume);
        if (!Number.isSafeInteger(have) || have < 0 || have > size) throw new Error('The site answered with a bad offset.');
        console.log(`  the site has ${have} bytes; continuing from there`);
        stuck = have > best ? 0 : stuck + 1;
        best = Math.max(best, have);
        if (stuck >= 5) throw new Error(`The site keeps asking to continue from ${have} bytes; stopped. Try again later.`);
        await new Promise((ok) => setTimeout(ok, 1000 * stuck));
        off = have;
        continue;
      }
      off = r.received;
      const pct = Math.floor((off / size) * 10) * 10;
      if (pct !== lastPct) { console.log(`  ${pct}%`); lastPct = pct; }
    }
  } finally {
    closeSync(fd);
  }
  let fin;
  try {
    fin = await call('finish', { upload: id });
  } catch (e) {
    // The site may have finished but its answer was lost: ask again whether it now serves this file.
    const again = await call('begin', { json: true, body: meta({ check: true }) }).catch(() => null);
    if (again?.status === 'current') { console.log(`Published (confirmed on a second look).`); return; }
    throw e;
  }
  console.log(video ? `Published: ${new URL(fin.file, site)}` : `Published: ${new URL(fin.file, site)} is now ${fin.version}.`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(`::error::${e.message}`); process.exit(1); });
}
