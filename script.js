// Birthday: 1st January
const BIRTH_MONTH = 0; // 0 = January
const BIRTH_DAY = 1;

const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, "0");

const isBirthday = (now) =>
  now.getMonth() === BIRTH_MONTH && now.getDate() === BIRTH_DAY;

function nextBirthday(now) {
  const t = new Date(now.getFullYear(), BIRTH_MONTH, BIRTH_DAY);
  return now < t ? t : new Date(now.getFullYear() + 1, BIRTH_MONTH, BIRTH_DAY);
}

let party = false;

function tick() {
  const now = new Date();
  if (isBirthday(now)) {
    if (!party) startParty();
    return;
  }
  const diff = nextBirthday(now) - now;
  $("d").textContent = pad(Math.floor(diff / 864e5));
  $("h").textContent = pad(Math.floor(diff / 36e5) % 24);
  $("m").textContent = pad(Math.floor(diff / 6e4) % 60);
  $("s").textContent = pad(Math.floor(diff / 1e3) % 60);
}

function startParty() {
  party = true;
  document.body.classList.add("party");
  $("eyebrow").textContent = "Today is the day";
  $("pre").textContent = "Happy birthday,";
  $("lede").textContent =
    "Happy birthday and happy new year. Here's to the best chapter yet.";
  confetti();
}

/* ---------- Add to calendar (yearly, all-day) ---------- */
$("calendar").addEventListener("click", () => {
  const d = nextBirthday(new Date());
  const date = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Lord Bismark//Birthday//EN",
    "BEGIN:VEVENT",
    `UID:lord-bismark-birthday@onebismark`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
    `DTSTART;VALUE=DATE:${date}`,
    "RRULE:FREQ=YEARLY",
    "SUMMARY:Lord Bismark's Birthday 🎂",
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
  URL.revokeObjectURL(a.href);
  toast("Calendar invite downloaded");
});

/* ---------- Share ---------- */
$("share").addEventListener("click", async () => {
  const data = { title: "Lord Bismark · Birthday", text: "1st January — come celebrate!", url: location.href };
  try {
    if (navigator.share) return await navigator.share(data);
    await navigator.clipboard.writeText(location.href);
    toast("Link copied");
  } catch (_) { /* share cancelled */ }
});

let toastTimer;
function toast(msg) {
  $("toast").textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("toast").textContent = ""), 2500);
}

/* ---------- Confetti (only on the day) ---------- */
function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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
