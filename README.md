# Lord Bismark · Birthday

A one-page birthday site at **[lordbismark.me/birthday](https://lordbismark.me/birthday)**, run entirely from the dashboard at **[ctrl.lordbismark.me/birthday](https://ctrl.lordbismark.me/birthday)**.
No code changes are needed to update it.

## What the dashboard controls

- **The date**, main photo and all the text (before the day and on the day)
- **Photo gallery** with captions and a full-screen viewer
- **Birthday song**: a play button on the day only (upload the MP3 in the dashboard's Media library)
- **Wishes wall**: visitors leave wishes, you approve them in the dashboard, and approved wishes appear from the birthday on
- **Secret word**: visitors type it once to open the site. When it's on, the server sends no content until the right word is entered.

Changes are live as soon as you save in the dashboard.

## How it works

- This repo deploys to its own Vercel project (lb-birthday.vercel.app). lordbismark.me passes `/birthday/…` through to it, so visitors see it at **lordbismark.me/birthday** (set up in the lordbismark.me repo, `integrations/dashboard-host.mjs`). Pushing here updates both addresses.

- The site loads its content from `https://lordbismark.me/api/birthday` (set in `config.js`).
- If that can't be reached, the page still shows, using the text and photo built into `index.html` and `images/me.webp`.
- Add `?preview=birthday` to the link (for example `lordbismark.me/birthday?preview=birthday`) to see the page as it looks on the day.
- At midnight the countdown turns into "Happy birthday" with confetti, even if the page is already open.
- On a return visit the page shows the content saved on the device straight away, then updates quietly. A first visit waits at most 1.2 seconds for content. Dashboard photos are resized by lordbismark.me to the size they're shown at. A thin loading bar shows while a link opens or a wish is being sent.

## Built into this repo

- `images/me.webp`: the fallback photo, used when the dashboard has no main photo set
- `og.jpg`: the preview card shown when the link is shared. If the site's address changes, update the two `og.jpg` links near the top of `index.html`.
- `fonts/`: Instrument Serif and Manrope (SIL Open Font License), served from the site itself

## Hidden from search engines

- `noindex` meta tags for all major search engines in `index.html`
- An `X-Robots-Tag` header on every file, set by `vercel.json` (Vercel) and `_headers` (Netlify)
- `robots.txt` blocks AI crawlers but leaves search engines allowed, so they can read the `noindex` tags

GitHub Pages can't send that header, so share lordbismark.me/birthday.

## Changing the address

It lives at lordbismark.me/birthday. If you ever move it, update the two `og.jpg` links near the top of `index.html`, and `PUBLIC_BIRTHDAY_URL` in the lordbismark.me Vercel project (for the dashboard's "View site" links).
