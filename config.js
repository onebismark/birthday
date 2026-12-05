/*
  ─────────────────────────────────────────────
  SITE SETTINGS — everything you'd want to change lives here.
  ─────────────────────────────────────────────
  Tip: add ?preview=birthday to the end of the site's link to see
  exactly how it will look on 1st January (wishes, music, confetti).
*/
window.BIRTHDAY = {
  name: "Lord Bismark",

  // Birthday (no year needed)
  month: 1, // 1 = January
  day: 1,

  // Main photo
  photo: "images/me.webp",

  // Gallery: drop photos into the images folder with these names
  // (or change the names). Missing photos show a "coming soon" tile.
  // Remove every line to hide the gallery completely.
  gallery: [
    { src: "images/gallery-1.webp", caption: "" },
    { src: "images/gallery-2.webp", caption: "" },
    { src: "images/gallery-3.webp", caption: "" },
    { src: "images/gallery-4.webp", caption: "" },
    { src: "images/gallery-5.webp", caption: "" },
    { src: "images/gallery-6.webp", caption: "" },
  ],

  // Birthday song: put an .mp3 at this path. A play button appears
  // on the day only, and only if the file exists. Never autoplays.
  song: "audio/birthday.mp3",

  // Wishes wall (free Supabase database — setup steps in README.md).
  // Leave these empty and the wishes section stays hidden.
  wishes: {
    supabaseUrl: "",      // e.g. "https://abcdxyz.supabase.co"
    supabaseKey: "",      // the "anon" / "publishable" key (safe to be public)
    revealForDays: 30,    // wishes show from the birthday for this many days
  },

  // Optional secret word to open the site. Off by default.
  // To turn on: open tools/passcode.html, type your word, paste the
  // code it gives you below, and set enabled to true.
  // Note: this keeps casual visitors out; it is not real security.
  passcode: {
    enabled: false,
    hash: "",
  },
};
