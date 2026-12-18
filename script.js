// Content comes from the dashboard (ctrl.lordbismark.me/birthday) through window.BIRTHDAY_API.
// If it can't be reached, the page still works with the text and photo built into index.html.
const API = window.BIRTHDAY_API || "";
const IMAGES = window.BIRTHDAY_IMAGES || "";
const CACHE_KEY = "bday-content";
const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, "0");
const DAY_MS = 864e5;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// ?preview=birthday shows the page as it will look on the day
const PREVIEW = new URLSearchParams(location.search).get("preview") === "birthday";

const store = {
  get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (_) {} },
  del(k) { try { localStorage.removeItem(k); } catch (_) {} },
};

// Current settings (defaults until the dashboard's arrive)
let C = {
  month: "1", day: "1",
  nameFirst: "Lord", nameAccent: "Bismark",
  partyEyebrow: "Today is the day",
  partyPreTitle: "Happy birthday,",
  partyLede: "Happy birthday and happy new year. Here's to the best chapter yet.",
  song: "",
  wishes: { enabled: false },
};
let MONTH = 0, DAY = 1;
let party = false;
let defaultEyebrow = $("eyebrow").textContent;
let appliedPhoto = "";
let galleryKey = "";

const fullName = () => `${C.nameFirst} ${C.nameAccent}`.trim();
const ordinal = (n) => n + (n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th");

const isBirthday = (now) => PREVIEW || (now.getMonth() === MONTH && now.getDate() === DAY);
function nextBirthday(now) {
  const t = new Date(now.getFullYear(), MONTH, DAY);
  return now < t ? t : new Date(now.getFullYear() + 1, MONTH, DAY);
}

/* ================= Fast images ================= */
// Dashboard photos are full-size uploads; ask lordbismark.me for a copy at the size it's shown.
const SIZES = [320, 480, 640, 828, 1080, 1600, 2048];
const resized = (url, w) => (IMAGES && /^https:\/\/[^/]+\.supabase\.co\//.test(url) ? `${IMAGES}?url=${encodeURIComponent(url)}&w=${w}&q=72` : url);
function setImage(img, url, widths, sizes) {
  const usable = IMAGES && resized(url, widths[0]) !== url;
  img.onerror = () => { img.onerror = null; img.removeAttribute("srcset"); img.src = url; }; // resizer unavailable: use the original
  if (usable) {
    img.sizes = sizes;
    img.srcset = widths.map((w) => `${resized(url, w)} ${w}w`).join(", ");
  } else {
    img.removeAttribute("srcset");
  }
  img.src = usable ? resized(url, widths[widths.length - 1]) : url;
}

/* ================= Loading from the dashboard ================= */
async function fetchSite(pass) {
  const headers = pass ? { "X-Birthday-Pass": pass } : {};
  const res = await fetch(API, { headers, cache: "no-store" });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

function reveal() {
  document.documentElement.classList.remove("booting");
  // "bday-shown" in the browser's performance timeline = when the page appeared
  if (performance.mark && !performance.getEntriesByName("bday-shown").length) performance.mark("bday-shown");
}

function cached() {
  try { return JSON.parse(store.get(CACHE_KEY) || "null"); } catch (_) { return null; }
}

async function boot() {
  if (!API) { start(); return; }
  // Been here before? Show the last content straight away, then refresh it quietly.
  const last = cached();
  if (last && last.content) { apply(last.content, last.wishes); start(); }
  // First visit: wait for the content, but never more than a moment.
  const slow = last ? null : setTimeout(start, 1200);
  try {
    const { data } = await fetchSite(store.get("bday-pass"));
    clearTimeout(slow);
    if (data.locked && !data.content) {
      store.del("bday-pass");
      store.del(CACHE_KEY);
      showLock();
      reveal();
      return;
    }
    if (data.content) {
      store.set(CACHE_KEY, JSON.stringify(data));
      apply(data.content, data.wishes);
    }
  } catch (_) {
    /* offline or blocked: carry on with what's on screen */
  }
  clearTimeout(slow);
  start();
}

function setText(id, value) {
  const el = $(id);
  if (el && typeof value === "string" && value.trim()) el.textContent = value;
}

function apply(c, wishes) {
  C = { ...C, ...c, wishes: { ...C.wishes, ...(c.wishes || {}) } };
  MONTH = Math.min(12, Math.max(1, parseInt(C.month, 10) || 1)) - 1;
  DAY = Math.min(31, Math.max(1, parseInt(C.day, 10) || 1));

  // Hero
  if (C.photo && C.photo !== appliedPhoto) {
    appliedPhoto = C.photo;
    setImage($("photo"), C.photo, [480, 828, 1080], "(max-width: 820px) 300px, 400px");
  }
  $("photo").alt = fullName();
  setText("eyebrow", C.eyebrow);
  defaultEyebrow = $("eyebrow").textContent;
  setText("pre", C.preTitle);
  setText("nameFirst", C.nameFirst);
  setText("nameAccent", C.nameAccent);
  setText("lede", C.lede);
  $("capDay").textContent = pad(DAY);
  $("capMonth").textContent = MONTHS[MONTH];
  $("sealedDate").textContent = `${ordinal(DAY)} ${MONTHS[MONTH]}`;
  setText("footer", C.footer);
  document.title = `${fullName()} · Birthday`;

  // Gallery
  const g = C.gallery || {};
  setText("galleryKicker", g.kicker);
  setText("galleryTitle", g.title);
  setText("galleryAccent", g.titleAccent);
  buildGallery(g.show === false ? [] : (g.photos || []).filter((p) => p && p.image));

  // Song: only fetched on the day (see startParty)
  if (party) loadSong();

  // Wishes
  const w = C.wishes || {};
  setText("wishesKicker", w.kicker);
  setText("wishesTitle", w.title);
  setText("wishesAccent", w.titleAccent);
  setText("wishesSub", w.intro);
  if (w.enabled) {
    $("wishesSection").hidden = false;
    if (wishes && wishes.open) renderWishes(wishes.list || []);
  }
}

/* ================= Secret word ================= */
function showLock() {
  document.documentElement.classList.add("locked");
  $("lockInput").focus();
}

$("lockForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const word = $("lockInput").value.trim();
  if (!word) return;
  const btn = $("lockForm").querySelector("button");
  btn.disabled = true;
  $("lockError").textContent = "";
  try {
    const { status, data } = await fetchSite(word);
    if (data.content) {
      store.set("bday-pass", word);
      store.set(CACHE_KEY, JSON.stringify(data));
      document.documentElement.classList.remove("locked");
      apply(data.content, data.wishes);
      start();
    } else {
      $("lockError").textContent = status === 429 ? data.error : "That's not it. Try again.";
      $("lockInput").select();
    }
  } catch (_) {
    $("lockError").textContent = "Couldn't check that. Check your connection and try again.";
  }
  btn.disabled = false;
});

/* ================= Countdown ================= */
function milestone(diff) {
  const days = Math.floor(diff / DAY_MS);
  if (diff < 60e3) return "Here it comes";
  if (diff < 36e5) return "Less than an hour to go";
  if (days === 0) return "Hours away";
  if (days === 1) return "Tomorrow!";
  if (days < 7) return `Only ${days + 1} days to go`;
  if (days < 8) return "One week to go";
  if (days < 31) return "Less than a month to go";
  return defaultEyebrow;
}

function tick() {
  const now = new Date();
  if (isBirthday(now)) {
    if (!party) startParty();
    return;
  }
  const diff = nextBirthday(now) - now;
  $("d").textContent = pad(Math.floor(diff / DAY_MS));
  $("h").textContent = pad(Math.floor(diff / 36e5) % 24);
  $("m").textContent = pad(Math.floor(diff / 6e4) % 60);
  $("s").textContent = pad(Math.floor(diff / 1e3) % 60);
  $("eyebrow").textContent = milestone(diff);
  $("countdown").classList.toggle("final", diff < 60e3);
}

function startParty() {
  party = true;
  document.body.classList.add("party");
  $("eyebrow").textContent = C.partyEyebrow;
  $("pre").textContent = C.partyPreTitle;
  $("lede").textContent = C.partyLede;
  $("music").hidden = !songReady;
  loadSong();
  confetti();
  // Opened before midnight? Fetch again so the wishes appear.
  if (!PREVIEW && API && C.wishes.enabled) {
    fetchSite(store.get("bday-pass")).then(({ data }) => {
      if (data.wishes && data.wishes.open) renderWishes(data.wishes.list || []);
    }).catch(() => {});
  }
}

let started = false;
function start() {
  if (started) return;
  started = true;
  reveal();
  tick();
  setInterval(tick, 1000);
}

/* ================= Music (on the day only) ================= */
const song = $("song");
let songReady = false;
function loadSong() {
  if (!C.song || song.getAttribute("src") === C.song) return;
  song.preload = "metadata";
  song.src = C.song;
}
song.addEventListener("loadedmetadata", () => {
  songReady = true;
  if (party) $("music").hidden = false;
});
$("music").addEventListener("click", async () => {
  if (song.paused) {
    try { await song.play(); } catch (_) { return; }
    $("music").classList.add("playing");
    $("musicLabel").textContent = "Pause the song";
  } else {
    song.pause();
    $("music").classList.remove("playing");
    $("musicLabel").textContent = "Play the song";
  }
});

/* ================= Add to calendar ================= */
$("calendar").addEventListener("click", () => {
  const d = nextBirthday(new Date());
  const date = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Lord Bismark//Birthday//EN",
    "BEGIN:VEVENT",
    "UID:lord-bismark-birthday@onebismark",
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
    `DTSTART;VALUE=DATE:${date}`,
    "RRULE:FREQ=YEARLY",
    `SUMMARY:${fullName()}'s Birthday 🎂`,
    `URL:${location.origin}${location.pathname}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT9H",
    "ACTION:DISPLAY",
    `DESCRIPTION:It's ${fullName()}'s birthday tomorrow`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  a.download = "birthday.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast("Calendar invite downloaded");
});

/* ================= Share ================= */
$("share").addEventListener("click", async () => {
  const url = location.origin + location.pathname;
  const data = { title: `${fullName()} · Birthday`, text: `${ordinal(DAY)} ${MONTHS[MONTH]} — come celebrate!`, url };
  try {
    if (navigator.share) return await navigator.share(data);
    await navigator.clipboard.writeText(url);
    toast("Link copied");
  } catch (_) { /* cancelled */ }
});

let toastTimer;
function toast(msg) {
  $("toast").textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("toast").textContent = ""), 2500);
}

/* ================= Gallery ================= */
function buildGallery(items) {
  const key = JSON.stringify(items);
  if (key === galleryKey) return; // unchanged since the last refresh
  galleryKey = key;
  const grid = $("gallery");
  grid.innerHTML = "";
  $("gallerySection").hidden = !items.length;
  items.forEach((item) => {
    const btn = document.createElement("button");
    btn.className = "tile";
    btn.type = "button";
    btn.setAttribute("aria-label", item.caption ? `View photo: ${item.caption}` : "View photo");
    const img = new Image();
    img.alt = item.caption || `A moment with ${fullName()}`;
    img.decoding = "async";
    img.loading = "lazy";
    img.width = 640;
    img.height = 800;
    btn.appendChild(img); // in the page before loading, so "lazy" waits until it's near the screen
    setImage(img, item.image, [320, 480, 640, 828], "(max-width: 820px) 50vw, 340px");
    if (item.caption) {
      const cap = document.createElement("span");
      cap.className = "cap";
      cap.textContent = item.caption;
      btn.appendChild(cap);
    }
    btn.addEventListener("click", () => openLightbox(resized(item.image, 1600), item.caption, item.image));
    grid.appendChild(btn);
  });
}

function openLightbox(src, caption, original) {
  $("lbImg").onerror = () => { $("lbImg").onerror = null; $("lbImg").src = original || src; };
  $("lbImg").src = src;
  $("lbImg").alt = caption || "";
  $("lbCaption").textContent = caption || "";
  $("lightbox").hidden = false;
  document.body.style.overflow = "hidden";
  $("lbClose").focus();
}
function closeLightbox() {
  $("lightbox").hidden = true;
  document.body.style.overflow = "";
}
$("lbClose").addEventListener("click", closeLightbox);
$("lightbox").addEventListener("click", (e) => { if (e.target.id === "lightbox") closeLightbox(); });
addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });

/* ================= Wishes ================= */
const form = $("wishForm");
const note = $("wishNote");
const msg = form.elements.message;
msg.addEventListener("input", () => { $("count").textContent = `${msg.value.length} / 280`; });
if (store.get("bday-wished")) note.textContent = "Your wish is in. Thank you!";

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  note.classList.remove("error");
  const name = form.elements.name.value.trim();
  const message = msg.value.trim();
  if (!name || !message) {
    note.classList.add("error");
    note.textContent = "Please add your name and a wish.";
    return;
  }
  const btn = $("wishBtn");
  btn.disabled = true;
  btn.textContent = "Sending…";
  try {
    const pass = store.get("bday-pass");
    const send = fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(pass ? { "X-Birthday-Pass": pass } : {}) },
      body: JSON.stringify({ name, message, website: form.elements.website.value }),
    });
    const res = await (window.LoadBar ? window.LoadBar.track(send) : send);
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) throw new Error(data.error || "");
    form.reset();
    $("count").textContent = "0 / 280";
    store.set("bday-wished", "1");
    note.textContent = data.open
      ? "Sent! It'll appear here once it's approved."
      : `Sent and sealed. It'll be revealed on the ${$("sealedDate").textContent}.`;
  } catch (err) {
    note.classList.add("error");
    note.textContent = err.message || "That didn't send. Please try again in a moment.";
  } finally {
    btn.disabled = false;
    btn.textContent = "Send wish";
  }
});

function renderWishes(list) {
  $("wishesSub").textContent = "The wishes are open. Add yours below.";
  const wall = $("wall");
  wall.innerHTML = "";
  if (!list.length) {
    const p = document.createElement("p");
    p.className = "empty-wall";
    p.textContent = "No wishes yet. Be the first!";
    wall.appendChild(p);
    return;
  }
  const cards = document.createElement("div");
  cards.className = "cards";
  list.forEach((w, i) => {
    const card = document.createElement("article");
    card.className = "card";
    card.style.animationDelay = `${Math.min(i, 12) * 60}ms`;
    const p = document.createElement("p");
    p.textContent = w.message; // textContent keeps it safe from HTML
    const f = document.createElement("footer");
    f.textContent = `— ${w.name}`;
    card.append(p, f);
    cards.appendChild(card);
  });
  wall.appendChild(cards);
}

/* ================= Scroll reveal ================= */
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("shown"); io.unobserve(en.target); }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".section").forEach((s) => { s.classList.add("in-view"); io.observe(s); });
}

/* ================= Confetti ================= */
let confettiRunning = false;
function confetti() {
  if (confettiRunning || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  confettiRunning = true;
  const canvas = $("confetti");
  const ctx = canvas.getContext("2d");
  const colors = ["#e6c588", "#d99aa8", "#f4efe6", "#b9a3d6"];
  const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
  resize();
  addEventListener("resize", resize);

  const pieces = Array.from({ length: 140 }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * -innerHeight,
    w: 5 + Math.random() * 6,
    v: 0.8 + Math.random() * 2.2,
    drift: Math.random() * 1.2 - 0.6,
    r: Math.random() * 360,
    c: colors[(Math.random() * colors.length) | 0],
  }));

  (function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of pieces) {
      p.y += p.v; p.x += p.drift; p.r += 3;
      if (p.y > canvas.height + 10) { p.y = -10; p.x = Math.random() * canvas.width; }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.r * Math.PI) / 180);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2);
      ctx.restore();
    }
    requestAnimationFrame(draw);
  })();
}

boot();
