/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.82 */
"use strict";
(() => {
  const $ = (id) => document.getElementById(id),
    canvas = $("board"),
    ctx = canvas.getContext("2d"),
    N = 12,
    C = 40;
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
    fmt = (n) => String(n).replace(".", ",");
  let trail = [],
    moving = false,
    pending = null,
    wallPending = false,
    wallReset = false,
    phase = 0;
  let turns = [];
  let snake,
    dir,
    foods,
    question,
    score = 0,
    lives = 3,
    combo = 0,
    level = 0,
    correct = 0,
    errors = [],
    state = "idle",
    frame = null,
    previous = [],
    lastStep = 0,
    period = 230;
  const key = "zvezda.numberSnake.best.v1";
  let best = 0;
  try {
    best = Math.max(0, Number(localStorage.getItem(key)) || 0);
  } catch {}
  window.addEventListener("storage", (event) => {
    if (event.key !== key) return;
    best = Math.max(best, Number(event.newValue) || 0);
    hud();
  });
  function task(l) {
    let a = rand(2, 12),
      b = rand(2, 12),
      q,
      v;
    if (l === 4) l = rand(0, 3);
    switch (l) {
      case 0:
        q = `${a} + ${b}`;
        v = a + b;
        break;
      case 1:
        a += b;
        q = `${a} − ${b}`;
        v = a - b;
        break;
      case 2:
        q = `${a} × ${b}`;
        v = a * b;
        break;
      case 3:
        q = `${a * b} ÷ ${b}`;
        v = a;
        break;
      case 5:
        a = rand(-15, 15);
        b = rand(1, 15);
        q = `(${a}) − ${b}`;
        v = a - b;
        break;
      case 6:
        q = `${fmt(a / 10)} + ${fmt(b / 10)}`;
        v = (a + b) / 10;
        break;
      default:
        a = rand(2, 12);
        if (rand(0, 1)) {
          q = `${a}²`;
          v = a * a;
        } else {
          q = `√${a * a}`;
          v = a;
        }
    }
    return { q, v };
  }
  function same(a, b) {
    return a.x === b.x && a.y === b.y;
  }
  function spawn() {
    question = task(level);
    const vals = [question.v],
      offsets = Array.from({ length: 12 }, (_, i) => (i < 6 ? i - 6 : i - 5));
    const step = level === 6 ? 0.1 : 1;
    while (vals.length < 4) {
      const offset = offsets.splice(rand(0, offsets.length - 1), 1)[0];
      vals.push(Math.round((question.v + offset * step) * 10) / 10);
    }
    let free = [];
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++)
        if (!snake.some((s) => same(s, { x, y }))) free.push({ x, y });
    foods = [];
    if (free.length < 4) {
      finish("Поле заполнено!");
      return;
    }
    // Give the player time to turn before any newly spawned answer can collide.
    const head = snake[0];
    const distant = free.filter(
      (p) => Math.abs(p.x - head.x) + Math.abs(p.y - head.y) > 2,
    );
    const cells = distant.length >= vals.length ? distant : free;
    for (const v of vals) {
      const p = cells.splice(rand(0, cells.length - 1), 1)[0];
      foods.push({ ...p, v });
    }
    $("question").textContent = question.q + " = ?";
  }
  function resetSnake() {
    pending = null;
    wallPending = false;
    wallReset = false;
    phase = 0;
    snake = [
      { x: 5, y: 6 },
      { x: 4, y: 6 },
      { x: 3, y: 6 },
    ];
    dir = { x: 1, y: 0 };
    turns = [];
    previous = snake.map((p) => ({ ...p }));
    trail = [...previous, { x: 2, y: 6 }, { x: 1, y: 6 }];
    moving = false;
    spawn();
  }
  function hud() {
    $("score").textContent = score;
    $("lives").textContent = "♥".repeat(lives) + "♡".repeat(3 - lives);
    $("lives").setAttribute("aria-label", `Жизни: ${lives} из 3`);
    $("combo").textContent = combo;
    $("best").textContent = best;
    $("level").selectedIndex = level;
  }
  const r = 0.32;
  function sample(d) {
    d = Math.max(0, Math.min(trail.length - 1, d));
    let k = Math.round(d),
      u = d - k,
      p = trail[k],
      a = trail[k - 1],
      b = trail[k + 1];
    if (a && b && Math.abs(u) < r) {
      let t = (u + r) / (2 * r),
        x0 = p.x + (a.x - p.x) * r,
        y0 = p.y + (a.y - p.y) * r,
        x2 = p.x + (b.x - p.x) * r,
        y2 = p.y + (b.y - p.y) * r;
      return {
        x: ((1 - t) ** 2 * x0 + 2 * t * (1 - t) * p.x + t * t * x2) * C + 20,
        y: ((1 - t) ** 2 * y0 + 2 * t * (1 - t) * p.y + t * t * y2) * C + 20,
      };
    }
    let i = Math.floor(d),
      j = Math.min(i + 1, trail.length - 1),
      f = d - i;
    return {
      x: (trail[i].x + (trail[j].x - trail[i].x) * f) * C + 20,
      y: (trail[i].y + (trail[j].y - trail[i].y) * f) * C + 20,
    };
  }
  function headAt(alpha) {
    return sample(moving ? 1 - alpha + r : r);
  }
  function draw(alpha = 1) {
    ctx.fillStyle = "#231b39";
    ctx.fillRect(0, 0, 480, 480);
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(145,170,205,0.12)";
    ctx.beginPath();
    for (let i = 1; i < N; i++) {
      ctx.moveTo(i * C + 0.5, 0);
      ctx.lineTo(i * C + 0.5, 480);
      ctx.moveTo(0, i * C + 0.5);
      ctx.lineTo(480, i * C + 0.5);
    }
    ctx.stroke();
    for (const f of foods || []) {
      ctx.fillStyle = "#4c4479";
      ctx.beginPath();
      ctx.arc(f.x * C + 20, f.y * C + 20, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "bold 15px system-ui";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(fmt(f.v), f.x * C + 20, f.y * C + 20);
    } // Sample a fixed, rounded centreline, rather than morphing individual body segments.
    if (trail.length) {
      let d = moving ? 1 - alpha + r : r;
      let length = snake.length - 1;
      if (moving && snake.length > previous.length) length -= 1 - alpha;
      const h = headAt(alpha),
        behind = sample(d + 0.025);
      ctx.strokeStyle = "#64c9a8";
      ctx.lineWidth = 29;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(h.x, h.y);
      let count = Math.max(1, Math.ceil(length * 24));
      for (let i = 1; i <= count; i++) {
        let p = sample(d + (length * i) / count);
        ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.rotate(Math.atan2(h.y - behind.y, h.x - behind.x));
      ctx.fillStyle = "#b2f7c8";
      ctx.beginPath();
      ctx.ellipse(0, 0, 19, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#10251e";
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(7, side * 7, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = null;
  }
  function contact(alpha) {
    if (wallPending) {
      const h = headAt(alpha),
        b = sample((moving ? 1 - alpha + r : r) + 0.025),
        angle = Math.atan2(h.y - b.y, h.x - b.x),
        rx = Math.hypot(19 * Math.cos(angle), 17 * Math.sin(angle)),
        ry = Math.hypot(19 * Math.sin(angle), 17 * Math.cos(angle));
      if (
        h.x - rx <= 0 ||
        h.x + rx >= 480 ||
        h.y - ry <= 0 ||
        h.y + ry >= 480
      ) {
        wallPending = false;
        phase = alpha;
        draw(alpha);
        lives--;
        combo = 0;
        $("status").textContent = "Столкновение со стеной! −1 жизнь";
        hud();
        if (!lives) {
          finish("Игра окончена");
          return;
        }
        wallReset = true;
        pause("Продолжим?");
        return;
      }
    }
    if (!pending) return;
    const h = headAt(alpha),
      f = pending;
    if (Math.hypot(h.x - (f.x * C + 20), h.y - (f.y * C + 20)) > 34) return;
    pending = null;
    consume(f);
  }
  function animate(now) {
    if (state !== "running") return;
    if (now - lastStep >= period) {
      contact(1);
      if (state !== "running") return;
      previous = snake.map((p) => ({ ...p }));
      lastStep += period;
      period = Math.max(105, 230 - level * 15);
      if (now - lastStep > period) lastStep = now;
      tick();
    }
    if (state !== "running") return;
    phase = Math.min(1, (now - lastStep) / period);
    contact(phase);
    if (state !== "running") return;
    draw(phase);
    frame = requestAnimationFrame(animate);
  }
  function run() {
    stop();
    if (wallReset) {
      resetSnake();
      draw();
    }
    state = "running";
    $("overlay").hidden = true;
    $("pause").textContent = "Пауза";
    $("pause").disabled = false;
    canvas.focus({ preventScroll: true });
    period = Math.max(105, 230 - level * 15);
    lastStep = performance.now() - phase * period;
    frame = requestAnimationFrame(animate);
  }
  function finish(msg) {
    stop();
    state = "over";
    $("pause").disabled = true;
    $("pause").textContent = "Пауза";
    $("message").textContent = msg;
    $("start").textContent = "Играть снова";
    $("overlay").hidden = false;
    $("review").hidden = !errors.length;
    $("errors").replaceChildren(
      ...errors.map((e) => {
        let li = document.createElement("li");
        li.textContent = e;
        return li;
      }),
    );
    hud();
    draw(phase);
  }
  function lose(msg) {
    lives--;
    combo = 0;
    $("status").textContent = msg;
    hud();
    if (!lives) {
      finish("Игра окончена");
      return;
    }
    resetSnake();
    draw();
    if (state === "running") pause("Продолжим?");
  }
  function tick() {
    if (state !== "running") return;
    dir = turns.shift() || dir;
    let h = { x: snake[0].x + dir.x, y: snake[0].y + dir.y },
      f = foods.find((p) => same(p, h)),
      good = f && f.v === question.v;
    if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N) {
      trail.unshift(h);
      trail = trail.slice(0, snake.length + 3);
      moving = true;
      wallPending = true;
      pending = null;
      return;
    }
    if (snake.slice(0, good ? snake.length : -1).some((p) => same(p, h))) {
      lose("Столкновение! −1 жизнь");
      return;
    }
    snake.unshift(h);
    trail.unshift(h);
    trail = trail.slice(0, snake.length + 3);
    moving = true;
    pending = f || null;
    if (!good) snake.pop();
    hud();
  }
  function consume(f) {
    if (f.v !== question.v) {
      errors.push(`${question.q} = ${fmt(question.v)} (выбрано ${fmt(f.v)})`);
      lose("Неверный ответ. −1 жизнь");
      return;
    }
    combo++;
    correct++;
    score += 10 + (combo % 5 === 0 ? 25 : 0);
    if (score > best) {
      best = score;
      try {
        best = Math.max(best, Number(localStorage.getItem(key)) || 0);
        localStorage.setItem(key, String(best));
      } catch {}
    }
    $("status").textContent =
      combo % 5 === 0 ? "Комбо! +25 бонусных очков" : "Верно! +10 очков";
    if (correct === 5 && level < 7) {
      level++;
      correct = 0;
      $("status").textContent = "Новый уровень!";
    }
    spawn();
    hud();
  }

  function start() {
    stop();
    level = $("level").selectedIndex;
    score = combo = correct = 0;
    lives = 3;
    errors = [];
    $("review").hidden = true;
    $("status").textContent = "Собери правильный ответ";
    resetSnake();
    hud();
    draw();
    run();
  }
  function pause(msg = "Пауза") {
    if (state !== "running") return;
    stop();
    state = "paused";
    $("message").textContent = msg;
    $("start").textContent = "Продолжить";
    $("overlay").hidden = false;
    $("pause").textContent = "Продолжить";
  }
  function turn(x, y) {
    if (state !== "running" || turns.length >= 2) return;
    const last = turns[turns.length - 1] || dir;
    if ((x === last.x && y === last.y) || (x === -last.x && y === -last.y))
      return;
    turns.push({ x, y });
  }
  $("start").onclick = () => (state === "paused" ? run() : start());
  $("restart").onclick = start;
  $("closeReview").onclick = () => {
    $("review").hidden = true;
    $("restart").focus();
  };
  for (const button of document.querySelectorAll("[data-direction]")) {
    button.addEventListener("click", () => {
      turn(...button.dataset.direction.split(",").map(Number));
      if (state === "running") canvas.focus({ preventScroll: true });
    });
  }
  $("pause").onclick = () =>
    state === "running" ? pause() : state === "paused" ? run() : null;
  $("level").onchange = () => {
    if (state === "running" || state === "paused") start();
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state === "running") {
      e.preventDefault();
      pause();
      return;
    }
    if (e.target.matches("select,button,input,summary")) return;
    let d = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      w: [0, -1],
      s: [0, 1],
      a: [-1, 0],
      d: [1, 0],
    }[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (d && state === "running") {
      e.preventDefault();
      turn(...d);
    } else if (
      e.code === "Space" &&
      (state === "running" || state === "paused")
    ) {
      e.preventDefault();
      state === "running" ? pause() : run();
    }
  });
  let touch;
  canvas.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0 || state !== "running") return;
    touch = { id: e.pointerId, x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (touch?.id !== e.pointerId) return;
    const x = e.clientX - touch.x,
      y = e.clientY - touch.y;
    if (Math.max(Math.abs(x), Math.abs(y)) < 14) return;
    touch.x = e.clientX;
    touch.y = e.clientY;
    if (Math.abs(x) > Math.abs(y)) turn(Math.sign(x), 0);
    else turn(0, Math.sign(y));
  });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) {
    canvas.addEventListener(event, (e) => {
      if (touch?.id === e.pointerId) touch = null;
    });
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      touch = null;
      pause();
    }
  });
  window.addEventListener("pagehide", stop);
  if (typeof ResizeObserver === "function") {
    new ResizeObserver(() => {
      const px = Math.round(
        canvas.getBoundingClientRect().width *
          Math.min(devicePixelRatio || 1, 3),
      );
      if (!px || canvas.width === px) return;
      canvas.width = canvas.height = px;
      ctx.setTransform(px / 480, 0, 0, px / 480, 0, 0);
      draw(phase);
    }).observe(canvas);
  }
  resetSnake();
  hud();
  draw();
})();
