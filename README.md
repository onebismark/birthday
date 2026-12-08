# Lord Bismark · Birthday

A one-page birthday site, run entirely from the dashboard at **[ctrl.lordbismark.me/birthday](https://ctrl.lordbismark.me/birthday)**.
No code changes are needed to update it.

## What the dashboard controls

- **The date**, main photo and all the text (before the day and on the day)
- **Photo gallery** with captions and a full-screen viewer
- **Birthday song**: a play button on the day only (upload the MP3 in the dashboard's Media library)
- **Wishes wall**: visitors leave wishes, you approve them in the dashboard, and approved wishes appear from the birthday on
- **Secret word**: visitors type it once to open the site. When it's on, the server sends no content until the right word is entered.

Changes are live as soon as you save in the dashboard.

## How it works

- The site loads its content from `https://lordbismark.me/api/birthday` (set in `config.js`).
- If that can't be reached, the page still shows, using the text and photo built into `index.html` and `images/me.webp`.
- Add `?preview=birthday` to the link to see the page as it looks on the day.
- At midnight the countdown turns into "Happy birthday" with confetti, even if the page is already open.

## Built into this repo

- `images/me.webp`: the fallback photo, used when the dashboard has no main photo set
- `og.jpg`: the preview card shown when the link is shared. If the site's address changes, update the two `og.jpg` links near the top of `index.html`.
- `fonts/`: Instrument Serif and Manrope (SIL Open Font License), served from the site itself

## Hidden from search engines

- `noindex` meta tags for all major search engines in `index.html`
- An `X-Robots-Tag` header on every file, set by `vercel.json` (Vercel) and `_headers` (Netlify)
- `robots.txt` blocks AI crawlers but leaves search engines allowed, so they can read the `noindex` tags

GitHub Pages can't send that header, so share the Vercel link.

## Custom domain

To use something like `birthday.lordbismark.me`:

1. Vercel → the **birthday** project → **Settings → Domains** → add `birthday.lordbismark.me`.
2. At your DNS provider, add a **CNAME** record: name `birthday`, value `cname.vercel-dns.com`.
3. Update the `og.jpg` links in `index.html`, and set `PUBLIC_BIRTHDAY_URL` in the lordbismark.me Vercel project, so the dashboard's "View site" links point to the new address.
