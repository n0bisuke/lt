// 隣の原稿リポジトリで実行するローカル専用のビルド。公開サイトの設定は読み込まない。
import { createReadStream, cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, statSync, watch, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { randomUUID } from 'node:crypto';
import { parseDeck, renderSlides, applySlideAdjustments } from './lib/deck.mjs';

const engine = realpathSync(fileURLToPath(new URL('..', import.meta.url)));
const workspace = realpathSync(process.cwd());
const sources = join(workspace, 'decks');
const dist = join(workspace, 'dist');
const preview = join(dist, 'preview');
const command = process.argv[2];
if (!['sync', 'preview', 'pdf'].includes(command) || process.argv.length > 3) {
  throw new Error('原稿リポジトリで npm run sync / deck / export-pdf を実行してください。');
}
if (workspace === engine || !existsSync(sources) || realpathSync(sources) !== sources) {
  throw new Error('独立した原稿リポジトリのルートから実行してください。');
}
mkdirSync(dist, { recursive: true });
if (realpathSync(dist) !== dist) throw new Error('dist には実ディレクトリを指定してください。');

const mediaTypes = {
  '.css': 'text/css', '.js': 'text/javascript', '.html': 'text/html; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.gif': 'image/gif', '.svg': 'image/svg+xml', '.avif': 'image/avif', '.ttf': 'font/ttf',
  '.otf': 'font/otf', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.webm': 'video/webm', '.mp4': 'video/mp4', '.mov': 'video/quicktime'
};
function copyMedia(from, to) {
  if (!existsSync(from)) return;
  cpSync(from, to, { recursive: true, filter(path) {
    const stat = lstatSync(path);
    return stat.isDirectory() || (stat.isFile() && /^(image|video|font)\//.test(mediaTypes[extname(path).toLowerCase()] ?? ''));
  } });
}
function sync() {
  const stage = mkdtempSync(join(dist, '.preview-'));
  const decks = [];
  try {
    const ds = join(stage, 'design-system');
    const shared = join(engine, 'design-system');
    for (const file of ['tokens.css', 'project/components/bundle.css', 'project/components/bundle.js']) {
      cpSync(join(shared, file), join(ds, file));
    }
    for (const path of ['project/assets', 'lecture/assets', 'lecture/fonts']) copyMedia(join(shared, path), join(ds, path));
    const entries = readdirSync(sources, { withFileTypes: true }).filter(e => e.isDirectory());
    for (const { name } of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      const dir = join(sources, name);
      const files = ['deck.md', 'slides.md'].filter(f => existsSync(join(dir, f)));
      if (!files.length) continue;
      if (files.length > 1) throw new Error(name + ': deck.md と slides.md が両方あります。原稿を1つ選んでください。');
      const source = readFileSync(join(dir, files[0]), 'utf8');
      const { meta } = parseDeck(source);
      const title = String(meta.title || name);
      let extraTheme;
      if (meta.theme === 'genai-lecture') {
        extraTheme = readFileSync(join(workspace, 'design-system/theme.css'), 'utf8');
        for (const path of ['assets', 'fonts']) copyMedia(join(workspace, 'design-system', path), join(ds, path));
      } else if (meta.theme && !['lecture', 'iotlt'].includes(meta.theme)) {
        throw new Error(name + ': 未対応のテーマ ' + meta.theme);
      }
      const rendered = renderSlides(source, { title, extraTheme });
      const target = join(stage, 'decks', name);
      mkdirSync(target, { recursive: true });
      const adjustments = join(dir, '.lt-adjustments.json');
      const html = existsSync(adjustments)
        ? applySlideAdjustments(rendered.html, JSON.parse(readFileSync(adjustments, 'utf8')))
        : rendered.html;
      writeFileSync(join(target, 'index.html'), html);
      copyMedia(join(dir, 'images'), join(target, 'images'));
      decks.push({ name, title, count: rendered.count });
    }
    const links = decks.map(({ name, title, count }) => {
      const label = title.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
      return '<li><a href="./decks/' + encodeURIComponent(name) + '/index.html">' + label + '</a>（' + count + '枚）</li>';
    });
    writeFileSync(join(stage, 'index.html'), '<!doctype html><html lang="ja"><meta charset="utf-8"><title>非公開スライド</title><h1>非公開スライド</h1><ul>' + links.join('\n') + '</ul></html>');
    writeFileSync(join(stage, '.lt-generated'), '');
    const previous = join(dist, '.previous-' + randomUUID());
    if (existsSync(preview)) {
      if (realpathSync(preview) !== preview || !existsSync(join(preview, '.lt-generated'))) throw new Error('既存の dist/preview を保護しました。');
      renameSync(preview, previous);
    }
    try { renameSync(stage, preview); }
    catch (error) {
      if (existsSync(previous) && !existsSync(preview)) renameSync(previous, preview);
      throw error;
    }
    rmSync(previous, { force: true, recursive: true });
  } finally { rmSync(stage, { force: true, recursive: true }); }
  console.log('dist/preview/index.html を更新しました（' + decks.length + 'デッキ）');
  return decks;
}

function serve() {
  let revision = 0;
  let timer;
  watch(sources, { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      try { sync(); revision++; } catch (error) { console.error(error.message); }
    }, 200);
  });
  createServer((req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      if (path === '/__revision') { res.setHeader('Cache-Control', 'no-store'); res.end(String(revision)); return; }
      const file = resolve(preview, '.' + path + (path.endsWith('/') ? 'index.html' : ''));
      if (!file.startsWith(preview + sep) || !existsSync(file) || realpathSync(file) !== file || !statSync(file).isFile()) {
        res.writeHead(404).end(); return;
      }
      const type = mediaTypes[extname(file).toLowerCase()];
      if (!type) { res.writeHead(404).end(); return; }
      res.setHeader('Content-Type', type);
      res.setHeader('Cache-Control', 'no-store');
      if (extname(file) === '.html') {
        const reload = '<script>setInterval(async()=>{try{if(await (await fetch("/__revision")).text()!=="' + revision + '")location.reload()}catch{}},1000)</script>';
        res.end(readFileSync(file, 'utf8').replace('</html>', reload + '</html>'));
      } else { createReadStream(file).on('error', () => res.destroy()).pipe(res); }
    } catch { res.writeHead(400).end(); }
  }).listen(Number(process.env.PORT ?? 37301), '127.0.0.1', function () {
    console.log('ローカルプレビュー http://127.0.0.1:' + this.address().port + '/');
  });
}

async function exportPdf(decks) {
  const { chromium } = await import('playwright');
  const { PDFDocument } = await import('pdf-lib');
  const output = join(dist, 'pdf');
  mkdirSync(output, { recursive: true });
  if (realpathSync(output) !== output) throw new Error('dist/pdf には実ディレクトリを指定してください。');
  const browser = await chromium.launch();
  try {
    for (const { name, count } of decks) {
      const page = await browser.newPage();
      try {
        await page.goto(pathToFileURL(join(preview, 'decks', name, 'index.html')).href);
        await page.emulateMedia({ media: 'print' });
        await page.evaluate(async () => { await document.fonts.ready; });
        const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
        const pages = (await PDFDocument.load(pdf)).getPageCount();
        if (pages !== count) throw new Error(name + ': PDF ' + pages + 'ページ / 原稿 ' + count + '枚');
        const path = join(output, name + '.pdf');
        const temp = path + '.' + randomUUID();
        writeFileSync(temp, pdf);
        renameSync(temp, path);
        console.log(relative(workspace, path) + '（' + count + 'ページ）');
      } finally { await page.close(); }
    }
  } finally { await browser.close(); }
}
const decks = sync();
if (command === 'preview') serve();
if (command === 'pdf') await exportPdf(decks);
