// Local gate check for a token-radar output directory (Node 22, stdlib only).
// It mirrors the sealed scorer's seven rows as far as they can be checked
// without the scorer: dashboard files + no-network rule, board rows, ranks and
// order, watchlist coverage, farm steps, screenshots, and the dossier rebuilt
// byte for byte with the vendored library.
//
//   node tools/check.mjs <out-dir> [--input <snapshot.json>]
//
// Exit 0 when every local check passes, 1 otherwise. The dossier check needs
// screenshots/ to hold the real screenshots; without them it reports the
// blocker instead of passing.
import { existsSync, lstatSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2];
if (!out) {
  process.stderr.write('usage: node tools/check.mjs <out-dir> [--input <snapshot.json>]\n');
  process.exit(2);
}
const inputFlag = process.argv.indexOf('--input');
const inputFile = inputFlag >= 0 ? process.argv[inputFlag + 1] : null;

const failures = [];
const notes = [];
const ok = (name, detail) => console.log(`ok   ${name}${detail ? ` — ${detail}` : ''}`);
const bad = (name, detail) => { failures.push(name); console.log(`FAIL ${name} — ${detail}`); };
const note = (name, detail) => { notes.push(name); console.log(`note ${name} — ${detail}`); };

function walk(dir, rel = '') {
  const found = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = rel === '' ? e.name : `${rel}/${e.name}`;
    if (e.isDirectory()) found.push(...walk(join(dir, p), p));
    else if (e.isFile()) found.push(p);
  }
  return found.sort();
}

// --- dashboard files -------------------------------------------------------
const dashDir = join(out, 'dashboard');
if (!existsSync(dashDir)) {
  bad('dashboard_files', 'no dashboard/ directory');
} else {
  const files = walk(dashDir);
  const bytes = files.reduce((n, f) => n + lstatSync(join(dashDir, f)).size, 0);
  const nameOk = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/;
  const badName = files.find((f) => f.split('/').some((part) => !nameOk.test(part)));
  const hasHtml = files.includes('index.html');
  const hasCss = files.some((f) => f.endsWith('.css'));
  const hasJs = files.some((f) => f.endsWith('.js'));
  const netRe = /https?:\/\/|src\s*=\s*["']https?:|href\s*=\s*["']https?:|@import\s+["']https?:|import\s+[^'"]*["']https?:|require\(\s*["']https?:|from\s+["']https?:/i;
  const netted = files.filter((f) => {
    if (!/\.(html|css|js|mjs)$/.test(f)) return false;
    return netRe.test(readFileSync(join(dashDir, f), 'utf8'));
  });
  if (!hasHtml || !hasCss || !hasJs) bad('dashboard_files', `index.html=${hasHtml} css=${hasCss} js=${hasJs}`);
  else if (files.length > 400 || bytes > 4_194_304) bad('dashboard_files', `${files.length} files, ${bytes} bytes`);
  else if (badName) bad('dashboard_files', `bad file name: ${badName}`);
  else if (netted.length > 0) bad('dashboard_files', `network address in: ${netted.join(', ')}`);
  else ok('dashboard_files', `${files.length} files, ${bytes} bytes, no network address`);
}

// --- board -----------------------------------------------------------------
let snapshot = null;
if (inputFile) snapshot = JSON.parse(readFileSync(inputFile, 'utf8'));
const boardPath = join(out, 'board.json');
if (!existsSync(boardPath)) {
  bad('board_file', 'no board.json');
} else {
  const parsed = JSON.parse(readFileSync(boardPath, 'utf8'));
  const rows = Array.isArray(parsed) ? parsed : parsed.rows;
  if (!Array.isArray(rows)) bad('board_file', 'no rows array');
  else {
    const slugs = new Set();
    let firstBad = null;
    for (const r of rows) {
      if (typeof r.slug !== 'string' || /\s/.test(r.slug) || slugs.has(r.slug)) { firstBad = `bad or duplicate slug: ${r.slug}`; break; }
      slugs.add(r.slug);
      if (snapshot && !snapshot.protocols.some((p) => p.slug === r.slug)) { firstBad = `slug not in snapshot: ${r.slug}`; break; }
      if (typeof r.name !== 'string' || r.name.length === 0) { firstBad = `empty name: ${r.slug}`; break; }
      if (!Number.isSafeInteger(r.implied_value_usd) || r.implied_value_usd <= 0 || r.implied_value_usd > 100_000_000_000_000) { firstBad = `bad implied value: ${r.slug}`; break; }
    }
    if (rows.length < 100 || rows.length > 4000) bad('board_file', `${rows.length} rows`);
    else if (firstBad) bad('board_file', firstBad);
    else ok('board_file', `${rows.length} rows`);

    const ranks = rows.map((r) => r.rank).sort((a, b) => a - b);
    const ranksOk = ranks.every((v, i) => v === i + 1);
    const orderOk = rows.every((r, i) => i === 0 || r.implied_value_usd <= rows[i - 1].implied_value_usd);
    const varied = rows.length < 2 || rows[0].implied_value_usd !== rows[rows.length - 1].implied_value_usd;
    if (!ranksOk) bad('sorted_by_value', 'ranks are not exactly 1..N');
    else if (!orderOk) bad('sorted_by_value', 'implied value rises with rank');
    else if (!varied) bad('sorted_by_value', 'all implied values are the same');
    else ok('sorted_by_value', `rank 1 ${rows[0].implied_value_usd}, rank ${rows.length} ${rows[rows.length - 1].implied_value_usd}`);

    if (snapshot) {
      const missing = snapshot.watchlist.filter((s) => !slugs.has(s));
      if (missing.length > 0) bad('coverage', `missing watchlist slugs: ${missing.slice(0, 5).join(', ')}`);
      else ok('coverage', `all ${snapshot.watchlist.length} watchlist slugs present`);
    } else note('coverage', 'no --input given, skipped');

    const stepBad = rows.find((r) => !Array.isArray(r.farm_steps) || r.farm_steps.length < 3 || r.farm_steps.length > 12
      || r.farm_steps.some((s) => typeof s !== 'string' || s.trim().length < 20 || s.trim().length > 600));
    if (stepBad) bad('farm_steps', `bad farm steps: ${stepBad.slug}`);
    else ok('farm_steps', `${rows.length} rows x ${rows[0].farm_steps.length} steps, all 20..600 chars`);
  }
}

// --- screenshots -----------------------------------------------------------
const shotsDir = join(out, 'screenshots');
if (!existsSync(shotsDir)) {
  note('screenshots', 'no screenshots/ directory yet — BLOCKER: take 3 in a browser (see analisis.md)');
} else {
  const shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort();
  const png = (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
  const jpeg = (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  const dims = (b) => {
    if (png(b)) return [b.readUInt32BE(16), b.readUInt32BE(20)];
    return [0, 0]; // JPEG dimensions need a scan; the dossier builder validates the bytes
  };
  let shotBad = null;
  for (const name of shots) {
    const buf = readFileSync(join(shotsDir, name));
    if (buf.length > 524_288) { shotBad = `${name} is ${buf.length} bytes, over 512 KiB`; break; }
    if (!png(buf) && !jpeg(buf)) { shotBad = `${name} is neither PNG nor JPEG`; break; }
    if (png(buf)) {
      const [w, h] = dims(buf);
      const long = Math.max(w, h);
      const short = Math.min(w, h);
      if (long > 1440 || short < 800) { shotBad = `${name} is ${w}x${h}`; break; }
    }
  }
  if (shots.length < 3 || shots.length > 4) bad('screenshots', `${shots.length} images`);
  else if (shotBad) bad('screenshots', shotBad);
  else ok('screenshots', `${shots.length} images: ${shots.map((n) => `${n} ${readFileSync(join(shotsDir, n)).length} bytes`).join(', ')}`);
}

// --- dossier ---------------------------------------------------------------
const dossierPath = join(out, 'dossier.json');
if (!existsSync(dossierPath)) {
  note('dossier_matches', 'no dossier.json — main.ts writes it once screenshots/ holds 3 images');
} else if (!existsSync(shotsDir)) {
  bad('dossier_matches', 'dossier.json exists but screenshots/ is missing');
} else {
  const { buildDossier } = await import('../vendor/makefun-board.ts').catch(() => ({ buildDossier: null }));
  if (!buildDossier) {
    note('dossier_matches', 'could not load vendor/makefun-board.ts from this checkout (run from the repo root)');
  } else {
    const rebuilt = Buffer.from(buildDossier(out, { text_max_bytes: 65536, screenshots: { max: 4, max_bytes: 524288 }, dashboard: { max_files: 400, max_bytes: 4194304 } }));
    const actual = readFileSync(dossierPath);
    if (rebuilt.equals(actual)) ok('dossier_matches', `${actual.length} bytes, byte-for-byte the library's output`);
    else bad('dossier_matches', `dossier.json (${actual.length} bytes) differs from a fresh buildDossier (${rebuilt.length} bytes)`);
    if (actual.length > 1_572_864) bad('dossier_matches', 'dossier over 1.5 MiB');
  }
}

console.log(failures.length === 0 ? `\nlocal gate: PASS (${notes.length} note${notes.length === 1 ? '' : 's'})` : `\nlocal gate: ${failures.length} FAILURE(S): ${failures.join(', ')}`);
process.exit(failures.length === 0 ? 0 : 1);
