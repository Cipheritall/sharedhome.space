// Builds the public site into dist/. No packages to install: node build.js
// Add an article by adding a Markdown file to posts/. Its file name becomes its address.
import fs from 'node:fs';
import path from 'node:path';
import { marked } from './vendor/marked.esm.js';
import { SITE, APP, NAME } from './config.js';
import { CARDS, FAQ } from './home.js';

const here = import.meta.dirname, out = path.resolve(here, process.env.OUT || 'dist');
const PREVIEW = !!process.env.PREVIEW; // relative links, so the pages open from any folder
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const nice = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const slug = s => s.toLowerCase().replace(/<[^>]+>|&[^;]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ld = o => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...o }).replace(/</g, '\\u003c')}</script>`;
const pic = (n, alt, sizes, more = 'loading="lazy"') => `<img src="/img/${n}-800.webp" srcset="/img/${n}-800.webp 800w, /img/${n}.webp 1600w" sizes="${sizes}" width="1600" height="1000" alt="${esc(alt)}" ${more}>`;

// ---- articles ----
const posts = fs.readdirSync(path.join(here, 'posts')).filter(f => f.endsWith('.md')).map(f => {
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(fs.readFileSync(path.join(here, 'posts', f), 'utf8').replace(/\r/g, ''));
  if (!m) throw new Error(`${f}: the block between --- lines is missing`);
  const p = Object.fromEntries(m[1].split('\n').filter(l => l.includes(':')).map(l => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim().replace(/^"(.*)"$/, '$1')]));
  for (const k of ['title', 'description', 'date', 'image', 'alt']) if (!p[k]) throw new Error(`${f}: “${k}” is missing`);
  p.slug = f.slice(0, -3); p.url = `/blog/${p.slug}/`; p.minutes = Math.max(1, Math.round(m[2].split(/\s+/).length / 220)); p.heads = [];
  p.html = marked.parse(m[2]).replace(/<h2>(.*?)<\/h2>/g, (_, t) => { const id = slug(t); p.heads.push([id, t]); return `<h2 id="${id}">${t}</h2>`; })
    .replace(/<table>/g, '<div class="scroll"><table>').replace(/<\/table>/g, '</table></div>')
    .replace('<p>{{split}}</p>', () => fs.readFileSync(path.join(here, 'split.html'), 'utf8'));
  return p;
}).sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
const bySlug = Object.fromEntries(posts.map(p => [p.slug, p]));

// ---- page frame ----
function page({ url, title, description, image = 'house', type = 'website', body, head = '', cls = '', index = true, tools = '', scripts = '<script src="/site.js" defer></script>' }) {
  const full = SITE + url;
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${PREVIEW ? `<meta name="claude:search" content="${esc(description)}">\n` : ''}<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#2b2e3e">
${index ? `<link rel="canonical" href="${full}">` : '<meta name="robots" content="noindex">'}
<meta property="og:type" content="${type}"><meta property="og:site_name" content="${NAME}"><meta property="og:url" content="${full}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${SITE}/img/${image}-og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="alternate" type="application/rss+xml" title="${NAME} blog" href="/feed.xml">
<link rel="preload" href="/fonts/YoungSerif-Regular.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="/site.css">
${head}</head><body class="${cls}">
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="w"><a class="logo" href="/">${NAME}</a><nav aria-label="Main"><a href="/#chores">Try it</a><a href="/blog/">Blog</a>${tools}<a class="btn" href="${APP}">Open the app</a></nav></div></header>
<main id="main">${body}</main>
<footer><div class="w"><div><a class="logo" href="/">${NAME}</a><p>The home app for two.</p></div><nav aria-label="Articles">${posts.map(p => `<a href="${p.url}">${esc(p.title)}</a>`).join('')}</nav><nav aria-label="Site"><a href="${APP}">Open the app</a><a href="/blog/">Blog</a><a href="/feed.xml">RSS feed</a></nav></div></footer>
${scripts}</body></html>`;
}
const cta = `<section class="end"><div class="w"><h2>The lamps are on.</h2><p>Open the house together and see what’s waiting this week.</p><a class="btn big" href="${APP}">Open the app</a></div></section>`;
const teaser = (p, h = 'h3') => `<article class="teaser"><a href="${p.url}">${pic(p.image, '', '(max-width:700px) 100vw, 380px')}<${h}>${esc(p.title)}</${h}></a><p>${esc(p.description)}</p></article>`;

// ---- home ----
// The small house is the one at the top of the app's Today screen. Keep the copy fresh when the app's repository, our-week, is next to this one,
// with two changes: it may grow larger than on a phone, and it moves more smoothly.
const SWAP = { 'stage3d.js': [], 'home3d.js': [['const px = Math.min(W / 11.4, 37)', 'const px = Math.min(W / 11.4, H / 6.7)'], ['mid = H - 108', 'mid = H - px * 2.75'], ['now - last < 28', 'now - last < 14']] };
for (const [f, swaps] of Object.entries(SWAP)) {
  const from = path.join(here, '../our-week/src', f); if (!fs.existsSync(from)) continue;
  let code = fs.readFileSync(from, 'utf8');
  for (const [a, b] of swaps) { if (!code.includes(a)) throw new Error(`${f} has changed: “${a}” is no longer there. Update SWAP in build.js.`); code = code.replace(a, b); }
  fs.writeFileSync(path.join(here, 'static/house', f), code);
}
const row = p => `<a class="row" href="${p.url}"><div><h3>${esc(p.title)}</h3><p>${p.minutes} minute read</p></div>${pic(p.image, '', '140px')}</a>`;
const lead = bySlug['split-chores-fairly'];
const home = page({
  url: '/', cls: 'home', title: `${NAME}: the home app for couples`,
  description: 'Chores, dinners, shopping, savings and a weekly check-in for two people who share a home. In your browser or on your home screen, in English and French.',
  head: `<link rel="stylesheet" href="/home.css">\n<link rel="preload" as="image" href="/img/house-night.webp">\n`
    + ld({ '@type': 'WebSite', name: NAME, url: SITE + '/' }) + ld({ '@type': 'Organization', name: NAME, url: SITE + '/', logo: SITE + '/apple-touch-icon.png' }) + '\n',
  tools: '<button id="lights" type="button" aria-label="Daylight" aria-pressed="false" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400"/></g><path class="moon" d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10Z"/></svg></button>',
  scripts: '<script type="module" src="/home.js"></script>',
  body: `<div class="front"><section class="hero"><div class="w"><h1>One home, run by the two of you</h1><p>Chores, dinners, savings and the talks that matter, in one app you both open.</p><a class="btn big" href="${APP}">Open the app</a></div>
<div class="model"><img id="poster" src="/img/house-night.webp" data-day="/img/house-day.webp" width="1600" height="720" alt="A small model of a modern house at night, with lit windows, a pool and two people outside" fetchpriority="high"><canvas id="gl" aria-hidden="true"></canvas><div id="tags"></div></div></section>
<section class="try" aria-label="Try it"><div class="strip" id="strip" tabindex="0">${CARDS.map(c => `<section class="card" id="${c.id}" data-on="${c.on}"><h2>${c.title}</h2><form aria-label="Try it">${c.demo}</form><p class="butler" aria-live="polite">${c.say}</p></section>`).join('\n')}</div><div class="turn" hidden><button type="button" data-turn="-1" aria-label="Previous cards"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button><button type="button" data-turn="1" aria-label="More cards"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button></div></section></div>
<section class="phones"><div class="w"><h2>The same house, on both your phones</h2><p>What one of you changes, the other sees. Decide dinner once, talk for ten minutes a week, and read your lists even without a signal.</p></div><div class="trio">${[['checkin', 'The weekly check-in screen, with the decisions still open'], ['today', 'The Today screen in the evening, with the house and the next few days'], ['tracking', 'The tracking screen, with savings against plan']].map(([n, a]) => `<img src="/img/phone-${n}.webp" width="640" height="1385" alt="${a}" loading="lazy">`).join('')}</div></section>
<section class="reads w"><h2>From the blog</h2><div class="split"><a class="first" href="${lead.url}">${pic(lead.image, '', '(max-width:900px) 100vw, 640px')}<h3>${esc(lead.title)}</h3><p>${esc(lead.description)}</p></a><div>${['mental-load', 'split-expenses-different-incomes', 'weekly-check-in', 'chore-list-for-couples'].map(s => row(bySlug[s])).join('')}<a class="all" href="/blog/">All articles</a></div></div></section>
<section class="faq w"><h2>Questions</h2><div>${FAQ.map(([q, a]) => `<details name="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
<section class="last"><div class="w"><h2>The lights are on</h2><p>Open the house together and see what’s waiting this week.</p><a class="btn big" href="${APP}">Open the app</a></div><img src="/img/house-night.webp" width="1600" height="720" alt="" loading="lazy"></section>`,
});

// ---- blog ----
const blog = page({
  url: '/blog/', title: `Blog: sharing a home as a couple | ${NAME}`, description: 'Practical guides for couples on splitting chores, sharing costs, the mental load, weekly check-ins and saving together.', image: 'fireside',
  body: `<div class="w blog"><h1>Sharing a home, in practice</h1><p class="intro">Guides for couples on chores, money and the thinking behind both.</p><div class="list">${posts.map(p => teaser(p, 'h2')).join('')}</div></div>${cta}`,
});
const article = p => page({
  url: p.url, title: `${p.title} | ${NAME}`, description: p.description, image: p.image, type: 'article',
  head: `<meta property="article:published_time" content="${p.date}">\n` + ld({ '@type': 'BlogPosting', headline: p.title, description: p.description, image: `${SITE}/img/${p.image}-og.jpg`, datePublished: p.date, dateModified: p.updated || p.date, mainEntityOfPage: SITE + p.url, author: { '@type': 'Organization', name: NAME, url: SITE + '/' }, publisher: { '@type': 'Organization', name: NAME, url: SITE + '/' } })
    + ld({ '@type': 'BreadcrumbList', itemListElement: [[NAME, '/'], ['Blog', '/blog/'], [p.title, p.url]].map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + u })) }) + '\n',
  body: `<article class="post"><header><nav class="crumb" aria-label="Breadcrumb"><a href="/">${NAME}</a> / <a href="/blog/">Blog</a></nav><h1>${esc(p.title)}</h1><p class="intro">${esc(p.description)}</p><p class="meta"><time datetime="${p.updated || p.date}">${p.updated ? 'Updated ' : ''}${nice(p.updated || p.date)}</time>, ${p.minutes} minute read</p></header>
${pic(p.image, p.alt, '(max-width:1100px) 100vw, 1080px', 'class="cover" fetchpriority="high"')}
<div class="cols"><nav class="toc" aria-label="In this article"><b>In this article</b>${p.heads.map(([i, t]) => `<a href="#${i}">${t}</a>`).join('')}</nav><div class="text">${p.html}<p><a class="btn" href="${APP}">Open the app</a></p></div></div></article>
<section class="w next"><h2>Read next</h2><div class="list two">${(p.related || '').split(',').map(s => s.trim()).filter(Boolean).map(s => { if (!bySlug[s]) throw new Error(`${p.slug}: no article called ${s}`); return teaser(bySlug[s]); }).join('')}</div></section>`,
});

// ---- write everything ----
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(here, 'static'), out, { recursive: true });
function save(file, text) {
  if (PREVIEW && file.endsWith('.html')) {
    const up = '../'.repeat(file.split('/').length - 1), fix = u => up + u.replace(/(^|\/)(#.*)?$/, (_, a, b) => `${a}index.html${b || ''}`);
    text = text.replace(/(href|src|data-day)="\/([^"]*)"/g, (_, a, u) => `${a}="${fix(u)}"`).replace(/((?:image)?srcset)="([^"]*)"/g, (_, a, v) => `${a}="${v.replace(/(^|, )\//g, `$1${up}`)}"`);
  }
  fs.mkdirSync(path.dirname(path.join(out, file)), { recursive: true });
  fs.writeFileSync(path.join(out, file), text);
}
save('index.html', home);
save('blog/index.html', blog);
for (const p of posts) save(`blog/${p.slug}/index.html`, article(p));
save('404.html', page({ url: '/404.html', index: false, title: `Page not found | ${NAME}`, description: 'This page does not exist.', body: `<div class="w blog"><h1>There’s no room here</h1><p class="intro">The address may have changed. Try the <a href="/">house</a> or the <a href="/blog/">blog</a>.</p></div>` }));
const latest = posts.map(p => p.updated || p.date).sort().at(-1);
save('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[['/', latest], ['/blog/', latest], ...posts.map(p => [p.url, p.updated || p.date])].map(([u, d]) => `<url><loc>${SITE}${u}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>\n`);
save('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
save('feed.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${NAME} blog</title><link>${SITE}/blog/</link><description>Practical guides for couples who share a home.</description><language>en</language><atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>\n${posts.map(p => `<item><title>${esc(p.title)}</title><link>${SITE}${p.url}</link><guid>${SITE}${p.url}</guid><pubDate>${new Date(p.date + 'T08:00:00Z').toUTCString()}</pubDate><description>${esc(p.description)}</description></item>`).join('\n')}\n</channel></rss>\n`);
console.log(`Built ${posts.length} articles into ${out}`);
