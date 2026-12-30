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

// The logo, in the text colour of whatever it sits on. The same drawing is in brand/.
const LOGO = `<svg viewBox="0 0 511.21 80" aria-hidden="true"><path fill="#9a7355" d="M22 7h48v25h-48z"/><path fill="currentColor" d="M16 0h62v7h-62zM0 32h100v7h-100zM0 73h100v7h-100z"/><path fill="#f2b84b" d="M46 12h18v15h-18zM7 43h15.6v26h-15.6zM24.6 43h15.6v26h-15.6zM42.2 43h15.6v26h-15.6zM59.8 43h15.6v26h-15.6zM77.4 43h15.6v26h-15.6z"/><path fill="currentColor" d="M143.05 62.62Q137.97 62.62 134.37 60.76Q130.77 58.9 127.98 55.37L131.95 51.4Q134 54.25 136.66 55.71Q139.33 57.16 143.24 57.16Q147.08 57.16 149.4 55.49Q151.73 53.82 151.73 50.9Q151.73 48.48 150.61 47Q149.5 45.51 147.61 44.55Q145.72 43.59 143.48 42.81Q141.25 42.04 139.02 41.14Q136.79 40.24 134.93 38.91Q133.07 37.57 131.92 35.4Q130.77 33.23 130.77 29.95Q130.77 26.29 132.54 23.71Q134.31 21.14 137.38 19.75Q140.45 18.35 144.29 18.35Q148.51 18.35 151.85 20Q155.2 21.64 157.31 24.3L153.34 28.27Q151.42 26.04 149.22 24.92Q147.02 23.81 144.17 23.81Q140.69 23.81 138.65 25.33Q136.6 26.85 136.6 29.57Q136.6 31.74 137.75 33.08Q138.9 34.41 140.76 35.34Q142.62 36.27 144.88 37.05Q147.14 37.82 149.37 38.75Q151.61 39.68 153.47 41.11Q155.33 42.53 156.47 44.8Q157.62 47.06 157.62 50.47Q157.62 56.17 153.68 59.4Q149.75 62.62 143.05 62.62ZM186.08 62V44.83Q186.08 41.48 183.97 39.31Q181.86 37.14 178.51 37.14Q176.28 37.14 174.55 38.13Q172.81 39.12 171.82 40.86Q170.83 42.59 170.83 44.83L168.53 43.52Q168.53 40.18 170.02 37.57Q171.51 34.97 174.17 33.45Q176.84 31.93 180.19 31.93Q183.54 31.93 186.11 33.42Q188.68 34.91 190.17 37.57Q191.66 40.24 191.66 43.71V62ZM165.25 62V17.73H170.83V62ZM212.49 62.62Q208.46 62.62 205.17 60.61Q201.89 58.59 200 55.12Q198.11 51.65 198.11 47.31Q198.11 42.97 200 39.49Q201.89 36.02 205.14 33.98Q208.4 31.93 212.49 31.93Q215.84 31.93 218.47 33.33Q221.11 34.72 222.72 37.17Q224.33 39.62 224.52 42.84V51.71Q224.33 54.87 222.75 57.35Q221.17 59.83 218.53 61.22Q215.9 62.62 212.49 62.62ZM213.42 57.35Q217.57 57.35 220.12 54.53Q222.66 51.71 222.66 47.31Q222.66 44.27 221.51 42.01Q220.36 39.74 218.26 38.47Q216.15 37.2 213.36 37.2Q210.57 37.2 208.43 38.5Q206.29 39.8 205.08 42.07Q203.87 44.33 203.87 47.24Q203.87 50.22 205.08 52.48Q206.29 54.75 208.46 56.05Q210.63 57.35 213.42 57.35ZM222.29 62V54.06L223.34 46.87L222.29 39.74V32.55H227.93V62ZM236.79 62V32.55H242.37V62ZM242.37 45.2 240.27 44.27Q240.27 38.63 242.87 35.28Q245.47 31.93 250.37 31.93Q252.6 31.93 254.4 32.7Q256.2 33.48 257.75 35.28L254.09 39.06Q253.16 38.07 252.05 37.63Q250.93 37.2 249.44 37.2Q246.34 37.2 244.36 39.18Q242.37 41.17 242.37 45.2ZM277.16 62.62Q272.75 62.62 269.22 60.61Q265.69 58.59 263.64 55.12Q261.59 51.65 261.59 47.24Q261.59 42.9 263.61 39.43Q265.62 35.96 269.06 33.95Q272.51 31.93 276.78 31.93Q280.88 31.93 284.01 33.79Q287.14 35.65 288.9 38.94Q290.67 42.22 290.67 46.38Q290.67 47 290.61 47.71Q290.55 48.42 290.36 49.35H265.5V44.7H287.39L285.34 46.5Q285.34 43.52 284.29 41.45Q283.23 39.37 281.31 38.22Q279.39 37.08 276.66 37.08Q273.81 37.08 271.64 38.32Q269.47 39.56 268.29 41.79Q267.11 44.02 267.11 47.06Q267.11 50.16 268.35 52.48Q269.59 54.81 271.89 56.08Q274.18 57.35 277.16 57.35Q279.64 57.35 281.71 56.48Q283.79 55.61 285.28 53.88L288.87 57.54Q286.77 60.02 283.7 61.32Q280.63 62.62 277.16 62.62ZM309.95 62.62Q305.86 62.62 302.64 60.61Q299.41 58.59 297.52 55.12Q295.63 51.65 295.63 47.31Q295.63 42.97 297.52 39.49Q299.41 36.02 302.64 33.98Q305.86 31.93 309.95 31.93Q313.24 31.93 315.91 33.33Q318.57 34.72 320.21 37.17Q321.86 39.62 322.04 42.84V51.71Q321.86 54.87 320.25 57.35Q318.63 59.83 315.97 61.22Q313.3 62.62 309.95 62.62ZM310.88 57.35Q313.67 57.35 315.75 56.05Q317.83 54.75 319.01 52.48Q320.18 50.22 320.18 47.31Q320.18 44.27 318.97 42.04Q317.77 39.8 315.69 38.5Q313.61 37.2 310.82 37.2Q308.03 37.2 305.92 38.5Q303.82 39.8 302.61 42.07Q301.4 44.33 301.4 47.24Q301.4 50.22 302.61 52.48Q303.82 54.75 305.95 56.05Q308.09 57.35 310.88 57.35ZM325.45 62H319.81V54.06L320.87 46.87L319.81 39.74V17.73H325.45ZM348.95 62V18.97H354.78V62ZM376.73 62V18.97H382.56V62ZM352.92 42.41V37.08H378.15V42.41ZM405.93 62.62Q401.59 62.62 398.12 60.57Q394.65 58.53 392.6 55.02Q390.55 51.52 390.55 47.18Q390.55 42.9 392.6 39.46Q394.65 36.02 398.12 33.98Q401.59 31.93 405.93 31.93Q410.21 31.93 413.71 33.95Q417.21 35.96 419.26 39.43Q421.31 42.9 421.31 47.18Q421.31 51.52 419.26 55.02Q417.21 58.53 413.71 60.57Q410.21 62.62 405.93 62.62ZM405.93 57.23Q408.72 57.23 410.89 55.92Q413.06 54.62 414.3 52.36Q415.54 50.1 415.54 47.18Q415.54 44.33 414.27 42.1Q413 39.87 410.86 38.59Q408.72 37.32 405.93 37.32Q403.14 37.32 400.97 38.59Q398.8 39.87 397.56 42.1Q396.32 44.33 396.32 47.18Q396.32 50.1 397.56 52.36Q398.8 54.62 400.97 55.92Q403.14 57.23 405.93 57.23ZM428.31 62V32.55H433.89V62ZM448.21 62V44.21Q448.21 40.92 446.2 39.03Q444.18 37.14 441.15 37.14Q439.1 37.14 437.49 38.01Q435.88 38.87 434.88 40.42Q433.89 41.97 433.89 44.14L431.6 43.03Q431.6 39.68 433.05 37.2Q434.51 34.72 437.05 33.33Q439.6 31.93 442.76 31.93Q445.86 31.93 448.37 33.29Q450.88 34.66 452.34 37.14Q453.79 39.62 453.79 43.03V62ZM468.12 62V44.21Q468.12 40.92 466.1 39.03Q464.09 37.14 461.11 37.14Q459.06 37.14 457.42 38.01Q455.78 38.87 454.79 40.42Q453.79 41.97 453.79 44.14L450.63 43.03Q450.82 39.62 452.46 37.17Q454.1 34.72 456.71 33.33Q459.31 31.93 462.41 31.93Q465.64 31.93 468.18 33.29Q470.72 34.66 472.24 37.14Q473.76 39.62 473.76 43.09V62ZM495.71 62.62Q491.3 62.62 487.77 60.61Q484.24 58.59 482.19 55.12Q480.14 51.65 480.14 47.24Q480.14 42.9 482.16 39.43Q484.17 35.96 487.62 33.95Q491.06 31.93 495.33 31.93Q499.43 31.93 502.56 33.79Q505.69 35.65 507.45 38.94Q509.22 42.22 509.22 46.38Q509.22 47 509.16 47.71Q509.1 48.42 508.91 49.35H484.05V44.7H505.94L503.89 46.5Q503.89 43.52 502.84 41.45Q501.78 39.37 499.86 38.22Q497.94 37.08 495.21 37.08Q492.36 37.08 490.19 38.32Q488.02 39.56 486.84 41.79Q485.66 44.02 485.66 47.06Q485.66 50.16 486.9 52.48Q488.14 54.81 490.44 56.08Q492.73 57.35 495.71 57.35Q498.19 57.35 500.26 56.48Q502.34 55.61 503.83 53.88L507.42 57.54Q505.32 60.02 502.25 61.32Q499.18 62.62 495.71 62.62Z"/></svg>`;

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
<header class="top"><div class="w"><a class="logo" href="/" aria-label="${NAME}">${LOGO}</a><nav aria-label="Main"><a href="/#chores">Try it</a><a href="/blog/">Blog</a>${tools}<a class="btn" href="${APP}">Open the app</a></nav></div></header>
<main id="main">${body}</main>
<footer><div class="w"><div><a class="logo" href="/" aria-label="${NAME}">${LOGO}</a><p>The home app for two.</p></div><nav aria-label="Articles">${posts.map(p => `<a href="${p.url}">${esc(p.title)}</a>`).join('')}</nav><nav aria-label="Site"><a href="${APP}">Open the app</a><a href="/blog/">Blog</a><a href="/feed.xml">RSS feed</a></nav></div></footer>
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
    + ld({ '@type': 'WebSite', name: NAME, url: SITE + '/' }) + ld({ '@type': 'Organization', name: NAME, url: SITE + '/', logo: SITE + '/logo-512.png' }) + '\n',
  tools: '<button id="lights" type="button" aria-label="Daylight" aria-pressed="false" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400"/></g><path class="moon" d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10Z"/></svg></button>',
  scripts: '<script type="module" src="/home.js"></script>',
  body: `<div class="front"><section class="hero"><div class="w"><h1>One home, run by the two of you</h1><p>Chores, dinners, savings and the talks that matter, in one app you both open.</p><a class="btn big" href="${APP}">Open the app</a></div>
<div class="model"><img id="poster" src="/img/house-night.webp" data-day="/img/house-day.webp" width="1600" height="720" alt="A small model of a modern house at night, with lit windows, a pool and two people outside" fetchpriority="high"><canvas id="gl" aria-hidden="true"></canvas><div id="tags"></div></div></section>
<section class="try" aria-label="Try it"><div class="strip" id="strip" tabindex="0">${CARDS.map(c => `<section class="card" id="${c.id}" data-on="${c.on}"><h2>${c.title}</h2><form aria-label="Try it">${c.demo}</form><p class="butler" aria-live="polite">${c.say}</p></section>`).join('\n')}</div><div class="turn" hidden><button type="button" data-turn="-1" aria-label="Previous cards"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button><button type="button" data-turn="1" aria-label="More cards"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button></div></section></div>
<section class="phones"><div class="w"><h2>The same house, on both your phones</h2><p>What one of you changes, the other sees. Decide dinner once, talk for ten minutes a week, and read your lists even without a signal.</p></div><div class="trio">${[['checkin', 'The weekly check-in screen, with the decisions still open'], ['today', 'The Today screen in the evening, with the house and the next few days'], ['tracking', 'The tracking screen, with savings against plan']].map(([n, a]) => `<img src="/img/phone-${n}.webp" width="640" height="1385" alt="${a}" loading="lazy">`).join('')}</div></section>
<section class="reads w"><h2>From the blog</h2><div class="split"><a class="first" href="${lead.url}">${pic(lead.image, '', '(max-width:900px) 100vw, 640px')}<h3>${esc(lead.title)}</h3><p>${esc(lead.description)}</p></a><div>${['mental-load', 'split-expenses-different-incomes', 'weekly-check-in', 'chore-list-for-couples'].map(s => row(bySlug[s])).join('')}<a class="all" href="/blog/">All articles</a></div></div></section>
<section class="faq w"><h2>Questions</h2><div>${FAQ.map(([q, a]) => `<details name="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
<section class="last"><div class="w"><h2>The lights are on</h2><p>Open the house together and see what’s waiting this week.</p><a class="btn big" href="${APP}">Open the app</a></div><img src="/img/rooms-night.webp" srcset="/img/rooms-night-1200.webp 1200w, /img/rooms-night.webp 2000w" sizes="(max-width:700px) 170vw, 100vw" width="2000" height="1125" alt="The whole house seen from above at night, with its rooms lit, a terrace and a pool" loading="lazy"></section>`,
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
