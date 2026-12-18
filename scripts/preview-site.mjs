#!/usr/bin/env node
// usage: npm start [-- --port 4173] [-- --no-build]
// 公開するサイトを dist-start/ に組み立て、localhost で配信する。GitHub Pages と同じ見た目と動き（タイマー、合言葉、一覧）を確かめる用。
// 編集しながらの確認は npm run deck -- decks を使う。こちらは保存しても組み立て直さないので、変えたら起動し直す。
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { spawnSync } from 'node:child_process';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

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
function resolvePath(pathname) {
  let path = decodeURIComponent(pathname);
  if (path === '/lt' || path.startsWith('/lt/')) path = path.slice(3) || '/';
  const full = normalize(join(DIST, path));
  if (full !== DIST && !full.startsWith(DIST + sep)) return null;
  return full;
}

const server = createServer((req, res) => {
  const [pathname, query] = (req.url ?? '/').split('?');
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
  createReadStream(full).pipe(res);
});

// 使用中なら次の番号を試す。表示は実際に開いた番号を1回だけ出す
server.once('listening', () => {
  const { port } = server.address();
  console.log(`\nサイトのプレビュー: http://localhost:${port}/`);
  console.log(`デッキのスライドは http://localhost:${port}/<デッキ名>/slides/ 、タイマーは末尾に #timer10 などを付けます。`);
  console.log('終了は Ctrl+C です。');
});
let port = portArg >= 0 ? firstPort : Number(process.env.PORT) || firstPort;
let triesLeft = 10;
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE' && triesLeft-- > 0) server.listen(++port, '127.0.0.1');
  else { console.error(error.message); process.exit(1); }
});
server.listen(port, '127.0.0.1');
