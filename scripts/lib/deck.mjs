// deck.md を読み、Marp のスライドと記事の HTML を作る。
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marp } from '@marp-team/marp-core';
import MarkdownIt from 'markdown-it';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
// deck.md の先頭の theme: で選ぶ。指定がなければ LT 用の iotlt
const THEMES = ['iotlt', 'lecture'].map((t) => join(ROOT, `design-system/marp/${t}.css`));

// 一覧での種類。講演テーマのデッキは「講演」、それ以外は「LT」
export const kindOf = (meta) => (meta.theme === 'lecture' ? '講演' : 'LT');

function splitLines(text) {
  // コードブロックの中の --- を区切りと間違えないように、行単位で見る
  const slides = [[]];
  let fence = null;
  for (const line of text.split('\n')) {
    const m = /^\s*(`{3,}|~{3,})/.exec(line);
    if (m) {
      if (!fence) fence = m[1][0];
      else if (m[1][0] === fence) fence = null;
    }
    if (!fence && /^---\s*$/.test(line)) slides.push([]);
    else slides[slides.length - 1].push(line);
  }
  return slides.map((s) => s.join('\n'));
}

export function lockedSlideIndices(md) {
  return splitLines(parseDeck(md).body).flatMap((slide, index) => {
    const classes = [...slide.matchAll(/<!--\s*_class\s*:\s*([\s\S]*?)-->/g)].map((match) => match[1]);
    return classes.some((value) => value.trim().split(/\s+/).includes('locked')) ? [index] : [];
  });
}

// 「1:30」「90s」「90秒」「2m」「2分」「1分30秒」を秒にする。読めなければ null
export function parseSeconds(value) {
  const v = String(value ?? '').trim();
  let m;
  if ((m = /^(\d+):([0-5]\d)$/.exec(v))) return Number(m[1]) * 60 + Number(m[2]);
  if ((m = /^(\d+(?:\.\d+)?)\s*(?:s|sec|秒)$/i.exec(v))) return Math.round(Number(m[1]));
  if ((m = /^(\d+(?:\.\d+)?)\s*(?:m|min|分)$/i.exec(v))) return Math.round(Number(m[1]) * 60);
  if ((m = /^(\d+)\s*分\s*(\d+)\s*秒$/.exec(v))) return Number(m[1]) * 60 + Number(m[2]);
  return null;
}

// 発表タイマー用の予定。front matter の duration（話す時間、分）と qa（質疑、分）、
// 各スライドの <!-- time: 1:30 --> は1枚あたりの予定
export function slideTiming(md) {
  const { meta, body } = parseDeck(md);
  const minutes = (value) => value === undefined || value === '' ? null
    : /^\d+(\.\d+)?$/.test(String(value)) ? Math.round(Number(value) * 60) : parseSeconds(value);
  // 書いていなければ、時間別の版はフォルダ名の時間、LT は5分。講演は書いたときだけ
  const fromPath = (/(\d+)min\/?$/.exec(String(meta.path ?? '')) ?? [])[1];
  const duration = minutes(meta.duration ?? fromPath) ?? (kindOf(meta) === 'LT' ? 5 * 60 : null);
  // 質疑の時間（分）。話す時間が終わったら、タイマーが質疑の残り時間に切り替わる
  const qa = minutes(meta.qa);
  const times = splitLines(body).map((slide) => {
    const m = /<!--\s*time\s*:\s*([^>]*?)\s*-->/.exec(slide);
    return m ? parseSeconds(m[1]) : null;
  });
  return { duration, qa, times, date: meta.date ? String(meta.date) : null };
}

export function parseDeck(md) {
  const src = md.replace(/\r\n/g, '\n');
  const fm = /^---\n([\s\S]*?)\n---\n?/.exec(src);
  const meta = {};
  if (fm) {
    for (const line of fm[1].split('\n')) {
      const m = /^([A-Za-z_]+):\s*(.*)$/.exec(line);
      if (!m) continue;
      let v = m[2].trim();
      if (/^(".*"|'.*')$/.test(v)) v = v.slice(1, -1);
      meta[m[1]] = v === 'true' ? true : v === 'false' ? false : v;
    }
  }
  return { meta, body: fm ? src.slice(fm[0].length) : src };
}

export function renderSlides(md, { title = '', assetPrefix = '../../design-system', extraTheme } = {}) {
  const marp = new Marp({ html: true, math: false, emoji: { shortcode: false, unicode: false } });
  const [lt] = THEMES.map((t) => marp.themeSet.add(readFileSync(t, 'utf8')));
  if (extraTheme) marp.themeSet.add(extraTheme);
  marp.themeSet.default = lt;
  const { html, css } = marp.render(md);
  const count = (html.match(/<svg\b[^>]*\bdata-marpit-svg/g) ?? []).length;
  // 枚数が合わないときは1枚ごとの時間を使わず、全体の時間だけ渡す
  const timing = slideTiming(md);
  if (timing.times.length !== count) timing.times = [];
  const hasTiming = timing.duration || timing.times.some(Boolean);
  const timingScript = hasTiming ? `<script type="application/json" id="lt-timing">${JSON.stringify(timing).replace(/</g, '\\u003c')}</script>\n` : '';
  const esc = title.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  return {
    count,
    html: `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc}</title>
<link rel="icon" type="image/png" href="${assetPrefix}/project/assets/Logos/favicon.png">
<style>${css}</style>
<link rel="stylesheet" href="${assetPrefix}/project/components/bundle.css">
<script src="${assetPrefix}/project/components/bundle.js"></script>
</head>
<body>
${timingScript}<main class="lt-deck">
${html}
</main>
<script>IoTLT.Deck.mount();</script>
</body>
</html>
`,
  };
}

// 記事: 発表者ノート（<!-- --> のコメント）を本文として、スライドの内容と順に並べる
const DIRECTIVE = /^\s*_?[A-Za-z]+\s*:/;

export function renderArticle(md, { assetPrefix = '../' } = {}) {
  const { body } = parseDeck(md);
  const it = new MarkdownIt({ html: true, linkify: true, breaks: true });
  const parts = [];
  for (const raw of splitLines(body)) {
    let cls = '';
    const notes = [];
    const text = raw.replace(/<!--([\s\S]*?)-->/g, (_, c) => {
      if (DIRECTIVE.test(c)) {
        const m = /^\s*_?class\s*:\s*(.+?)\s*$/m.exec(c);
        if (m) cls = m[1];
      } else {
        notes.push(c.trim());
      }
      return '';
    }).replace(/!\[bg[^\]]*\]/g, '![]').trim();
    if (cls.split(/\s+/).includes('locked')) continue;
    // 1枚目と自己紹介はページの見出しと重なるので記事には入れない
    if (/\b(title|profile)\b/.test(cls)) continue;
    const heading = (/^#{1,6}\s+(.+)$/m.exec(text) ?? [])[1] ?? '';
    const plain = text.replace(/\s+/g, ' ');
    const html = it.render(text)
      .replace(/<(\/?)h1\b/g, '<$1h2')
      .replace(/\sstyle="[^"]*"/g, '')
      .replace(/(src|poster)="images\//g, '$1="slides/images/')
      // テーマの素材は記事ページの階層から site root へ戻った先にある
      .replace(/(src|poster)="(?:\.\.\/)+design-system\//g, `$1="${assetPrefix}design-system/`)
      .replace(/<img /g, '<img loading="lazy" ')
      .trim();
    const notesHtml = notes.map((n) => it.render(n)).join('');
    if (!html && !notesHtml) continue;
    const prev = parts[parts.length - 1];
    // スライドを複製して段階的に見せた分は、最後の1枚だけ残す
    if (prev && heading && prev.heading === heading && plain.includes(prev.plain.replace(/^#{1,6} .+? /, ''))) {
      parts[parts.length - 1] = { heading, plain, html, notes: [prev.notes, notesHtml].filter(Boolean).join('') };
    } else {
      parts.push({ heading, plain, html, notes: notesHtml });
    }
  }
  return parts.map((p) => `<section>\n${p.html}\n${p.notes}</section>`).join('\n');
}

export function applySlideAdjustments(html, adjustments = {}) {
  const rules = [];
  for (const [key, value] of Object.entries(adjustments)) {
    const match = /^(\d+):(\d+):((?:\d+\.)*\d+)$/.exec(key);
    if (!match || !value || !Number.isInteger(value.x) || !Number.isInteger(value.y)) continue;
    const [slide, section, ...path] = [Number(match[1]), Number(match[2]), ...match[3].split('.').map(Number)];
    let selector = `svg[data-marpit-svg]:nth-of-type(${slide + 1}) > foreignObject:nth-of-type(${section + 1}) > section`;
    for (const child of path) selector += ` > :nth-child(${child + 1})`;
    const declarations = [`translate:${value.x}px ${value.y}px!important`];
    if (Number.isInteger(value.width)) declarations.push(`width:${value.width}px!important`);
    if (Number.isInteger(value.height)) declarations.push(`height:${value.height}px!important`);
    rules.push(`${selector}{${declarations.join(';')}}`);
  }
  if (!rules.length) return html;
  return html.replace('</head>', `<style data-lt-adjustments>${rules.join('\n')}</style>\n</head>`);
}
