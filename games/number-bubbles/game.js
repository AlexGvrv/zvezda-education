/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.117 */
"use strict";
const $ = (id) => document.getElementById(id),
  c = $("c"),
  ctx = c.getContext("2d");
let W = 360,
  H = 540,
  R = 20,
  balls = [],
  shot = null,
  aim = null,
  score = 0,
  level = 1,
  best = 0,
  answer = 0,
  active = false,
  last = 0,
  flash = "",
  flashUntil = 0,
  lives = 3,
  deadline = 0,
  limit = 30,
  particles = [],
  gunAngle = -Math.PI / 2,
  firedAt = -1000,
  remaining = null,
  pointer = null,
  frame = 0;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const timings = { easy: 30, medium: 20, hard: 15 };
const bestKey = "zvezda.bubbles.best";
try {
  best = Math.max(0, Number(localStorage.getItem(bestKey)) || 0);
} catch {}
window.addEventListener("storage", (event) => {
  if (event.key !== bestKey) return;
  best = Math.max(best, Number(event.newValue) || 0);
  stats();
});
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function resize() {
  const rect = c.getBoundingClientRect(),
    d = Math.min(devicePixelRatio || 1, 3);
  if (
    !rect.width ||
    !rect.height ||
    (rect.width === W && rect.height === H && c.width === Math.round(W * d))
  )
    return;
  W = rect.width;
  H = rect.height;
  c.width = Math.round(W * d);
  c.height = Math.round(H * d);
  ctx.setTransform(d, 0, 0, d, 0, 0);
  R = Math.min(W / 15, H / 19, 26);
  pointer = null;
  shot = null;
  aim = null;
  layout();
  ensureReachable();
  requestDraw();
}
function layout() {
  for (const ball of balls) {
    ball.x = W / 2 + (ball.col - 2.5) * R * 2.15;
    ball.y = R * 1.5 + ball.row * R * 2.15;
  }
}
function stats() {
  $("lives").textContent = "♥".repeat(lives) + "♡".repeat(3 - lives);
  $("lives").setAttribute("aria-label", `Жизни: ${lives} из 3`);
  $("score").textContent = score;
  $("level").textContent = level;
  $("best").textContent = best;
}
function resetTime() {
  limit = timings[$("difficulty").value];
  const now = performance.now();
  deadline = now + limit * 1000;
  timer(now);
}
function timer(t) {
  const left =
    remaining ??
    (active ? Math.max(0, deadline - t) : lives ? limit * 1000 : 0);
  const fraction = Math.min(1, left / (limit * 1000));
  const seconds = Math.ceil(left / 1000) + " с";
  if ($("clock").textContent !== seconds) $("clock").textContent = seconds;
  $("bar").style.width = fraction * 100 + "%";
  $("bar").style.background =
    fraction > 0.5 ? "#52d6a0" : fraction > 0.25 ? "#f1c36b" : "#ff647d";
}
function firstBall(x, y, vx, vy, length = Infinity) {
  let nearest = null,
    distance = length;
  for (const ball of balls) {
    const dx = ball.x - x,
      dy = ball.y - y,
      along = dx * vx + dy * vy;
    const cross = dx * vy - dy * vx,
      reach = (R * 1.36) ** 2 - cross ** 2;
    if (reach < 0 || along + Math.sqrt(reach) < 0) continue;
    const entry = Math.max(0, along - Math.sqrt(reach));
    if (entry < distance) {
      nearest = ball;
      distance = entry;
    }
  }
  return nearest;
}
function accessibleBalls() {
  const x = W / 2,
    y = H - R * 1.6;
  return balls.filter((ball) => {
    const dx = ball.x - x,
      dy = ball.y - y,
      len = Math.hypot(dx, dy);
    return firstBall(x, y, dx / len, dy / len) === ball;
  });
}
function ensureReachable() {
  const target = balls.find((ball) => ball.n === answer);
  if (!target) return;
  const accessible = accessibleBalls();
  if (accessible.length && !accessible.includes(target)) {
    [accessible[0].n, target.n] = [target.n, accessible[0].n];
  }
}
function task() {
  let a,
    b,
    q,
    d = $("difficulty").value,
    mode = rand(0, d === "easy" ? 1 : d === "medium" ? 3 : 6);
  if (mode === 0) {
    a = rand(2, 20);
    b = rand(1, 20);
    answer = a + b;
    q = a + " + " + b;
  } else if (mode === 1) {
    a = rand(10, 40);
    b = rand(1, a);
    answer = a - b;
    q = a + " − " + b;
  } else if (mode === 2) {
    a = rand(2, 9);
    b = rand(2, 9);
    answer = a * b;
    q = a + " × " + b;
  } else if (mode === 3) {
    b = rand(2, 9);
    answer = rand(2, 12);
    q = b * answer + " ÷ " + b;
  } else if (mode === 4) {
    a = rand(1, 20);
    b = rand(1, 20);
    answer = b - a;
    q = "−" + a + " + " + b;
  } else if (mode === 5) {
    a = rand(2, 9);
    answer = a * a;
    q = a + "²";
  } else {
    a = rand(2, 9);
    b = rand(2, 9);
    let k = rand(1, 9);
    answer = a * b - k;
    q = a + " × " + b + " − " + k;
  }
  $("question").textContent = q;
  const accessible = accessibleBalls();
  const target = accessible[rand(0, accessible.length - 1)] || balls[0];
  const options = Array.from({ length: 66 }, (_, i) => answer - 25 + i).filter(
    (n) => n !== answer && (d === "hard" || n >= 0),
  );
  for (const ball of balls) {
    ball.n =
      ball === target
        ? answer
        : options.splice(rand(0, options.length - 1), 1)[0];
  }
  resetTime();
}
function board() {
  balls = [];
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 6; col++)
      balls.push({
        row,
        col,
        n: 0,
        color: ["#245d91", "#694ba2", "#237e83", "#a55d39"][(row + col) % 4],
      });
  layout();
  task();
  stats();
}
function start() {
  resize();
  remaining = null;
  pointer = null;
  lives = 3;
  particles = [];
  score = 0;
  level = 1;
  shot = null;
  aim = null;
  gunAngle = -Math.PI / 2;
  ((firedAt = -1000), (remaining = null), (pointer = null), (frame = 0));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const timings = { easy: 30, medium: 20, hard: 15 };
  active = true;
  $("overlay").hidden = true;
  $("pause").disabled = false;
  $("pause").textContent = "Пауза";
  $("status").textContent = "Найди шарик с ответом";
  board();
  c.focus({ preventScroll: true });
  requestDraw();
}
function pause() {
  if (!active) return;
  remaining = Math.max(0, deadline - performance.now());
  active = false;
  pointer = null;
  aim = null;
  $("message").textContent = "Пауза";
  $("detail").textContent = "Продолжи, когда будешь готов.";
  $("start").textContent = "Продолжить";
  $("pause").textContent = "Продолжить";
  $("overlay").hidden = false;
  requestDraw();
}
function resume() {
  if (remaining === null) return;
  deadline = performance.now() + remaining;
  remaining = null;
  active = true;
  last = performance.now();
  $("overlay").hidden = true;
  $("pause").textContent = "Пауза";
  c.focus({ preventScroll: true });
  requestDraw();
}
function end() {
  active = false;
  remaining = null;
  pointer = null;
  $("pause").disabled = true;
  $("pause").textContent = "Пауза";
  shot = null;
  aim = null;
  $("message").textContent = "Игра окончена";
  $("detail").textContent = "Твой результат: " + score + " очков";
  $("start").textContent = "Играть снова";
  $("overlay").hidden = false;
}
function fire(p) {
  if (!active || shot) return;
  let dx = p.x - W / 2,
    dy = Math.min(-15, p.y - (H - R * 1.6)),
    l = Math.hypot(dx, dy);
  gunAngle = Math.atan2(dy, dx);
  firedAt = performance.now();
  shot = {
    x: W / 2 + (dx / l) * R * 1.85,
    y: H - R * 1.6 + (dy / l) * R * 1.85,
    vx: (dx / l) * 520,
    vy: (dy / l) * 520,
  };
  aim = null;
}
function miss(msg) {
  shot = null;
  aim = null;
  lives--;
  stats();
  flash = msg;
  $("status").textContent = msg;
  flashUntil = performance.now() + 850;
  if (lives <= 0) {
    end();
    return;
  }
  resetTime();
}
function hit(b) {
  shot = null;
  if (b && b.n === answer) {
    for (let i = 0; !reduceMotion.matches && i < 18; i++) {
      let a = Math.random() * Math.PI * 2,
        v = 40 + Math.random() * 120;
      particles.push({
        x: b.x,
        y: b.y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        life: 0.45,
        color: b.color,
      });
    }
    balls = balls.filter((o) => o !== b);
    score += 10;
    best = Math.max(best, score);
    try {
      best = Math.max(best, Number(localStorage.getItem(bestKey)) || 0);
      localStorage.setItem(bestKey, String(best));
    } catch {}
    flash = "Верно! +10";
    $("status").textContent = "Верно! +10 очков";
    if (!balls.length) {
      level++;
      board();
    } else task();
  } else {
    miss("Ошибка! −1 жизнь");
    return;
  }
  flashUntil = performance.now() + 850;
  stats();
}
function requestDraw() {
  if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
}
function draw(t) {
  frame = 0;
  let dt = Math.min((t - last) / 1000 || 0, 0.035);
  last = t;
  if (active && t >= deadline) miss("Время вышло! −1 жизнь");
  timer(t);
  if (active && shot) {
    let steps = Math.max(1, Math.ceil((dt * 520) / (R * 0.3)));
    for (let i = 0; i < steps && shot; i++) {
      const step = dt / steps;
      const b = firstBall(
        shot.x,
        shot.y,
        shot.vx / 520,
        shot.vy / 520,
        step * 520,
      );
      shot.x += shot.vx * step;
      shot.y += shot.vy * step;
      if (shot.x < R * 0.38 || shot.x > W - R * 0.38) {
        shot.x = Math.max(R * 0.38, Math.min(W - R * 0.38, shot.x));
        shot.vx *= -1;
      }
      if (b) hit(b);
      else if (shot.y < R * 0.38) hit(null);
    }
  }
  ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = "#ffffff0b";
  ctx.lineWidth = 1;
  for (let y = R; y < H; y += R * 2) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  for (let b of balls) {
    let g = ctx.createRadialGradient(
      b.x - R * 0.3,
      b.y - R * 0.4,
      1,
      b.x,
      b.y,
      R,
    );
    g.addColorStop(0, "#ffffff55");
    g.addColorStop(1, b.color);
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.arc(b.x, b.y, R * 0.96, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = "#ffffff40";
    ctx.stroke();
    ctx.fillStyle = "white";
    ctx.font = "bold " + Math.round(R * 0.85) + "px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(b.n, b.x, b.y);
  }
  for (let p of particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    ctx.globalAlpha = Math.max(0, p.life / 0.45);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, 7);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  particles = particles.filter((p) => p.life > 0);
  let x = W / 2,
    y = H - R * 1.6;
  let a = aim ? Math.atan2(Math.min(-15, aim.y - y), aim.x - x) : gunAngle;
  let elapsed = t - firedAt,
    k = Math.max(0, 1 - elapsed / 180),
    recoil = R * 0.32 * Math.sin((Math.PI * k) / 2);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.fillStyle = "#0005";
  ctx.beginPath();
  ctx.ellipse(0, 0, R * 0.88, R * 0.88, 0, 0, 7);
  ctx.fill();
  ctx.translate(-recoil, 0);
  let metal = ctx.createLinearGradient(0, -R * 0.45, 0, R * 0.45);
  metal.addColorStop(0, "#f4dfaa");
  metal.addColorStop(0.28, "#bd9551");
  metal.addColorStop(0.55, "#71502b");
  metal.addColorStop(1, "#e0b970");
  ctx.fillStyle = metal;
  ctx.beginPath();
  ctx.roundRect(-R * 0.3, -R * 0.38, R * 2.05, R * 0.76, R * 0.15);
  ctx.fill();
  ctx.strokeStyle = "#f8d78b";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = "#d5b575";
  ctx.beginPath();
  ctx.roundRect(R * 1.35, -R * 0.48, R * 0.42, R * 0.96, R * 0.08);
  ctx.fill();
  ctx.fillStyle = "#30271d";
  ctx.fillRect(R * 1.68, -R * 0.32, R * 0.09, R * 0.64);
  if (!reduceMotion.matches && elapsed >= 0 && elapsed < 110) {
    ctx.globalAlpha = 1 - elapsed / 110;
    let g = ctx.createRadialGradient(R * 1.9, 0, 0, R * 1.9, 0, R * 1.4);
    g.addColorStop(0, "#fff9dc");
    g.addColorStop(0.35, "#ffd36b");
    g.addColorStop(1, "#ff8b2500");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(R * 1.9, 0, R * 1.4, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#fff5c5";
    ctx.beginPath();
    ctx.moveTo(R * 1.65, -R * 0.24);
    ctx.lineTo(R * 2.8, 0);
    ctx.lineTo(R * 1.65, R * 0.24);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  let hub = ctx.createRadialGradient(
    x - R * 0.2,
    y - R * 0.25,
    1,
    x,
    y,
    R * 0.75,
  );
  hub.addColorStop(0, "#f6dfaa");
  hub.addColorStop(1, "#8c6636");
  ctx.fillStyle = hub;
  ctx.beginPath();
  ctx.arc(x, y, R * 0.72, 0, 7);
  ctx.fill();
  ctx.strokeStyle = "#eac88b";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = "#28354a";
  ctx.beginPath();
  ctx.arc(x, y, R * 0.28, 0, 7);
  ctx.fill();
  if (aim && !shot) {
    let vx = Math.cos(a),
      vy = Math.sin(a),
      px = x + vx * R * 1.85,
      py = y + vy * R * 1.85;
    ctx.fillStyle = "#ffffff80";
    for (let i = 0; i < 65; i++) {
      px += vx * R * 0.5;
      py += vy * R * 0.5;
      if (px < R * 0.38 || px > W - R * 0.38) {
        vx *= -1;
        px = Math.max(R * 0.38, Math.min(W - R * 0.38, px));
      }
      if (
        py < 0 ||
        balls.some((b) => Math.hypot(b.x - px, b.y - py) <= R * 1.36)
      )
        break;
      ctx.beginPath();
      ctx.arc(px, py, 2, 0, 7);
      ctx.fill();
    }
  }
  if (shot) {
    let g = ctx.createRadialGradient(
      shot.x - R * 0.1,
      shot.y - R * 0.1,
      0,
      shot.x,
      shot.y,
      R * 0.38,
    );
    g.addColorStop(0, "#fff3c9");
    g.addColorStop(0.45, "#e9bb65");
    g.addColorStop(1, "#8b5d2d");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(shot.x, shot.y, R * 0.38, 0, 7);
    ctx.fill();
  }
  if (t < flashUntil) {
    ctx.fillStyle = "#fff";
    ctx.font = "bold 17px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(flash, W / 2, H - R * 4);
  }
  if (active) requestDraw();
}
function pos(e) {
  let r = c.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}
c.addEventListener("pointerdown", (e) => {
  if (!e.isPrimary || e.button !== 0 || !active || shot) return;
  pointer = e.pointerId;
  c.setPointerCapture(pointer);
  aim = pos(e);
});
c.addEventListener("pointermove", (e) => {
  if (pointer === e.pointerId) aim = pos(e);
});
c.addEventListener("pointerup", (e) => {
  if (pointer !== e.pointerId) return;
  pointer = null;
  fire(pos(e));
});
for (const event of ["pointercancel", "lostpointercapture"]) {
  c.addEventListener(event, (e) => {
    if (pointer === e.pointerId) {
      pointer = null;
      aim = null;
    }
  });
}
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && active) {
    event.preventDefault();
    pause();
    return;
  }
  if (event.target !== c) return;
  if (event.code === "Space") {
    event.preventDefault();
    if (event.repeat) return;
    const x = W / 2,
      y = H - R * 1.6;
    if (active)
      fire({
        x: x + Math.cos(gunAngle) * 250,
        y: y + Math.sin(gunAngle) * 250,
      });
    else if (remaining !== null) resume();
    return;
  }
  if (!active || shot || !["ArrowLeft", "ArrowRight"].includes(event.key))
    return;
  event.preventDefault();
  const delta = event.key === "ArrowLeft" ? -0.045 : 0.045;
  gunAngle = Math.max(-Math.PI + 0.24, Math.min(-0.24, gunAngle + delta));
  aim = {
    x: W / 2 + Math.cos(gunAngle) * 250,
    y: H - R * 1.6 + Math.sin(gunAngle) * 250,
  };
});
$("difficulty").onchange = () => {
  limit = timings[$("difficulty").value];
  if (active || remaining !== null) start();
  else requestDraw();
};
$("start").onclick = () => (remaining === null ? start() : resume());
$("restart").onclick = start;
$("pause").onclick = () => (active ? pause() : resume());
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    pause();
    cancelAnimationFrame(frame);
    frame = 0;
  } else requestDraw();
});
window.addEventListener("pagehide", () => {
  pause();
  cancelAnimationFrame(frame);
  frame = 0;
});
if (typeof ResizeObserver === "function") new ResizeObserver(resize).observe(c);
else window.addEventListener("resize", resize);
resize();
stats();
requestDraw();
