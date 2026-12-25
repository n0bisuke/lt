#!/usr/bin/env node
// usage: npm run deploy [-- "コミットメッセージ"]
//        npm run deploy -- --dry-run   （何がコミットされるかだけを表示）
// サイトを確認してから git add / commit / push する。
// 公開リポジトリなので、decks/ は published: true のデッキだけを add する。
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDeck } from './lib/deck.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const stamp = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Tokyo' }).slice(0, 16);
const message = args.find((a) => !a.startsWith('--')) || `Update slides ${stamp}`;

const run = (cmd, ...a) => execFileSync(cmd, a, { cwd: ROOT, stdio: 'inherit' });

function isPublished(dir) {
  const md = join(dir, 'deck.md');
  if (existsSync(md)) return parseDeck(readFileSync(md, 'utf8')).meta.published === true;
  const json = join(dir, 'deck.json');
  return existsSync(json) && JSON.parse(readFileSync(json, 'utf8')).published === true;
}

// Speaker Deck の一覧を更新する。取得できなくても、前回の内容のまま続ける
try {
  run('node', 'scripts/fetch-external.mjs', '--speakerdeck-only');
} catch {
  console.error('注意: 外部スライドの一覧を更新できなかったので、前回の内容を使います。');
}

// 未完成のデッキ（lt-slot や【要確認】が残っているなど）があればここで止まる
try {
  run('node', 'scripts/build-tokens.mjs');
  const thumbnails = spawnSync('node', ['scripts/export-pdf.mjs', '--thumbnail-only', '--missing-thumbnails'], { cwd: ROOT, encoding: 'utf8' });
  if (thumbnails.status === 0) {
    if (thumbnails.stdout) process.stdout.write(thumbnails.stdout);
    if (thumbnails.stderr) process.stderr.write(thumbnails.stderr);
  } else if (`${thumbnails.stderr}\n${thumbnails.stdout}`.includes('Playwright の Chromium を起動できません')) {
    console.error('注意: ローカルでサムネイルを生成できませんでした。Pages Actions で不足分を生成します。');
  } else {
    process.stderr.write(thumbnails.stderr || thumbnails.stdout || 'サムネイル生成に失敗しました。');
    process.exit(thumbnails.status ?? 1);
  }
  run('node', 'scripts/build-site.mjs', ...(dryRun ? [] : ['--move-unused']));
} catch {
  console.error('サイトを組み立てられなかったので、コミットしていません。');
  process.exit(1);
}

const decks = readdirSync(join(ROOT, 'decks'), { withFileTypes: true }).filter((e) => e.isDirectory());
try {
  run('node', 'scripts/private-drafts.mjs', 'encrypt');
} catch {
  console.error('未公開デッキを暗号化できなかったので、コミットしていません。');
  process.exit(1);
}

const published = decks.filter((e) => isPublished(join(ROOT, 'decks', e.name))).map((e) => e.name);
const drafts = decks.map((e) => e.name).filter((n) => !published.includes(n));
const draftDirs = decks.filter((e) => e.name.startsWith('mikoukai_')).map((e) => e.name);
const encryptedTracked = spawnSync('git', ['ls-files', '--', 'drafts-encrypted'], { cwd: ROOT, encoding: 'utf8' }).stdout?.trim();
const hasEncryptedFiles = existsSync(join(ROOT, 'drafts-encrypted'))
  && readdirSync(join(ROOT, 'drafts-encrypted')).some((name) => name.endsWith('.json.enc'));
const paths = [
  ['.', ':(exclude)decks'],
  ...published.map((n) => [`decks/${n}`]),
  ...(hasEncryptedFiles || encryptedTracked ? [['drafts-encrypted']] : []),
];

// 取り除かれた公開デッキも削除としてコミットする。未公開デッキの削除は含めない。
const deleted = spawnSync('git', ['ls-files', '--deleted', '-z', '--', 'decks'], { cwd: ROOT, encoding: 'utf8' }).stdout;
const deletedDecks = [...new Set(deleted.split('\0').filter(Boolean).map((file) => file.split('/')[1]))];
for (const name of deletedDecks) {
  if (!name || existsSync(join(ROOT, 'decks', name))) continue;
  const headDeck = spawnSync('git', ['show', `HEAD:decks/${name}/deck.md`], { cwd: ROOT, encoding: 'utf8' });
  const headJson = headDeck.status === 0
    ? null
    : spawnSync('git', ['show', `HEAD:decks/${name}/deck.json`], { cwd: ROOT, encoding: 'utf8' });
  const wasPublished = headDeck.status === 0
    ? parseDeck(headDeck.stdout).meta.published === true
    : headJson.status === 0 && JSON.parse(headJson.stdout).published === true;
  if (wasPublished) paths.push([`decks/${name}`]);
}

// 複数版を親フォルダへ移したとき、以前の `-10min` / `-5min` フォルダの削除も公開する。
// 公開済み variants デッキに対応し、Git 管理下にあり、作業ツリーから消えたものだけを追加する。
for (const name of published) {
  const dir = join(ROOT, 'decks', name);
  const md = join(dir, 'deck.md');
  if (!existsSync(md) || parseDeck(readFileSync(md, 'utf8')).meta.variants !== true) continue;
  for (const suffix of ['10min', '5min']) {
    const legacy = `decks/${name}-${suffix}`;
    if (existsSync(join(ROOT, legacy))) continue;
    const tracked = spawnSync('git', ['ls-files', '-z', '--', legacy], { cwd: ROOT, encoding: 'utf8' }).stdout;
    if (tracked) paths.push([legacy]);
  }
}

if (dryRun) {
  for (const p of paths) run('git', 'add', '-A', '-n', '--', ...p);
  for (const name of draftDirs) run('git', 'rm', '-r', '--cached', '--dry-run', '--ignore-unmatch', '--', `decks/${name}`);
  console.log(`未公開のためコミットしないデッキ: ${drafts.join(', ') || 'なし'}`);
  process.exit(0);
}

for (const name of draftDirs) run('git', 'rm', '-r', '--cached', '--ignore-unmatch', '--', `decks/${name}`);
for (const p of paths) run('git', 'add', '-A', '--', ...p);
if (spawnSync('git', ['diff', '--cached', '--quiet'], { cwd: ROOT }).status === 0) {
  const pendingDrafts = spawnSync('git', ['status', '--short', '--untracked-files=all', '--', ...drafts.map((name) => `decks/${name}`)], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
  if (pendingDrafts) {
    console.log('コミット対象に変更はありません。未公開デッキの変更は安全のためコミットしていません:');
    console.log(pendingDrafts);
  } else console.log('コミット対象に変更はありません。');
} else {
  run('git', 'commit', '-m', message);
}
run('git', 'push', 'origin', 'HEAD');
console.log(`未公開のためコミットしていないデッキ: ${drafts.join(', ') || 'なし'}`);
