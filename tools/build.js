#!/usr/bin/env node
// MASAKRA site generator.
// Usage: node tools/build.js [--prod]
//   --prod  leaves out projects marked `draft: true` (not finished) or `hidden: true` (taken off the site); use for the live site
// Output goes to ./dist. Every link is relative, so the folder works on any host and in any subfolder.
// Two languages: Slovak at the root (primary), English under /en/.
// UI texts live in src/texts.json; a project's Slovak version in src/projects/<slug>/index.sk.md.

const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { marked } = require('marked');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const OUT = path.join(ROOT, 'dist');
const PROD = process.argv.includes('--prod');

const siteBase = JSON.parse(fs.readFileSync(path.join(SRC, 'site.json'), 'utf8'));
const TEXTS = JSON.parse(fs.readFileSync(path.join(SRC, 'texts.json'), 'utf8'));
const LANGS = { sk: '', en: 'en/' };            // language → folder prefix
// The showreel is exported in several widths (reel-<width>.mp4); the page script picks the one that fits the visitor's screen.
const REEL = fs.readdirSync(path.join(SRC, 'assets', 'media'))
  .map((f) => /^reel-(\d+)\.mp4$/.exec(f)).filter(Boolean).map((m) => +m[1]).sort((a, b) => a - b);
const REEL_DEFAULT = REEL.find((w) => w >= 1920) || REEL[REEL.length - 1];   // what a browser without scripts gets
const MAIN = 'sk';                                // the language at the site root
let L = TEXTS[MAIN], LANG = MAIN, site = siteBase; // set per language in the build loop
function setLang(lang) {
  LANG = lang; L = TEXTS[lang];
  const base = { ...siteBase };
  for (const l of Object.keys(LANGS)) delete base[l];
  site = { ...base, ...(siteBase[lang] || {}) };
}

// ---------- helpers ----------
// One logo for every background: letters take the text colour, the square is styled in CSS (.lsq).
function inlineLogo() {
  const raw = fs.readFileSync(path.join(SRC, 'assets', 'logo-white-volt.svg'), 'utf8');
  return raw
    .replace(/<svg[^>]*viewBox="([^"]+)"[^>]*>/, '<svg viewBox="$1" role="img" aria-label="MASAKRA" focusable="false">')
    .replace(/<g fill="#FFF">/i, '<g fill="currentColor">')
    .replace(/(<rect[^>]*?) fill="#E0FF00"/i, '$1 class="lsq"');
}
const logo = inlineLogo();
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Typography: no one-letter word, lone digit or ampersand at the end of a line, numbers and their units stay together.
const nb = (s) => String(s ?? '')
  .replace(/(?<=^|[\s(„“])([aikosuvzAIKOSUVZ\d]) (?=\S)/g, '$1\u00a0')
  .replace(/ & (?=\S)/g, ' &\u00a0')
  .replace(/\b([eE])-mail/g, '$1-\u2060mail')
  .replace(/(\d) (\d{3})(?!\d)/g, '$1\u00a0$2')
  .replace(/(\d) (€|%|rokov|strán|strana|hodiny|hodín|minút|s\b)/g, '$1\u00a0$2');
const t = (s) => esc(nb(s));
// A title followed by an arrow: the arrow never drops to a line of its own, it stays with the last word.
const withArrow = (s) => {
  const x = nb(s);
  const i = Math.max(x.lastIndexOf(' '), x.lastIndexOf('\u00a0'));
  return `${esc(x.slice(0, i + 1))}<span class="nw">${esc(x.slice(i + 1))}&nbsp;<span class="arr" aria-hidden="true">→</span></span>`;
};
// Headlines: a closing full stop is drawn as a square, the way the logo ends.
const SQ = '<span class="sq" aria-hidden="true"></span>';
// Short content hash of the stylesheet and script, added to their addresses so a new deploy is never mixed with cached old files.
const VER = require('crypto').createHash('sha1').update(fs.readFileSync(path.join(__dirname, '..', 'src', 'assets', 'css', 'main.css'))).update(fs.readFileSync(path.join(__dirname, '..', 'src', 'assets', 'js', 'main.js'))).digest('hex').slice(0, 8);
const hl = (s) => { const x = String(s ?? ''); return x.endsWith('.') ? t(x.slice(0, -1)) + SQ : t(x); };
function rmrf(p) { fs.rmSync(p, { recursive: true, force: true }); }
function copyDir(from, to, filter = () => true) {
  fs.mkdirSync(to, { recursive: true });
  for (const f of fs.readdirSync(from)) {
    const a = path.join(from, f), b = path.join(to, f);
    if (fs.statSync(a).isDirectory()) copyDir(a, b, filter);
    else if (filter(f)) fs.copyFileSync(a, b);
  }
}
function write(rel, html) {
  const p = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, html);
}

// ---------- projects ----------
// Pages taken off the live site (`hidden: true` in a project's index.md): slug → the project that now shows its work
// (`moved: <slug>`), or '' when there is none. Their old addresses send the visitor on, see the end of the build.
const HIDDEN = {};
function loadProjects() {
  const dir = path.join(SRC, 'projects');
  const list = [];
  for (const slug of fs.readdirSync(dir)) {
    const file = path.join(dir, slug, 'index.md');
    if (!fs.existsSync(file)) continue;
    const { data, content } = matter(fs.readFileSync(file, 'utf8'));
    // `draft` is a page that is not finished, `hidden` a finished one that is not shown for now. Neither goes to the live
    // site; the files stay in src/, and a preview build (without --prod) still makes both.
    if (PROD && data.hidden) HIDDEN[slug] = typeof data.moved === 'string' ? data.moved : '';
    if (PROD && (data.draft || data.hidden)) continue;
    const p = { slug, ...data, body: content, i18n: {} };
    if (!p.thumb && fs.existsSync(path.join(dir, slug, 'thumb.webp'))) p.thumb = 'thumb.webp';
    // The project's square on the home page: stvorec.svg (a logo; when it carries timing, the page script plays it) or stvorec.webp.
    if (!p.square) p.square = ['stvorec.svg', 'stvorec.webp'].find((f) => fs.existsSync(path.join(dir, slug, f)));
    p.squareMoves = !!p.square && p.square.endsWith('.svg') && /^<svg[^>]*\sdata-dur=/.test(fs.readFileSync(path.join(dir, slug, p.square), 'utf8'));
    for (const lang of Object.keys(LANGS)) {
      const f = path.join(dir, slug, `index.${lang}.md`);
      if (fs.existsSync(f)) { const tr = matter(fs.readFileSync(f, 'utf8')); p.i18n[lang] = { ...tr.data, body: tr.content }; }
    }
    list.push(p);
  }
  list.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  return list;
}
// Project in the current language: translated fields override the English ones.
function loc(p) {
  const tr = p.i18n[LANG];
  if (!tr) return p;
  const out = { ...p, ...tr };
  if (tr.cover) out.cover = { ...p.cover, ...tr.cover };
  if (tr.alts && p.gallery) {
    // A caption like `Story: Praha` is read by YAML as a pair, not as text, and would be written out as "[object Object]".
    tr.alts.forEach((a, i) => { if (a != null && typeof a !== 'string') throw new Error(`${p.slug}: caption ${i + 1} in alts is not text. Put it in quotes: ${JSON.stringify(a)}`); });
    if (tr.alts.length !== p.gallery.length) throw new Error(`${p.slug}: ${tr.alts.length} captions in alts for ${p.gallery.length} gallery items`);
    out.gallery = p.gallery.map((g, i) => (tr.alts[i] ? { ...g, alt: tr.alts[i] } : g));
  }
  if (!tr.body || !tr.body.trim()) out.body = p.body;
  return out;
}
function sections(md) {
  // Split markdown on "## Heading" into [{title, html}]
  const out = [];
  let cur = null;
  for (const line of md.split('\n')) {
    const m = line.match(/^##\s+(.*)/);
    if (m) { if (cur) out.push(cur); cur = { title: m[1].trim(), md: '' }; }
    else if (cur) cur.md += line + '\n';
  }
  if (cur) out.push(cur);
  return out.filter((s) => s.md.trim()).map((s) => ({ title: s.title, html: marked.parse(nb(s.md.trim())) }));
}
// A picture can have other sizes next to it, named <name>-w<width>.webp (01-logo-w2880.webp, 01-logo-w3840.webp). The page
// then offers all of them and every screen takes the smallest file that is enough for it: a larger one for a dense display,
// a smaller one for a phone or an ordinary monitor.
function webpSize(file) {
  const b = Buffer.alloc(32);
  const fd = fs.openSync(file, 'r'); fs.readSync(fd, b, 0, 32, 0); fs.closeSync(fd);
  const kind = b.toString('latin1', 12, 16);
  if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (kind === 'VP8L') { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >>> 14) & 0x3fff)]; }
  return [0, 0];
}
const webpWidth = (file) => webpSize(file)[0];
const LARGER = {};   // project → { 'name.webp': [[width, file], …] }
function srcset(slug, file, url, sizes) {
  if (!LARGER[slug]) {
    LARGER[slug] = {};
    for (const f of fs.readdirSync(path.join(SRC, 'projects', slug))) {
      const m = /^(.+)-w(\d+)\.webp$/.exec(f);
      if (m) (LARGER[slug][`${m[1]}.webp`] = LARGER[slug][`${m[1]}.webp`] || []).push([+m[2], f]);
    }
  }
  const more = LARGER[slug][file];
  const own = more ? webpWidth(path.join(SRC, 'projects', slug, file)) : 0;
  if (!own) return '';
  const all = [[own, file], ...more].sort((a, b) => a[0] - b[0]);
  return ` srcset="${all.map(([w, f]) => `${url}${esc(f)} ${w}w`).join(', ')}" sizes="${sizes}"`;
}
// How wide a picture is on the page, for `sizes`. The numbers follow main.css: pages stop growing at 2400 px, the gallery
// has 12 columns with a 16 px gap and 16 px at the sides (10 px and 10 px on a phone, where only spans 3 and 4 sit in pairs).
// They are rounded slightly down, because a browser that is told a
// width even a fraction too large skips a file that fits exactly and takes the next, larger one.
const down = (n) => Math.floor(n * 10) / 10;
const up = (n) => Math.ceil(n * 10) / 10;
const SIZES_COVER = '(min-width: 2400px) 2400px, 100vw';
function sizesOfSpan(span) {
  const phone = span <= 4 ? 'calc(50vw - 15px)' : 'calc(100vw - 20px)';
  if (span >= 12) return `(max-width: 760px) ${phone}, (min-width: 2400px) 2368px, calc(100vw - 32px)`;
  const cut = up((208 * span) / 12 - (span - 1) * 16);   // 208 = 2 × 16 px sides + 11 × 16 px gaps
  return `(max-width: 760px) ${phone}, (min-width: 2400px) ${down((2192 * span) / 12 + (span - 1) * 16)}px, calc(${down((span / 12) * 100)}vw - ${cut}px)`;
}
// A loop in the gallery (main.css, .lp) is as wide as the page on a phone; elsewhere as wide as its span, or narrower where the
// screen is low. Where nothing moves, its n pictures stand side by side across the row instead. The larger of the two is
// said: a file a little too large costs nothing that shows, one too small is soft.
function sizesOfLoop(span, n) {
  const own = span >= 12 ? 'calc(100vw - 32px)' : `calc(${down((span / 12) * 100)}vw - ${up((208 * span) / 12 - (span - 1) * 16)}px)`;
  const row = `calc(${down(100 / n)}vw - ${up((32 + (n - 1) * 16) / n)}px)`;
  const big = Math.max(span >= 12 ? 2368 : down((2192 * span) / 12 + (span - 1) * 16), down((2368 - (n - 1) * 16) / n));
  return `(max-width: 760px) calc(100vw - 20px), (min-width: 2400px) ${big}px, max(${own}, ${row})`;
}
function media(img, ratio, loop) {
  // `scene`: the cover is a black scene that never grows taller than the screen, and its pictures stand whole on it (main.css).
  const r = 'r-' + (img?.ratio || ratio || '16-9') + (img?.scene ? ' scene' : '');
  return `<div class="media ${r}"${loop ? loop.attrs : ''}><img src="${esc(img.src)}"${img.set || ''} alt="${esc(img.alt || '')}" loading="lazy" decoding="async">${loop ? loop.frames : ''}</div>`;
}
// How wide a picture is drawn on a cover, for `sizes`. An ordinary cover fills the page's width. On a scene the box is the
// page's width and as tall as its ratio gives, but at most the screen under the header (64 px; 56 px on a phone, so there the
// answer comes out a hair smaller, which is the safe side): a whole picture is as wide as that height allows, one that fills
// (`fit: cover`) is at least as wide as the box, and each picture of a pair is as wide as the full height makes it.
function sizesOnCover(slug, c, file, how) {
  if (!c.scene && how !== 'pair') return SIZES_COVER;
  const [w, h] = webpSize(path.join(SRC, 'projects', slug, file));
  if (!w || !h) return SIZES_COVER;
  const [bw, bh] = String(c.ratio || '16-9').split('-').map(Number);
  const r = w / h;
  const one = (full, unit) => {
    const tall = `${down((full * r * bh) / bw)}${unit}`;   // the picture at the height the box's own ratio gives
    const high = c.scene ? `, (100vh - 64px) * ${Math.floor(r * 1000) / 1000}` : '';
    if (how === 'pair') return high ? `min(${tall}${high})` : tall;
    if (how === 'fill') return `max(${full}${unit}, min(${tall}${high}))`;
    return `min(${full}${unit}, ${tall}${high})`;
  };
  return `(min-width: 2400px) ${one(2400, 'px')}, ${one(100, 'vw')}`;
}
// A picture can be followed by more pictures, shown one after another in the same place in hard cuts (`loop`, seconds per
// picture in `t`, the first picture's own time in `hold`). A frame stays under the next one, so a picture that decodes late
// never shows a gap.
// On a cover only the cover itself is in the first paint: the page script fetches the others once the page has loaded and
// starts the cycle when all of them are ready. It makes `passes` rounds (2 unless set) and rests on the cover. A frame can be
// two pictures side by side (`pair: [left, right]` in place of `src`), each whole at the full height. On a cover that is a
// scene (`cover.scene`) every picture stands whole on black; `fit: cover` lets one frame fill the scene instead.
// In the gallery the other pictures are ordinary lazy images that stay hidden until the script stacks them, so without the
// script, or where less motion is asked for, the page shows all of them side by side (main.css). It cuts for as long as it is
// on screen unless `passes` is set.
function loopOf(slug, c, url, sizes, cover) {
  if (!c.loop || !c.loop.length) return null;
  const sec = (n) => String(Math.round(n * 100) / 100);
  let at = c.hold || (cover ? 1.4 : 1.2);                   // how long the first picture itself stays
  const start = c.loop.map((f) => { const a = at; at += f.t || (cover ? 0.75 : 1.2); return a; });
  const passes = c.passes || (cover ? 2 : 0);
  const img = (src, size, more) => {
    const set = srcset(slug, src, url, size);
    const from = cover ? `data-src="${url}${esc(src)}"${set.replace(' srcset=', ' data-srcset=')}` : `src="${url}${esc(src)}"${set}`;
    return `<img ${from} alt="" aria-hidden="true"${cover ? '' : ' loading="lazy"'} decoding="async"${more}>`;
  };
  const frames = c.loop.map((f, i) => {
    const when = ` data-a="${sec(start[i])},${sec(i + 2 < start.length ? start[i + 2] : at)}" hidden`;
    if ((f.pair || f.fit) && !cover) throw new Error(`${slug}: pair and fit are for a cover loop only (${f.src || f.pair})`);
    if (f.fit && !(f.fit === 'cover' && c.scene)) throw new Error(`${slug}: fit can only be "cover", on a cover with scene: true (${f.src})`);
    if (f.pair) return `<div class="two"${when}>${f.pair.map((src) => img(src, sizesOnCover(slug, c, src, 'pair'), '')).join('')}</div>`;
    return img(f.src, cover ? sizesOnCover(slug, c, f.src, f.fit ? 'fill' : 'whole') : sizes, `${f.fit ? ' style="object-fit:cover"' : ''}${when}`);
  }).join('');
  return { attrs: ` data-loop data-dur="${sec(at)}"${passes ? ` data-loops="${passes}"` : ''}`, frames, count: c.loop.length + 1 };
}
function video(v, ratio) {
  // Muted looping clip. Loaded and played only while on screen (assets/js/main.js); the poster shows until then.
  const r = ratio ? ` r-${ratio}` : '';
  const poster = v.poster ? ` poster="${esc(v.poster)}"` : '';
  return `<div class="media vid${r}"><video muted loop playsinline preload="none"${poster} data-src="${esc(v.video)}" aria-label="${esc(v.alt || '')}"></video></div>`;
}
function natural(img) {
  // Gallery item: a video loop, a cropped image (ratio set) or an image at its own proportions.
  if (img.video) return video(img, img.ratio || '1-1');
  // `anim`: an SVG that is laid over the picture and plays while it is on screen (assets/js/main.js); the picture is what shows
  // without it. `anim: true` when the picture itself is that SVG.
  const anim = img.anim ? ` data-anim="${esc(img.anim)}"` : '';
  // `frames`: the further pictures of a loop (loopOf), which needs a fixed shape, so it comes with `ratio`.
  if (img.ratio) return `<div class="media r-${img.ratio}"${anim}${img.frames ? img.frames.attrs : ''}><img src="${esc(img.src)}"${img.set || ''} alt="${esc(img.alt || '')}" loading="lazy" decoding="async"${img.pos ? ` style="object-position:${esc(img.pos)}"` : ''}>${img.frames ? img.frames.frames : ''}</div>`;
  const wh = img.w && img.h ? ` width="${img.w}" height="${img.h}"` : '';
  return `<div class="media natural"${anim}><img src="${esc(img.src)}"${img.set || ''} alt="${esc(img.alt || '')}"${wh} loading="lazy" decoding="async"></div>`;
}

// ---------- layout ----------
// `root` = relative path to the site root (where assets/ and work/<slug>/ images live).
// `base` = relative path to the home folder of the current language (root for SK, root + 'en/' for EN).
// `page` = the page's path inside a language folder ('index.html' or 'work/<slug>.html').
const abs = (lang, page) => `${site.url}/${LANGS[lang]}${page === 'index.html' ? '' : page}`;

function head({ title, description, root, page, cls, jsonld }) {
  const alternates = Object.keys(LANGS).map((l) => `<link rel="alternate" hreflang="${l}" href="${esc(abs(l, page))}">`).join('\n');
  return `<!doctype html>
<html lang="${L.htmlLang}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(abs(LANG, page))}">
${alternates}
<link rel="alternate" hreflang="x-default" href="${esc(abs(MAIN, page))}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:locale" content="${L.ogLocale}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(abs(LANG, page))}">
<meta property="og:image" content="${esc(site.url)}/assets/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#000000">
<link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${root}assets/icon-180.png">
<link rel="preload" href="${root}assets/fonts/space-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}assets/css/main.css?v=${VER}">
<script>(function(h){h.className='js rv';setTimeout(function(){if(!window.__masakra)h.className='js'},3500)})(document.documentElement)</script>
<script defer src="${root}assets/js/main.js?v=${VER}"></script>${jsonld ? `\n<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body class="${cls}">
<a class="skip" href="#main">${esc(L.skip)}</a>`;
}
function langSwitch(root, page) {
  // SK / EN: the current language is plain text, the other one links to the same page in that language.
  const items = Object.keys(LANGS).map((l) => (l === LANG
    ? `<span aria-current="true">${l.toUpperCase()}</span>`
    : `<a href="${root}${LANGS[l]}${page}" hreflang="${l}" lang="${l}" title="${esc(TEXTS[l].langName)}">${l.toUpperCase()}</a>`));
  return `<div class="lang" role="group" aria-label="${esc(L.langLabel)}">${items.join('<span class="sep" aria-hidden="true">/</span>')}</div>`;
}
function header(root, base, home, page) {
  const h = home ? '' : `${base}index.html`;
  return `<header class="hdr" data-hdr>
<div class="hdr-in">
<a class="logo" href="${base}index.html" aria-label="${esc(L.home)}">${logo}</a>
<nav class="nav" aria-label="${esc(L.navLabel)}">
<a class="nl" href="${h}#work">${esc(L.navWork)}</a>
<a class="nl" href="${h}#offer">${esc(L.navOffer)}</a>
<a class="nl" href="${h}#about">${esc(L.navAbout)}</a>
${langSwitch(root, page)}
<a class="btn sm" href="${h}#contact">${esc(L.navCta)}</a>
</nav>
</div>
</header>`;
}
function contactForm() {
  const opt = (list) => list.map((x) => `<option>${t(x)}</option>`).join('');
  return `<form class="form" data-form data-to="${esc(site.email)}" data-subject="${esc(L.mailSubject)}" data-hello="${esc(L.mailHello)}" data-missing="${esc(L.missing)}" data-copied="${esc(L.copied)}" data-opened="${esc(L.opened)}" novalidate>
<p class="say">
<span class="w">${t(L.f1)}</span> <input class="fi" type="text" name="name" autocomplete="name" placeholder="${esc(L.fName)}" aria-label="${esc(L.fNameLabel)}" required>
<span data-opt><span class="w">${t(L.f2)}</span> <input class="fi" type="text" name="company" autocomplete="organization" placeholder="${esc(L.fCompany)}" aria-label="${esc(L.fCompanyLabel)}"></span><span class="w">.</span>
<span class="w">${t(L.f3)}</span> <select class="fi" name="need" aria-label="${esc(L.fNeedLabel)}">${opt(L.needs)}</select><span class="w">.</span>
<span class="w">${t(L.f4)}</span> <select class="fi" name="budget" aria-label="${esc(L.fBudgetLabel)}" data-budget>${opt(L.budgets)}</select><span class="w">.</span>
<span class="w">${t(L.f5)}</span> <input class="fi" type="text" name="contact" autocomplete="email" placeholder="${esc(L.fContact)}" aria-label="${esc(L.fContactLabel)}" required><span class="w">.</span>
</p>
<p class="low" data-low hidden>${t(L.lowNote)}</p>
<label class="more"><span class="lbl">${t(L.fMore)}</span><textarea name="more" rows="3" placeholder="${esc(L.fMorePh)}"></textarea></label>
<div class="form-actions">
<button class="btn" type="submit">${t(L.send)}</button>
<button class="btn ghost" type="button" data-copy>${t(L.copy)}</button>
</div>
<p class="form-msg" data-msg role="status" aria-live="polite"></p>
</form>`;
}
function contactAndFooter() {
  return `<section id="contact" class="contact dark" data-tone>
<div class="wrap">
<p class="lbl">${t(L.contactLabel)}</p>
<h2 class="h2 xl">${hl(L.contactTitle)}</h2>
<div class="contact-grid">
${contactForm()}
<div class="direct">
<p class="lbl">${t(L.direct)}</p>
<a class="mail" href="mailto:${esc(site.email)}">${esc(site.email)}</a>${site.phone ? `\n<a class="mail" href="tel:${esc(site.phone.replace(/\s/g, ''))}">${t(site.phone)}</a>` : ''}
<p class="note">${t(L.contactNote)}</p>
</div>
</div>
</div>
<div class="wordmark" data-close aria-hidden="true">${logo}<i class="plane"></i></div>
<footer class="foot">
<span>© ${new Date().getFullYear()} ${esc(site.name)} · ${esc(site.owner)} · ${t(site.location)}</span>
<nav aria-label="${esc(L.socialLabel)}">
<a href="${esc(site.instagram)}" rel="noopener">Instagram</a>
<a href="${esc(site.facebook)}" rel="noopener">Facebook</a>
<a href="#top">${t(L.backTop)}</a>
</nav>
</footer>
</section>
</body>
</html>`;
}

// ---------- pages ----------
function homePage(projects) {
  const root = LANGS[LANG] ? '../' : '';
  const base = '';
  const page = 'index.html';
  const img = (p, f) => `${root}work/${p.slug}/${esc(f)}`;

  // Work: one project is one square, its name and an arrow, and the whole block is the link. A square is the file stvorec.svg
  // or stvorec.webp in the project's folder (without one, the thumbnail or the cover is cut to a square).
  const ARROW = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path d="M2 8h11.2M8.6 3.4 13.2 8l-4.6 4.6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
  const featured = (site.featured || []).map((slug) => projects.find((p) => p.slug === slug)).filter(Boolean);
  const others = projects.filter((p) => !featured.includes(p));
  const square = (p) => {
    const f = p.square || p.thumb || p.cover.src;
    const side = !p.square ? 0 : f.endsWith('.svg') ? 1080 : webpWidth(path.join(SRC, 'projects', p.slug, f));
    return `<div class="pj-img"${p.squareMoves ? ` data-anim="${img(p, f)}"` : ''}><img src="${img(p, f)}" alt=""${side ? ` width="${side}" height="${side}"` : ''} loading="lazy" decoding="async"></div>`;
  };
  const item = (p, h, note, cls, i) => `<li${cls ? ` class="${cls}"` : ''} style="--i:${i}" data-rv><a class="pj" href="${base}work/${p.slug}.html">
${square(p)}
<div class="pj-cap">
<${h} class="pj-name">${t(p.title)}</${h}>
<span class="pj-go">${ARROW}</span>
<p class="pj-note">${note}</p>
</div>
</a></li>`;
  // The identities sit three in a row. When the count leaves one or two over, the first rows take two larger squares each.
  const wide = featured.length % 3 === 2 ? 2 : featured.length % 3 === 1 ? 4 : 0;
  const lead = featured.map((p, i) => item(p, 'h3', `${t(p.kicker || p.industry || '')}${p.agency ? `<span class="pj-credit">${t(`${L.with} ${p.agency}`)}</span>` : ''}`, i < wide ? 'w3' : '', i < wide ? i % 2 : (i - wide) % 3)).join('\n');
  // The other projects sit five in a row. When their count fills rows of four and not rows of five (4, 8, 12, 16), they sit
  // four in a row, so the last row is not left with an empty place.
  const four = others.length % 5 !== 0 && others.length % 4 === 0;
  const rest = others.map((p, i) => item(p, 'h4', t(p.tag || p.category || ''), '', i % (four ? 4 : 5))).join('\n');

  const ids = (site.identities || []).map((x, i) => `<li class="id" style="--i:${i}">
<div class="flip" data-flip>
<img class="fa" src="${root}assets/media/id/${esc(x.slug)}-a.webp" alt="${esc(`${L.logoOf} ${x.name}`)}" width="960" height="540" loading="lazy" decoding="async">
<img class="fb" src="${root}assets/media/id/${esc(x.slug)}-b.webp" alt="${esc(`${L.patternOf} ${x.name}`)}" width="960" height="540" loading="lazy" decoding="async">
</div>
<p class="id-cap"><b>${t(x.name)}</b><span>${t(x[LANG] || '')}</span></p>
</li>`).join('\n');

  const clients = site.clients.map((c) => `<li>${t(c)}</li>`).join('');
  const scope = L.scope.map(([h, p]) => `<li><b>${t(h)}</b><span>${t(p)}</span></li>`).join('\n');
  const steps = L.steps.map(([h, p], i) => `<li><span class="n" aria-hidden="true">${i + 1}</span><h4>${t(h)}</h4><p>${t(p)}</p></li>`).join('\n');
  const pillars = L.ag.map(([h, p]) => `<li><h4>${t(h)}</h4><p>${t(p)}</p></li>`).join('\n');
  const h1 = L.h1.map((x, i) => `<span class="ln">${t(x)}${i === L.h1.length - 1 ? '<span class="dot" data-dot aria-hidden="true"></span>' : ''}</span>`).join(' ');
  const quote = L.quoteLines.map((x, i, a) => `<span class="ln">${i === 0 ? esc(L.qOpen) : ''}${hl(x)}${i === a.length - 1 ? esc(L.qClose) : ''}</span>`).join(' ');

  const jsonld = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: site.name,
    url: abs(LANG, page),
    image: `${site.url}/assets/og.png`,
    description: site.description,
    email: site.email,
    address: { '@type': 'PostalAddress', addressLocality: 'Prešov', addressCountry: 'SK' },
    areaServed: ['SK', 'CZ'],
    priceRange: `${L.offerTitle.split(' ').pop()} ${site.priceFrom}`,
    founder: { '@type': 'Person', name: site.owner, jobTitle: LANG === 'sk' ? 'Brand dizajnér a stratég' : 'Brand designer and strategist' },
    sameAs: [site.instagram, site.facebook],
  };

  return `${head({ title: L.title, description: site.description, root, page, cls: 'home', jsonld })}
${header(root, base, true, page)}
<main id="main">
<section class="open dark" id="top" data-open data-tone>
<div class="stage">
<div class="hero">
<h1 class="h1">${h1}</h1>
<div class="hero-bottom">
<div class="hero-foot">
<p class="hero-p">${t(L.heroP)}</p>
<div class="hero-cta">
<a class="btn" href="#contact">${t(L.cta1)}</a>
<a class="btn ghost" href="#work">${t(L.cta2)}</a>
</div>
</div>
<div class="clients"><span class="lbl">${t(L.clients)}</span><ul>${clients}</ul></div>
</div>
</div>
<div class="win" data-win>
<div class="win-fit">
<video muted loop playsinline preload="none" controls poster="${root}assets/media/reel-poster.jpg" src="${root}assets/media/reel-${REEL_DEFAULT}.mp4" data-reel="${root}assets/media/reel-" data-sizes="${REEL.join(',')}" aria-label="${esc(L.reelLabel)}"></video>
<div class="win-bar">
<span class="chip">${t(L.reelLabel)}</span>
<button class="chip" type="button" data-reel-toggle data-pause="${esc(L.reelPause)}" data-play="${esc(L.reelPlay)}" hidden>${t(L.reelPause)}</button>
</div>
</div>
</div>
</div>
</section>

<section id="work" class="work" data-tone>
<div class="wrap sec-head">
<p class="lbl">${t(L.workLabel)}</p>
<h2 class="h2">${hl(L.workTitle)}</h2>
<p class="lead">${t(L.workLead)}</p>
</div>
<div class="wrap">
<ul class="tiles lg">
${lead}
</ul>
</div>
<div class="wrap sub">
<div class="sub-head"><h3 class="h3">${hl(L.idsTitle)}</h3><p class="hint">${t(L.idsHint)}</p></div>
<ul class="ids" data-ids data-rv>
${ids}
</ul>
</div>
<div class="wrap sub">
<div class="sub-head"><h3 class="h3">${hl(L.otherTitle)}</h3><p class="hint">${t(L.otherLead)}</p></div>
<ul class="tiles sm${four ? ' n4' : ''}">
${rest}
</ul>
</div>
</section>

<section id="offer" class="offer dark" data-tone>
<div class="wrap">
<p class="lbl">${t(L.offerLabel)}</p>
<h2 class="price">${t(L.offerTitle)} <span class="num">${t(site.priceFrom)}</span></h2>
<p class="lead">${t(L.offerLead)}</p>
<div class="block">
<h3 class="h3">${hl(L.scopeTitle)}</h3>
<ul class="scope">
${scope}
</ul>
<p class="note">${t(L.scopeNote)}</p>
</div>
<div class="block">
<h3 class="h3">${hl(L.processTitle)}</h3>
<ol class="steps">
${steps}
</ol>
</div>
<div class="block agency" id="agencies">
<p class="lbl">${t(L.agLabel)}</p>
<h3 class="h3">${hl(L.agTitle)}</h3>
<ul class="pillars">
${pillars}
</ul>
<div class="agency-foot"><p>${t(L.agPartners)}</p><a class="btn ghost" href="#contact">${t(L.agCta)}</a></div>
</div>
</div>
</section>

<section id="about" class="about" data-tone>
<div class="wrap about-grid">
<figure class="portrait" data-rv><div class="tile"><img src="${root}assets/media/miro.webp" alt="${esc(L.portraitAlt)}" width="1200" height="1200" loading="lazy" decoding="async"></div></figure>
<div class="about-text">
<p class="lbl">${t(L.aboutLabel)}</p>
<h2 class="h2">${hl(L.aboutTitle)}</h2>
${L.about.map((p, i) => `<p${i === 0 ? ' class="lead"' : ''}>${t(p)}</p>`).join('\n')}
</div>
</div>
</section>

<section class="ref" data-tone>
<div class="wrap ref-grid">
<div class="ref-text">
<p class="lbl">${t(L.refLabel)}</p>
<blockquote class="quote"><p>${quote}</p></blockquote>
${L.quoteGloss ? `<p class="gloss">${t(L.quoteGloss)}</p>` : ''}
<p class="who"><b>${t(L.quoteName)}</b><span>${t(L.quoteRole)}</span></p>
<p class="note">${t(L.refNote)}</p>
</div>
<div class="ref-media" data-rv>
<figure class="story tile" data-story>
<video playsinline preload="none" poster="${root}assets/media/maros.jpg" src="${root}assets/media/maros.mp4" aria-label="${esc(L.refVideo)}"></video>
<button class="chip play" type="button" data-play="${esc(L.refPlay)}" data-stop="${esc(L.refStop)}">${t(L.refPlay)}</button>
</figure>
<figure class="book tile"><img src="${root}assets/media/hra-o-kresla.webp" alt="${esc(L.bookAlt)}" width="1200" height="1500" loading="lazy" decoding="async"></figure>
</div>
</div>
</section>
</main>
${contactAndFooter()}`;
}

function projectPage(p, next) {
  const root = LANGS[LANG] ? '../../' : '../';
  const base = '../';
  const page = `work/${p.slug}.html`;
  const secs = sections(p.body);
  const meta = [
    [L.csClient, p.client], [L.csAgency, p.agency], [L.csYear, p.year], [L.csScope, (p.scope || []).join(', ')],
  ].filter(([, v]) => v);
  const img = `${root}work/${p.slug}/`;
  const film = p.hero && p.hero.video
    ? `<div class="cs-film"><video autoplay muted loop playsinline preload="auto" poster="${img}${esc(p.hero.poster || '')}" src="${img}${esc(p.hero.video)}" aria-label="${esc(p.hero.alt || p.title)}"></video></div>` : '';
  const band = p.brand ? ` band" style="--b-bg:${esc(p.brand.bg)};--b-fg:${esc(p.brand.fg || '#000')}` : '';
  const results = (p.results || []).length
    ? `<section class="wrap cs-results"><h2 class="lbl">${t(L.csResults)}</h2><div class="results">${p.results.map((r) => `<div class="res"><span class="v">${t(r.value)}</span><span class="k">${t(r.label)}</span></div>`).join('')}</div></section>` : '';
  const quote = p.quote && p.quote.text
    ? `<section class="wrap cs-quote"><p class="lbl">${t(L.csQuote)}</p><blockquote class="quote"><p>${esc(L.qOpen)}${hl(p.quote.text)}${esc(L.qClose)}</p></blockquote><p class="who"><b>${t(p.quote.name)}</b>${p.quote.role ? `<span>${t(p.quote.role)}</span>` : ''}</p></section>` : '';
  const cover = p.cover && p.cover.src ? media({ ...p.cover, src: `${img}${p.cover.src}`, set: srcset(p.slug, p.cover.src, img, sizesOnCover(p.slug, p.cover, p.cover.src, 'whole')), ratio: p.cover.ratio || '16-9' }, '16-9', loopOf(p.slug, p.cover, img, SIZES_COVER, true)) : '';
  const gallery = (p.gallery || []).map((g) => {
    const span = g.span || 12;
    // A loop (stories that cut one into another) stands alone in the middle of its row: `span` is its width, `start` has no
    // say. The numbers go to main.css: --sp the span, --ar the shape, --n how many pictures stand side by side where nothing
    // moves, --m the same on a phone (up to three stand one under another at full size, more of them in pairs).
    const sizes = g.loop && g.loop.length ? sizesOfLoop(span, g.loop.length + 1) : sizesOfSpan(span);
    const frames = g.video || g.anim ? null : loopOf(p.slug, g, img, sizes, false);
    if (frames && !/^\d+-\d+$/.test(g.ratio || '')) throw new Error(`${p.slug}: the gallery loop ${g.src} needs a ratio, such as 9-16`);
    const [rw, rh] = frames ? g.ratio.split('-').map(Number) : [];
    const pos = frames ? ` style="--sp:${span};--ar:${Math.round((rw / rh) * 1e4) / 1e4};--n:${frames.count};--m:${frames.count <= 3 ? 1 : 2}"`
      : g.start ? ` style="grid-column:${g.start} / span ${span}"` : '';
    const im = g.video ? { ...g, video: `${img}${g.video}`, poster: g.poster ? `${img}${g.poster}` : '' } : { ...g, src: `${img}${g.src}`, set: srcset(p.slug, g.src, img, sizes), anim: g.anim ? `${img}${g.anim === true ? g.src : g.anim}` : '', frames };
    const cap = g.caption || (p.captions ? g.alt : '');
    return `<figure class="s${span}${frames ? ' lp' : g.start ? ' at' : ''}"${pos} data-rv><div class="tile">${natural(im)}</div>${cap ? `<figcaption${g.caption ? '' : ' aria-hidden="true"'}>${t(cap)}</figcaption>` : ''}</figure>`;
  }).join('\n');
  const desc = p.summary || site.description;

  return `${head({ title: `${p.title} | MASAKRA`, description: desc, root, page, cls: 'case' })}
${header(root, base, false, page)}
<main id="main">
${film}
<section class="cs-hero${band}" id="top" data-tone><div class="wrap">
<a class="back" href="${base}index.html#work"><span aria-hidden="true">←</span> ${t(L.csBack)}</a>
<p class="lbl">${t(p.category || '')}</p>
<h1 class="cs-title">${t(p.title)}</h1>
${p.summary ? `<p class="cs-summary">${t(p.summary)}</p>` : ''}
<dl class="cs-meta">
${meta.map(([k, v]) => `<div><dt class="lbl">${t(k)}</dt><dd>${t(v)}</dd></div>`).join('\n')}
</dl>
</div></section>
${film || !cover ? '' : `<div class="cs-cover" data-rv><div class="tile">${cover}</div></div>`}
<section class="wrap cs-body">
${secs.map((s) => `<div class="cs-sec"><h2 class="lbl">${t(s.title)}</h2><div class="content">${s.html}</div></div>`).join('\n')}
</section>
${gallery ? `<section class="gallery">\n${gallery}\n</section>` : ''}
${results}
${quote}
<a class="next" href="${next.slug}.html" data-tone><span class="wrap"><span class="lbl">${t(L.csNext)}</span><span class="next-t">${withArrow(next.title)}</span></span></a>
</main>
${contactAndFooter()}`;
}

function notFound() {
  // 404 lives at the site root and is shown at any URL depth, so every path goes through <base>.
  // On the real domain the base is "/", on a project site (user.github.io/repo/) it is "/repo/".
  setLang(MAIN);
  return `<!doctype html>
<html lang="${L.htmlLang}" class="js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>404 | MASAKRA</title>
<meta name="robots" content="noindex">
<script>document.write('<base href="'+(/\\.github\\.io$/.test(location.hostname)?'/'+location.pathname.split('/')[1]+'/':'/')+'">')</script>
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/css/main.css?v=${VER}">
</head>
<body class="nf dark">
<main class="wrap">
<a class="logo" href="index.html" aria-label="${esc(L.home)}">${logo}</a>
<p class="lbl">404</p>
<h1 class="h2 xl">${hl(TEXTS.sk.nfTitle)}</h1>
<p class="lead" lang="en">${t(TEXTS.en.nfTitle)}</p>
<p><a class="btn" href="index.html">${t(TEXTS.sk.nfBack)}</a> <a class="btn ghost" href="en/index.html" lang="en">${t(TEXTS.en.nfBack)}</a></p>
</main>
</body></html>`;
}

// A page that sends an old address to a new one. `from` and `to` are paths from the site root.
function redirect(from, to) {
  const up = '../'.repeat(from.split('/').length - 1);
  const [file, hash] = to.split('#');
  const rel = `${up}${file}${hash ? `#${hash}` : ''}` || './';
  return `<!doctype html><html lang="${MAIN}"><head><meta charset="utf-8"><title>MASAKRA</title><meta name="robots" content="noindex"><link rel="canonical" href="${esc(siteBase.url)}/${esc(file.replace(/index\.html$/, ''))}"><meta http-equiv="refresh" content="0; url=${esc(rel)}"></head><body><a href="${esc(rel)}">MASAKRA</a></body></html>`;
}

// ---------- build ----------
rmrf(OUT);
const projects = loadProjects();
copyDir(path.join(SRC, 'assets'), path.join(OUT, 'assets'));
projects.forEach((p) => {
  copyDir(path.join(SRC, 'projects', p.slug), path.join(OUT, 'work', p.slug), (f) => /\.(webp|jpe?g|png|gif|avif|svg|mp4)$/i.test(f));
});
// Client preview (MMG Barbers app): copied as is to /mmg/. Not linked from the site and not in the sitemap.
if (fs.existsSync(path.join(SRC, 'mmg'))) copyDir(path.join(SRC, 'mmg'), path.join(OUT, 'mmg'));
const missing = [];
for (const [lang, prefix] of Object.entries(LANGS)) {
  setLang(lang);
  const list = projects.map(loc);
  write(`${prefix}index.html`, homePage(list));
  list.forEach((p, i) => write(`${prefix}work/${p.slug}.html`, projectPage(p, list[(i + 1) % list.length])));
  if (lang !== 'en') projects.filter((p) => !p.i18n[lang]).forEach((p) => missing.push(`${lang}: ${p.slug}`));
}
write('404.html', notFound());

// Old addresses → new pages, so existing links keep working. Never overwrite a real page.
// 1) Slovak used to live under /sk/; it is the root now.
const moved = { 'sk/index.html': 'index.html' };
projects.forEach((p) => { moved[`sk/work/${p.slug}.html`] = `work/${p.slug}.html`; });
for (const [from, to] of Object.entries(moved)) write(from, redirect(from, to));
// 1b) Pages taken off the site (`hidden: true`): the address goes to the project named in `moved`, otherwise to the list
// of work on the home page, so a link someone saved does not end on the 404 page.
for (const [slug, to] of Object.entries(HIDDEN)) {
  if (to && !projects.some((p) => p.slug === to)) throw new Error(`${slug}: moved to "${to}", which is not a page on the site`);
  for (const pre of [...Object.values(LANGS), 'sk/']) {
    const home = pre === 'sk/' ? '' : pre;
    write(`${pre}work/${slug}.html`, redirect(`${pre}work/${slug}.html`, to ? `${home}work/${to}.html` : `${home}index.html#work`));
  }
}
// 2) Old WordPress URLs (src/redirects.json): "old/path" → "new page" ('' = home).
const legacy = JSON.parse(fs.readFileSync(path.join(SRC, 'redirects.json'), 'utf8'));
for (const [from, to] of Object.entries(legacy)) {
  const file = `${from}/index.html`;
  if (fs.existsSync(path.join(OUT, file))) continue;
  const known = !to || to.startsWith('#') || fs.existsSync(path.join(OUT, to.split('#')[0]));
  write(file, redirect(file, !known ? 'index.html' : to.startsWith('#') ? `index.html${to}` : to || 'index.html'));
}

const urls = Object.values(LANGS).flatMap((pre) => ['', ...projects.map((p) => `work/${p.slug}.html`)].map((u) => pre + u));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${siteBase.url}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${siteBase.url}/sitemap.xml\n`);
write('.nojekyll', '');
if (fs.existsSync(path.join(SRC, 'CNAME'))) fs.copyFileSync(path.join(SRC, 'CNAME'), path.join(OUT, 'CNAME'));

console.log(`Built ${projects.length} projects × ${Object.keys(LANGS).length} languages${PROD ? ' (production: drafts and hidden pages left out)' : ' (preview: drafts and hidden pages included)'} → dist/`);
if (Object.keys(HIDDEN).length) console.log(`Hidden (the address sends the visitor on): ${Object.entries(HIDDEN).map(([slug, to]) => `${slug} → ${to || 'home'}`).join(', ')}`);
if (missing.length) console.log(`No translation yet (English text shown): ${missing.join(', ')}`);
