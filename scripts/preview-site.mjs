#!/usr/bin/env node
// usage: npm start [-- --port 4173] [-- --no-build]
// 公開するサイトを dist-start/ に組み立て、ソース変更を監視して自動更新する。
import { createReadStream, existsSync, readdirSync, readFileSync, statSync, watch } from 'node:fs';
import { createServer } from 'node:http';
import { spawnSync } from 'node:child_process';
import { dirname, extname, join, normalize, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDeck } from './lib/deck.mjs';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
// npm run deck が使う dist/ を書き換えないよう、別のフォルダに組み立てる
const DIST = join(ROOT, 'dist-start');
const args = process.argv.slice(2);
const portArg = args.indexOf('--port');
const firstPort = portArg >= 0 ? Number(args[portArg + 1]) : 4173;
if (!Number.isInteger(firstPort) || firstPort <= 0) {
  console.error('使い方: npm start [-- --port 4173] [-- --no-build]');
  process.exit(1);
}

if (!args.includes('--no-build')) {
  for (const [script, ...rest] of [['scripts/build-tokens.mjs'], ['scripts/build-site.mjs', '--out', 'dist-start']]) {
    const result = spawnSync(process.execPath, [script, ...rest], { cwd: ROOT, stdio: 'inherit' });
    if (result.status !== 0) {
      console.error('サイトを組み立てられなかったので、配信しません。');
      process.exit(result.status ?? 1);
    }
  }
}
if (!existsSync(join(DIST, 'index.html'))) {
  console.error('dist-start/index.html がありません。--no-build を外して実行してください。');
  process.exit(1);
}

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.ico': 'image/x-icon', '.pdf': 'application/pdf',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf', '.mp4': 'video/mp4', '.webm': 'video/webm',
};

// 公開URLは /lt/ の下なので、同じパスでも開けるようにする
const reloadClients = new Set();
function resolvePath(pathname) {
  let path = decodeURIComponent(pathname);
  if (path === '/lt' || path.startsWith('/lt/')) path = path.slice(3) || '/';
  const full = normalize(join(DIST, path));
  if (full !== DIST && !full.startsWith(DIST + sep)) return null;
  return full;
}

const server = createServer((req, res) => {
  const [pathname, query] = (req.url ?? '/').split('?');
  if (pathname === '/__live-reload') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    res.write('data: connected\n\n');
    reloadClients.add(res);
    req.on('close', () => reloadClients.delete(res));
    return;
  }
  let full;
  try { full = resolvePath(pathname); } catch { full = null; }
  if (full && existsSync(full) && statSync(full).isDirectory()) {
    // ディレクトリは末尾に / を付けて開き直し、相対パスを公開時と揃える
    if (!pathname.endsWith('/')) {
      res.writeHead(301, { Location: pathname + '/' + (query ? '?' + query : '') });
      res.end();
      return;
    }
    full = join(full, 'index.html');
  }
  if (!full || !existsSync(full)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('見つかりません');
    return;
  }
  res.writeHead(200, { 'Content-Type': TYPES[extname(full).toLowerCase()] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
  if (extname(full).toLowerCase() === '.html') {
    const html = readFileSync(full, 'utf8').replace('</body>', '<script>new EventSource("/__live-reload").onmessage=function(e){if(e.data==="reload")location.reload()}</script></body>');
    res.end(html);
  } else createReadStream(full).pipe(res);
});


let rebuildTimer;
const changedDecks = new Set();
let fullRebuildRequested = false;
function runFullBuild() {
  for (const [script, ...rest] of [['scripts/build-tokens.mjs'], ['scripts/build-site.mjs', '--out', 'dist-start']]) {
    const result = spawnSync(process.execPath, [script, ...rest], { cwd: ROOT, stdio: 'inherit' });
    if (result.status !== 0) return false;
  }
  return true;
}
function rebuild() {
  if (args.includes('--no-build')) return;
  const rebuildAll = fullRebuildRequested;
  const targets = [...changedDecks];
  fullRebuildRequested = false;
  changedDecks.clear();
  console.log(rebuildAll
    ? '\n変更を検知。サイト全体を更新しています…'
    : `\n変更を検知。${targets.length} 本のデッキを更新しています…`);
  let ok = true;
  if (rebuildAll) ok = runFullBuild();
  else {
    for (const dir of targets) {
      const result = spawnSync(process.execPath, ['scripts/build-site.mjs', '--out', 'dist-start', '--skip-variants', '--only-dir', relative(ROOT, dir)], { cwd: ROOT, stdio: 'inherit' });
      if (result.status !== 0) { ok = false; break; }
    }
  }
  if (ok) {
    console.log(rebuildAll ? 'サイト全体を更新しました。' : '変更したデッキを更新しました。');
    for (const client of reloadClients) client.write('data: reload\n\n');
  } else console.error('再ビルドに失敗しました。前回のプレビューを配信し続けます。');
  if (fullRebuildRequested || changedDecks.size) queueRebuild();
}
function queueRebuild() { clearTimeout(rebuildTimer); rebuildTimer = setTimeout(rebuild, 500); }
function owningDeck(changedPath) {
  const decksRoot = join(ROOT, 'decks');
  let current = changedPath;
  try { if (!statSync(current).isDirectory()) current = dirname(current); } catch { current = dirname(current); }
  while (current.startsWith(decksRoot + sep) && current !== decksRoot) {
    if (existsSync(join(current, 'deck.md')) || existsSync(join(current, 'deck.json'))) return current;
    current = dirname(current);
  }
  return null;
}
if (!args.includes('--no-build')) {
  try {
    watch(join(ROOT, 'decks'), { recursive: true }, (_event, filename) => {
      const deck = filename ? owningDeck(join(ROOT, 'decks', filename.toString())) : null;
      if (deck) changedDecks.add(deck);
      else fullRebuildRequested = true;
      queueRebuild();
    });
  } catch (error) { console.warn(`変更監視を開始できません: decks (${error.message})`); }
  for (const dir of ['design-system/project', 'design-system/lecture']) {
    try { watch(join(ROOT, dir), { recursive: true }, () => { fullRebuildRequested = true; queueRebuild(); }); }
    catch (error) { console.warn(`変更監視を開始できません: ${dir} (${error.message})`); }
  }
  for (const file of ['site.json', 'external.json']) {
    try { watch(join(ROOT, file), () => { fullRebuildRequested = true; queueRebuild(); }); }
    catch (error) { console.warn(`変更監視を開始できません: ${file} (${error.message})`); }
  }
}
function latestDecks() {
  const found = [];
  const decksRoot = join(ROOT, 'decks');
  function visit(dir) {
    let entries;
    try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return; }
    if (entries.some((entry) => entry.isFile() && entry.name === 'deck.md')) {
      const md = join(dir, 'deck.md');
      try {
        const meta = parseDeck(readFileSync(md, 'utf8')).meta;
        const fallback = dir.slice(decksRoot.length + 1).split(sep).join('/');
        const route = String(meta.path ?? meta.id ?? fallback);
        if (existsSync(join(DIST, route, 'index.html'))) found.push({ route, title: meta.title ?? route, time: statSync(md).mtimeMs });
      } catch {}
    }
    for (const entry of entries) if (entry.isDirectory() && !['images', 'notes', 'unused'].includes(entry.name)) visit(join(dir, entry.name));
  }
  visit(decksRoot);
  return found.sort((a, b) => b.time - a.time).slice(0, 3);
}

// 使用中なら次の番号を試す。表示は実際に開いた番号を1回だけ出す
server.once('listening', () => {
  const { port } = server.address();
  console.log(`\nサイトのプレビュー: http://localhost:${port}/`);
  console.log(`デッキのスライドは http://localhost:${port}/<デッキ名>/slides/ 、タイマーは末尾に #timer10 などを付けます。`);
  const recent = latestDecks();
  if (recent.length) {
    console.log('最近編集したデッキ:');
    for (const deck of recent) console.log(`- ${deck.title}: http://localhost:${port}/${deck.route}/`);
  }
  console.log('変更を監視中。保存すると再ビルドしてページを更新します。');
  console.log('終了は Ctrl+C です。');
});
let port = portArg >= 0 ? firstPort : Number(process.env.PORT) || firstPort;
let triesLeft = 10;
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE' && triesLeft-- > 0) server.listen(++port, '127.0.0.1');
  else { console.error(error.message); process.exit(1); }
});
server.listen(port, '127.0.0.1');
