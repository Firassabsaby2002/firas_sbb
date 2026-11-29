# Asma'a Nader — Portfolio

A static website: open `index.html` in a browser, or upload the whole folder to any host
(GitHub Pages, Netlify, etc.). No build step.

## Everything personal lives in `js/config.js`

| What | Where in config.js |
|---|---|
| WhatsApp (floating button, contact card, footer) | set to 96170585942 |
| Email | set to asmaakhnader@gmail.com |
| Instagram | already set to https://www.instagram.com/by_asmaa_2/ |
| Photos (sections) | `images.*.src`, e.g. `"images/hero.jpg"` |
| Gallery (visual journal) | `gallery` list: `{ src, alt, cat }` per photo; `cat` creates filter buttons |
| Music files | `music.tracks[0].src` / `music.tracks[1].src` |

Empty values show "Coming soon" / floral placeholders, so nothing breaks while details are missing.

## Photo slots (put files in `/images`)

| Slot | Section | Best photo |
|---|---|---|
| hero | Home | strongest portrait, vertical |
| aboutPortrait | About | second portrait, vertical |
| aboutDetail | About (small oval) | candid / creating something |
| teaching | Teaching | art session or classroom |
| community | Community | scouts / sports / cultural event |
| biz1–biz6 | By Asmaa gallery | bouquet, event decor, candles, gypsum, mandala, gift |
| photo1–photo6 | Photography gallery | portrait, nature, event, product, landscape, school life |

Tip: export photos around 1600px on the long side, JPG quality ~80, to keep the site fast.
Set `hideEmptyGalleryItems: true` to drop gallery tiles you don't have photos for.

## Music

Only "Young and Beautiful" (Lana Del Rey) and "Night Changes" (One Direction). Nothing plays until the visitor presses play.

- By default the player streams each song's **official YouTube video** (LanaDelReyVEVO / OneDirectionVEVO)
  through YouTube's embedded player, shown inside the music panel. If the visitor closes the panel while a
  song plays, it shrinks to a small player in the bottom-left corner so the music continues.
- YouTube only plays when the site is **online (http/https)**. Opening index.html straight from a computer
  shows a short note instead.
- If you have licensed audio files, put them in /audio and set `src` in js/config.js; they take priority.
