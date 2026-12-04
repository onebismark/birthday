// Birthday details — edit here if anything changes
const BIRTH_YEAR = 2007;
const BIRTH_MONTH = 0; // January (0 = Jan, 11 = Dec)
const BIRTH_DAY = 1;

const $ = (id) => document.getElementById(id);

function isBirthdayToday(now) {
  return now.getMonth() === BIRTH_MONTH && now.getDate() === BIRTH_DAY;
}

function nextBirthday(now) {
  let year = now.getFullYear();
  let target = new Date(year, BIRTH_MONTH, BIRTH_DAY);
  if (now >= target) target = new Date(year + 1, BIRTH_MONTH, BIRTH_DAY);
  return target;
}

let partyStarted = false;

function tick() {
  const now = new Date();

  if (isBirthdayToday(now)) {
    if (!partyStarted) startParty(now.getFullYear() - BIRTH_YEAR);
    return;
  }

  const target = nextBirthday(now);
  $("age").textContent = target.getFullYear() - BIRTH_YEAR;

  const diff = target - now;
  $("d").textContent = Math.floor(diff / 86400000);
  $("h").textContent = String(Math.floor(diff / 3600000) % 24).padStart(2, "0");
  $("m").textContent = String(Math.floor(diff / 60000) % 60).padStart(2, "0");
  $("s").textContent = String(Math.floor(diff / 1000) % 60).padStart(2, "0");
}

function startParty(age) {
  partyStarted = true;
  document.body.classList.add("party");
  $("eyebrow").textContent = "It's the day! · 1st January";
  $("headline").innerHTML = `Happy Birthday,<br />Lord Bismark!<br /><span>${age} today 🎂</span>`;
  $("note").textContent = "Happy birthday and happy new year — here's to your best one yet.";
  confetti();
}

// Simple confetti, only runs on the birthday
function confetti() {
  const canvas = $("confetti");
  const ctx = canvas.getContext("2d");
  const colors = ["#f5c25b", "#ff6b9a", "#8be9fd", "#b388ff", "#ffffff"];
  let pieces = [];

  function resize() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
  }
  resize();
  addEventListener("resize", resize);

  for (let i = 0; i < 160; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height,
      size: 6 + Math.random() * 6,
      speed: 1 + Math.random() * 3,
      drift: Math.random() * 2 - 1,
      spin: Math.random() * 360,
      color: colors[Math.floor(Math.random() * colors.length)],
    });
  }

  (function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of pieces) {
      p.y += p.speed;
      p.x += p.drift;
      p.spin += 4;
      if (p.y > canvas.height) { p.y = -10; p.x = Math.random() * canvas.width; }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.spin * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    }
    requestAnimationFrame(draw);
  })();
}

tick();
setInterval(tick, 1000);
