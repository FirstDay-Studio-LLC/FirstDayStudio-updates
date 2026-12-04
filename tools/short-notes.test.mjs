// Checks shortNotes(), the website/update-notice "what's new" text. Run: node tools/short-notes.test.mjs
import assert from 'node:assert/strict';
import { shortNotes } from './publish-to-site.mjs';

// Short notes come back whole, without headings, list marks, links, emphasis or the licensing footer.
assert.equal(shortNotes('### Added\n- **Mac download** for [Display Pro](https://x.test).\n\n---\nLicensed installer ...'),
  'Mac download for Display Pro.');

// Display Lite 2.12.0: a short first sentence, then a long one. It used to end "...or the PC is…".
const lite = `### Added
- **FirstDay Sites licenses** (FirstDay Sites plan M3). A PC linked to FirstDay Sites whose church plan includes
  Display Lite (or Display Pro) gets its license from Sites: it is tied to this PC's machine code, renews when the PC
  syncs, and is removed when the plan no longer includes it or the PC is unlinked. Existing FL1- codes keep working.`;
const got = shortNotes(lite);
assert.equal(got, 'FirstDay Sites licenses (FirstDay Sites plan M3).');
assert.ok(!got.endsWith('…'));

// A long first sentence that fits is kept with the next whole sentences that fit, never a part of one.
const s1 = 'A'.repeat(150) + ' first.';
const s2 = 'B'.repeat(100) + ' second.';
const s3 = 'C '.repeat(100) + 'third.';
assert.equal(shortNotes(`${s1} ${s2} ${s3}`), `${s1} ${s2}`);

// A sentence that ends exactly at character 300 is kept.
const exact = 'x'.repeat(299) + '.'; // 300 characters
assert.equal(shortNotes(`${exact} ${'y '.repeat(50)}end.`), exact);

// No sentence end at all in the first 300 characters: cut at a word, with "…", at most 301 characters.
const words = 'word '.repeat(100).trim();
const w = shortNotes(words);
assert.ok(w.endsWith('…') && w.length <= 301 && !/wor…$/.test(w), w);

// Everything stays within what the feed (300) and the site keep.
for (const t of [lite, `${s1} ${s2} ${s3}`, words]) assert.ok(shortNotes(t).length <= 301);

console.log('short-notes: all checks passed');
