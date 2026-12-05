# Lord Bismark · Birthday

A one-page site counting down to my birthday on **1st January**.

- Live countdown to the next 1st January, every year
- On the day, it switches to a "Happy birthday" message with confetti
- "Add to calendar" downloads a yearly reminder; "Share" sends the link
- Hidden from search engines (noindex meta tags + `X-Robots-Tag` header)
- Plain HTML, CSS and JavaScript — no build step

## Changing my photo

Replace `images/me.webp` with a new picture using the same name.
Using a different name or format? Change the `src` of the `<img>` in `index.html` to match.
Portrait photos work best (the frame is 4:5).

## Deploying

Deploy the folder as-is to Vercel (uses `vercel.json`) or Netlify (uses `_headers`).
