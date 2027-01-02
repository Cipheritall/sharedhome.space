# Shared Home, the public site

The home page and blog for <https://www.sharedhome.space>. Every "Open the app" button goes to <https://app.sharedhome.space>. It is separate from the app, which lives in the `our-week` repository: no accounts and no database. Visits are counted with Google Analytics only after a visitor agrees.

## Build

Needs Node 22 and nothing else.

```sh
node build.js      # writes dist/
```

`dist/` is plain files, so any static host can serve it.

## Languages

English is at `/`, French at `/fr/`, Spanish at `/es/`. Pages link to their translations for readers and for search engines. The words are in `lang/en.js`, `lang/fr.js` and `lang/es.js`, which must keep the same keys. In French, write a normal space before `: ; ? !` and inside `« »`: the build makes it non-breaking.

The app itself speaks English and French. When it learns Spanish, update the questions in `lang/en.js`, `lang/fr.js` and `lang/es.js`, the screenshots (`static/img/phone-*.webp`) and `shotLang` in `lang/es.js`.

## Add an article

Add a Markdown file to `posts/en/`. The file name becomes the address: `posts/en/moving-in-together.md` is served at `/blog/moving-in-together/`. Start it with:

```
---
title: Moving in together, a checklist
description: One or two sentences. Shown in search results and on the blog.
date: 2027-01-15
image: entrance-hall
alt: What the picture shows
related: split-chores-fairly, mental-load
---
```

`image` is one of: living-room, fireside, library, study, kitchen, pantry, terrace, entrance-hall. They show Adeline and Nathan, drawn from the app's 3D code. After the characters change in the app, draw them again with `pictures/draw.js`. After a real revision, add `updated: 2027-03-01`.

For a translation, add a file with its own name to `posts/fr/` or `posts/es/`, and a line `key: moving-in-together` that names the English one. In links and in `related`, always use the English names, as in `/blog/mental-load/`: the build finds the right language, and stops if an article is missing there.

## Terms of use

One file per language in `terms/`. After a change, update all three and their `date`, and tell people who use the app. The company name comes from `OPERATOR` in `config.js`.

## Counting visits

`GTM` in `config.js` is the Tag Manager container, which sends visits to Google Analytics. The tag is in the `<head>` of every page, with consent denied and Analytics (`GA`) switched off; `static/site.js` asks, and a yes reloads the page with counting on, on `sharedhome.space` only, with or without `www`. What visitors are told is in `cookies/` and in `cookies` in `lang/`: keep it true when you add a tag to the container.

## Careers

Open roles go in `JOBS` in `config.js`. `CONTACT`, in the same file, is the address people write to.

## Deploy on Vercel

The site is its own Vercel project, separate from the app's.

1. Import this repository. `vercel.json` holds the settings.
2. Under Domains, add `www.sharedhome.space` and `sharedhome.space`, with the second redirecting to the first. Vercel shows the DNS records to add.
3. Keep `app.sharedhome.space` on the app's own project.
4. Add the site in Google Search Console and submit `https://www.sharedhome.space/sitemap.xml`.

## Or on your own server

`docker compose up -d --build` in this folder serves it on `127.0.0.1:3001`. Point your HTTPS proxy for `www.sharedhome.space` there, and redirect `sharedhome.space` to it.

## Files

- `config.js`: addresses, the name, the contact email and open roles
- `lang/`: every word that isn't an article
- `cards.js`: the demos under the 3D house. `static/demo.js` makes them work, `static/home.css` styles them
- The 3D house has its own page (`/house/`, `/fr/maison/`, `/es/casa/`). Keep it off the home page: it blocks a phone for seconds. The home page shows a picture
- `static/house/`: the small 3D house from the app's Today screen, copied from `../our-week/src` when that repository is next to this one. Otherwise the copy here is used. Without WebGL the page shows a picture instead
- `static/img/phone-*.webp`: the app’s screens, in English and French (`-fr`): today, meals, shopping, checkin and tracking. Take them again when those screens change
- `posts/`: the articles
- `pictures/`: draws the article pictures. The careers page has its own, `desk`, without people because its title sits on it. `scenes.js` says who stands where, and where the camera is
- `static/`: styles, script, pictures and fonts (both fonts are under the SIL Open Font License)
- `vendor/`: the Markdown converter (marked, MIT)
- `brand/`: the logo files. `logo.svg` for light backgrounds, `logo-on-dark.svg` for dark ones, `symbol*.svg` without the name, `favicon.svg` for very small sizes. The lettering is drawn from Outfit (SIL Open Font License)
