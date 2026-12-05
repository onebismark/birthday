# Lord Bismark · Birthday

A one-page site for my birthday on **1st January**.

- Live countdown, with messages as the day gets close ("One week to go", "Tomorrow!"…)
- At midnight it switches to "Happy birthday" with confetti, even if the page is already open
- Photo gallery with a full-screen viewer
- Wishes wall: friends leave a message, you approve it, and wishes are revealed on the day
- A birthday song button, on the day only
- "Add to calendar" and "Share" buttons, and a nice preview card when the link is shared
- Optional secret word to keep casual visitors out
- Hidden from search engines

All settings are in **`config.js`**.

**Preview the birthday:** add `?preview=birthday` to the end of the link to see the page as it will look on the day.

---

## Photos

- **Main photo:** replace `images/me.webp` (same name), or change `photo` in `config.js`.
- **Gallery:** upload photos as `images/gallery-1.webp` … `images/gallery-6.webp`.
  Different names or formats (e.g. `.jpg`)? Edit the `gallery` list in `config.js`. You can also add captions there.
  Missing photos show a "Photo coming soon" tile. Delete every line in the list to hide the gallery completely.

## Birthday song

Upload an `.mp3` as `audio/birthday.mp3`. A "Play the song" button appears **on the day only**, and only if the file is there. It never plays by itself.
Use a song you have the rights to share, or a royalty-free track.

## Wishes wall (free, about 5 minutes)

The wishes section stays hidden until this is set up.

1. Create a free account at [supabase.com](https://supabase.com) and make a new project.
2. Open **SQL Editor → New query**, paste everything from `supabase.sql`, and press **Run**.
3. Go to **Project Settings → API** (or **API Keys**). Copy the **Project URL** and the **anon / publishable** key.
4. Paste them into `config.js` under `wishes` (`supabaseUrl` and `supabaseKey`), then push.

**Approving wishes:** in Supabase, go to **Table Editor → wishes** and tick **approved** on each wish you want shown. Wishes nobody approves are never shown.
Wishes stay sealed until 1st January and stay visible for 30 days afterwards (`revealForDays` in `config.js`).

## Secret word (optional)

1. Open `tools/passcode.html` in your browser (or `your-site/tools/passcode.html`).
2. Type the word you'll give guests. It gives you a code.
3. Paste the code into `passcode` in `config.js` with `enabled: true`.

Guests enter the word once per device. The repo is public, so this keeps casual visitors out but isn't real security.

## Custom domain

To use something like `birthday.lordbismark.me`:

1. Vercel → the **birthday** project → **Settings → Domains** → add `birthday.lordbismark.me`.
2. At your domain's DNS provider, add a **CNAME** record: name `birthday`, value `cname.vercel-dns.com`.
3. Update the two `og.jpg` links near the top of `index.html` to the new address, so link previews keep working.

## Hidden from search engines

- `noindex` meta tags for all major search engines in `index.html`
- `X-Robots-Tag` header on every file, set by `vercel.json` (Vercel) and `_headers` (Netlify)
- `robots.txt` blocks AI crawlers but leaves search engines allowed, so they can read the `noindex` tags

GitHub Pages can't send the header, so the Vercel site is the better one to share.

## Credits

Fonts: Instrument Serif and Manrope (SIL Open Font License, see `fonts/`), served from the site itself.
