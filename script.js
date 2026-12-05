const C = window.BIRTHDAY || {};
const MONTH = (C.month || 1) - 1;
const DAY = C.day || 1;
const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, "0");
const DAY_MS = 864e5;

// ?preview=birthday shows the page as it will look on the day
const PREVIEW = new URLSearchParams(location.search).get("preview") === "birthday";

const store = {
  get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (_) {} },
};

const isBirthday = (now) => PREVIEW || (now.getMonth() === MONTH && now.getDate() === DAY);

function nextBirthday(now) {
  const t = new Date(now.getFullYear(), MONTH, DAY);
  return now < t ? t : new Date(now.getFullYear() + 1, MONTH, DAY);
}

// Days since the most recent birthday (0 on the day itself)
function daysSinceBirthday(now) {
  let last = new Date(now.getFullYear(), MONTH, DAY);
  if (now < last) last = new Date(now.getFullYear() - 1, MONTH, DAY);
  return Math.floor((now - last) / DAY_MS);
}

/* ================= Photo ================= */
if (C.photo) $("photo").src = C.photo;
$("photo").onerror = function () {
  this.onerror = null;
  this.src = "images/placeholder.svg";
};

/* ================= Countdown ================= */
const DEFAULT_EYEBROW = "You're invited to celebrate";
let party = false;
let wishesLoaded = false;

function milestone(diff) {
  const days = Math.floor(diff / DAY_MS);
  if (diff < 60e3) return "Here it comes";
  if (diff < 36e5) return "Less than an hour to go";
  if (days === 0) return "Hours away";
  if (days === 1) return "Tomorrow!";
  if (days < 7) return `Only ${days + 1} days to go`;
  if (days < 8) return "One week to go";
  if (days < 31) return "Less than a month to go";
  return DEFAULT_EYEBROW;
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
  $("eyebrow").textContent = "Today is the day";
  $("pre").textContent = "Happy birthday,";
  $("lede").textContent = "Happy birthday and happy new year. Here's to the best chapter yet.";
  $("music").hidden = !songReady;
  confetti();
  loadWishes(); // reveal the wall if it was sealed when the page opened
}

/* ================= Music (on the day only) ================= */
const song = $("song");
let songReady = false;
if (C.song) {
  song.addEventListener("loadedmetadata", () => {
    songReady = true;
    if (party) $("music").hidden = false;
  });
  song.src = C.song;
}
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
    "SUMMARY:Lord Bismark's Birthday 🎂",
    `URL:${location.origin}${location.pathname}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT9H",
    "ACTION:DISPLAY",
    "DESCRIPTION:It's Lord Bismark's birthday tomorrow",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  a.download = "lord-bismark-birthday.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast("Calendar invite downloaded");
});

/* ================= Share ================= */
$("share").addEventListener("click", async () => {
  const url = location.origin + location.pathname;
  const data = { title: "Lord Bismark · Birthday", text: "1st January — come celebrate!", url };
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
(function gallery() {
  const items = (C.gallery || []).filter((g) => g && g.src);
  if (!items.length) { $("gallerySection").hidden = true; return; }

  const grid = $("gallery");
  items.forEach((item) => {
    const img = new Image();
    img.alt = item.caption || "A moment with Lord Bismark";
    img.decoding = "async";

    const tile = document.createElement("div");
    tile.className = "tile empty";
    tile.textContent = "Photo coming soon";
    grid.appendChild(tile);

    img.onload = () => {
      const btn = document.createElement("button");
      btn.className = "tile";
      btn.type = "button";
      btn.setAttribute("aria-label", "View photo");
      btn.appendChild(img);
      if (item.caption) {
        const cap = document.createElement("span");
        cap.className = "cap";
        cap.textContent = item.caption;
        btn.appendChild(cap);
      }
      btn.addEventListener("click", () => openLightbox(item.src, item.caption));
      tile.replaceWith(btn);
    };
    img.src = item.src;
  });
})();

function openLightbox(src, caption) {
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

/* ================= Wishes (Supabase) ================= */
const W = C.wishes || {};
const WISHES_ON = Boolean(W.supabaseUrl && W.supabaseKey);
const API = WISHES_ON ? `${W.supabaseUrl.replace(/\/$/, "")}/rest/v1/wishes` : "";

function apiHeaders(extra) {
  const h = { apikey: W.supabaseKey, "Content-Type": "application/json", ...extra };
  // Older "anon" keys are JWTs and also go in Authorization; newer publishable keys don't
  if (!W.supabaseKey.startsWith("sb_")) h.Authorization = `Bearer ${W.supabaseKey}`;
  return h;
}

function wallOpen() {
  if (PREVIEW) return true;
  return daysSinceBirthday(new Date()) < (W.revealForDays || 30);
}

if (WISHES_ON) {
  $("wishesSection").hidden = false;
  loadWishes();

  const form = $("wishForm");
  const note = $("wishNote");
  const msg = form.elements.message;
  msg.addEventListener("input", () => { $("count").textContent = `${msg.value.length} / 280`; });

  if (store.get("bday-wished")) {
    note.textContent = "Your wish is in. Thank you!";
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    note.classList.remove("error");
    const name = form.elements.name.value.trim();
    const message = msg.value.trim();
    if (form.elements.website.value) return; // bot
    if (!name || !message) {
      note.classList.add("error");
      note.textContent = "Please add your name and a wish.";
      return;
    }
    const btn = $("wishBtn");
    btn.disabled = true;
    btn.textContent = "Sending…";
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: apiHeaders({ Prefer: "return=minimal" }),
        body: JSON.stringify({ name: name.slice(0, 40), message: message.slice(0, 280) }),
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      $("count").textContent = "0 / 280";
      store.set("bday-wished", "1");
      note.textContent = wallOpen()
        ? "Sent! It'll appear here once it's approved."
        : "Sent and sealed. It'll be revealed on the 1st of January.";
    } catch (_) {
      note.classList.add("error");
      note.textContent = "That didn't send. Please try again in a moment.";
    } finally {
      btn.disabled = false;
      btn.textContent = "Send wish";
    }
  });
}

async function loadWishes() {
  if (!WISHES_ON || !wallOpen() || wishesLoaded) return;
  wishesLoaded = true;
  $("wishesSub").textContent = "The wishes are open. Add yours below.";
  try {
    const res = await fetch(
      `${API}?select=name,message,created_at&approved=eq.true&order=created_at.desc&limit=200`,
      { headers: apiHeaders() }
    );
    if (!res.ok) throw new Error(res.status);
    renderWishes(await res.json());
  } catch (_) {
    /* keep the sealed card if anything goes wrong */
  }
}

function renderWishes(list) {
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

/* ================= Secret word ================= */
async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
$("lockForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const word = $("lockInput").value.trim().toLowerCase();
  if (!word) return;
  const hash = await sha256(word);
  if (hash === (C.passcode || {}).hash) {
    store.set("bday-pass", hash);
    document.documentElement.classList.remove("locked");
    if (party) confetti();
  } else {
    $("lockError").textContent = "That's not it. Try again.";
    $("lockInput").select();
  }
});
if (document.documentElement.classList.contains("locked")) $("lockInput").focus();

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
  if (document.documentElement.classList.contains("locked")) return;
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

tick();
setInterval(tick, 1000);
