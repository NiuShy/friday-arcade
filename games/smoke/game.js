(() => {
  const $ = (id) => document.getElementById(id),
    canvas = $("view"),
    c = canvas.getContext("2d"),
    { city, pack, types, gradient, glow, disc } = night;
  let w,
    h,
    u,
    bg,
    phase = "shop",
    index = 0,
    held = "",
    pressedAt = 0,
    charge = 0,
    burn = 0,
    ash = 0,
    heat = 0,
    puff = 0,
    smoke = [],
    flakes = [],
    kick = 0,
    last = 0,
    clock = 0,
    muted = false,
    audio,
    decoded,
    splash = 0;
  const live = self === top;
  const voices = new Map();
  function soundInit() {
    if (!live || muted || !window.AudioContext) return;
    if (!audio) {
      audio = new AudioContext();
      const bytes = Uint8Array.from(atob(smokeMP3), (ch) => ch.charCodeAt(0));
      decoded = audio.decodeAudioData(bytes.buffer).catch(() => null);
    }
    if (audio.state !== "running") audio.resume();
  }
  function quiet(name) {
    for (const [key, voice] of voices) {
      if (name && key !== name) continue;
      voices.delete(key);
      if (voice.source) {
        const now = audio.currentTime;
        voice.gain.gain.cancelScheduledValues(now);
        voice.gain.gain.setTargetAtTime(0, now, 0.012);
        voice.source.stop(now + 0.07);
      }
    }
  }
  async function play(name, depth = 1) {
    if (muted || !decoded) return;
    quiet(name);
    const voice = {};
    voices.set(name, voice);
    const buffer = await decoded;
    if (voices.get(name) !== voice || muted || !buffer) return;
    const [offset, length] = smokeCues[name],
      source = audio.createBufferSource(),
      gain = audio.createGain();
    Object.assign(voice, { source, gain });
    source.buffer = buffer;
    const rate = 0.975 + Math.random() * 0.05,
      now = audio.currentTime;
    source.playbackRate.value = rate;
    const duration = name === "breath" ? 0.58 + 1.8 * depth : length / rate;
    const volume = name === "breath" ? 0.55 + 0.44 * depth : 1;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.setValueAtTime(
      volume,
      now + duration * (name === "breath" ? 0.56 : 0.94),
    );
    gain.gain.linearRampToValueAtTime(0, now + duration);
    source.connect(gain).connect(audio.destination);
    source.onended = () => {
      if (voices.get(name) === voice) voices.delete(name);
      source.disconnect();
      gain.disconnect();
    };
    source.start(now, offset, length);
    source.stop(now + duration);
  }
  function info(t) {
    $("tip").textContent = t;
  }
  function ui() {
    const shop = phase === "shop",
      lit = phase === "lit";
    $("shop").hidden = !shop;
    document.querySelector("header").hidden = !shop;
    $("play").hidden = shop;
    $("reset").disabled = shop;
    $("light").hidden = phase !== "ready";
    $("inhale").hidden = $("tap").hidden = $("out").hidden = !lit;
    $("again").hidden = phase !== "end";
    $("brand").textContent = types[index][0];
    document.body.style.setProperty("--accent", types[index][2]);
    $("state").textContent =
      phase === "ready" ? "未点燃" : lit ? "燃烧中" : "已熄灭";
    info(
      phase === "ready"
        ? "按住点火键或空格，等火苗点燃烟头"
        : lit
          ? "按住吸烟，松开吐烟 · 点击烟身或按 A 弹灰"
          : "烟已熄灭，窗外还在下雨。",
    );
  }
  function reset(next = "shop") {
    quiet();
    held = "";
    splash = burn = ash = charge = heat = kick = puff = 0;
    smoke = [];
    flakes = [];
    phase = next;
    ui();
  }
  for (let i = 0; i < types.length; i++) {
    const btn = document.createElement("button");
    btn.append(pack(i));
    btn.setAttribute("aria-label", "取烟 · " + types[i][0]);
    btn.style.setProperty("--c", types[i][2]);
    btn.onclick = () => {
      soundInit();
      index = i;
      reset("ready");
    };
    $("packs").append(btn);
  }
  function hold() {
    if (held || !["ready", "lit"].includes(phase)) return;
    soundInit();
    held = phase;
    pressedAt = performance.now();
    if (phase === "ready") {
      play("strike");
      info("点火中…");
    } else {
      quiet("breath");
      play("draw");
      info("松开吐烟");
    }
  }
  function syncPress() {
    const elapsed = (performance.now() - pressedAt) / 1000;
    if (held === "ready") {
      charge = elapsed * 1.3;
      if (charge >= 1) {
        phase = "lit";
        heat = 1;
      }
    } else if (held === "lit") {
      const depth = Math.min(1, elapsed * 0.48);
      const delta = ((depth - puff) * 0.085) / 0.48;
      burn = Math.min(1, burn + delta);
      ash += delta;
      puff = depth;
    }
  }
  function release() {
    if (!held) return;
    syncPress();
    quiet("draw");
    if (held === "lit" && puff > 0) {
      for (let i = 0; i < Math.ceil(puff * 38); i++)
        smoke.push({
          x: w * 0.84,
          y: h * 0.48 + Math.random() * 40 * u,
          vx: -(135 + Math.random() * 220) * u,
          vy: (Math.random() * 98 - 85) * u,
          life: 2 + Math.random(),
          age: 0,
          size: 24 * u,
        });
      if (puff > 0.025) play("breath", puff);
    }
    held = "";
    puff = charge = 0;
    ui();
  }
  const angle = 0.3;
  function geom() {
    const len = Math.min(w * 0.83, h * 0.96),
      x =
        phase === "end"
          ? w * 0.45 + len * (0.99 - 0.72 * burn) - Math.min(w * 0.22, 110 * u)
          : w * 0.5 + len * 0.44,
      y = phase === "end" ? h * 0.711 : h * 0.56 - kick * 10 * u;
    const a = phase === "end" ? 0.018 : angle + kick * 0.1;
    const tip = len * (0.99 - 0.72 * burn);
    return {
      len,
      x,
      y,
      a,
      tip,
      tx: x - tip * Math.cos(a),
      ty: y - tip * Math.sin(a),
    };
  }
  function tap() {
    if (phase !== "lit") return;
    if (ash < 0.01) {
      info("烟灰还很短");
      return;
    }
    soundInit();
    play("flick");
    const { tx, ty } = geom();
    for (let i = 0; i < Math.ceil(ash * 180); i++)
      flakes.push({
        x: tx,
        y: ty + Math.random() * 10 * u,
        vx: (w * 0.45 - tx) * 0.58 + (Math.random() - 0.5) * 72 * u,
        vy: (Math.random() - 0.9) * 100 * u,
        stop: h * 0.695 + Math.random() * 14 * u,
        size: (1 + Math.random() * 4) * u,
      });
    ash = 0;
    kick = 1;
    info("烟灰落下了。");
    draw();
  }
  function finish() {
    if (phase !== "lit") return;
    quiet();
    held = "";
    puff = 0;
    ash = 0;
    splash = 1;
    phase = "end";
    heat = 0;
    kick = 0;
    ui();
    play("water");
  }
  for (const id of ["light", "inhale"]) {
    const b = $(id);
    b.onpointerdown = (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      hold();
    };
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = release;
    b.oncontextmenu = (e) => e.preventDefault();
  }
  $("tap").onclick = tap;
  $("out").onclick = finish;
  $("again").onclick = $("reset").onclick = () => reset();
  $("sound").onclick = () => {
    muted = !muted;
    quiet();
    $("sound").textContent = muted ? "音效 关" : "音效 开";
    soundInit();
  };
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" && ["ready", "lit"].includes(phase)) {
      e.preventDefault();
      if (!e.repeat) hold();
    }
    if (!e.repeat && e.code === "KeyA") tap();
  });
  window.addEventListener("keyup", (e) => {
    if (e.code === "Space") release();
  });
  window.addEventListener("blur", release);
  canvas.onclick = tap;
  $("play").onclick = (e) => {
    if (e.target === $("play")) tap();
  };
  function step(dt) {
    clock += dt;
    splash = Math.max(0, splash - dt / 1.55);
    kick = Math.max(0, kick - dt * 5);
    syncPress();
    if (charge >= 1 || puff >= 1) release();
    if (phase === "lit") {
      const active = held === "lit";
      if (!active) {
        burn += dt * 0.002;
        ash += dt * 0.002;
      }
      heat += (Number(active) - heat) * Math.min(1, dt * 6);
      if (burn >= 1) {
        burn = 1;
        finish();
      } else {
        const { tx, ty } = geom();
        if (Math.random() < dt * 33)
          smoke.push({
            x: tx,
            y: ty,
            vx: Math.sin(clock * 4) * 10 * u,
            vy: -45 * u,
            age: 0,
            size: 3 * u,
            life: 2.4,
          });
        if (ash > 0.19) tap();
      }
    }
    for (const p of smoke) {
      p.age += dt;
      p.x += (p.vx + Math.sin(p.age * 5 + clock * 2) * 14 * u) * dt;
      p.y += p.vy * dt;
      p.vy -= dt * 10 * u;
      p.vx *= Math.exp(-dt * 0.75);
    }
    smoke = smoke.filter((p) => p.age < p.life);
    for (const f of flakes)
      if (f.y < f.stop) {
        f.vy += dt * 550 * u;
        f.y = Math.min(f.stop, f.y + dt * f.vy);
        f.x += f.vx * dt;
      }
  }
  function rect(x, y, a, b, color) {
    c.fillStyle = color;
    c.fillRect(x, y, a, b);
  }
  function oval(x, y, a, b, fill) {
    c.beginPath();
    c.ellipse(x, y, a, b, 0, 0, Math.PI * 2);
    c.fillStyle = fill;
    c.fill();
  }
  function tray() {
    const x = w * 0.45,
      y = h * 0.71,
      r = Math.min(w * 0.39, 198 * u);
    oval(x, y + 18 * u, r * 1.03, 22 * u, "#0009");
    const rim = gradient(
      c,
      x - r,
      y,
      x + r,
      y,
      "#1c435d",
      "#78beca",
      "#222740",
      "#633e70",
      "#ef95bd",
      "#312247",
    );
    oval(x, y + 7 * u, r, 30 * u, rim);
    oval(x, y - 5 * u, r, 30 * u, rim);
    oval(x, y - 6 * u, r - 10 * u, 25 * u, "#17182c");
    const water = gradient(
      c,
      x - r,
      y,
      x + r,
      y,
      "#162637",
      "#327585",
      "#213449",
      "#64476a",
    );
    oval(x, y + u, r - 18 * u, 18 * u, water);
    if (splash > 0) {
      const cx = geom().tx,
        cy = geom().ty;
      c.save();
      c.beginPath();
      c.ellipse(x, y + u, r - 18 * u, 18 * u, 0, 0, Math.PI * 2);
      c.clip();
      c.strokeStyle = "#b5ffff";
      c.globalAlpha = 0.8 * splash;
      for (let i = 0; i < 3; i++) {
        const radius = (1 - splash - i * 0.13) * 110 * u;
        if (radius > 0) {
          c.beginPath();
          c.ellipse(cx, cy, radius, radius * 0.22, 0, 0, Math.PI * 2);
          c.stroke();
        }
      }
      c.restore();
      for (let i = 0; i < 10; i++) {
        const t = (1 - splash) * 4 - i * 0.026;
        if (t > 0 && t < 1)
          disc(
            c,
            cx + Math.sin(i * 47) * t * 65 * u,
            cy - t * (1 - t) * (65 + i * 12) * u,
            1.6 * u,
            "#a8ebff",
          );
      }
    }
    for (const f of flakes) rect(f.x, f.y, f.size, f.size * 0.7, "#b8b2b2");
  }
  function lighter(x, y) {
    c.save();
    c.translate(x, y);
    c.scale(u, u);
    const metal = gradient(
      c,
      -26,
      0,
      26,
      0,
      "#445374",
      "#c8d8ed",
      "#5c627e",
      "#f4bacb",
      "#392743",
    );
    rect(-25, 38, 50, 35, metal);
    rect(
      -29,
      68,
      58,
      87,
      gradient(c, -29, 0, 29, 0, "#2a2746", "#825279", "#3b2551", "#18172e"),
    );
    rect(-28, 74, 56, 2, "#f67fae");
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 2; i++)
        disc(c, -16 + j * 11, 48 + i * 10, 3, "#292033");
    if (held === "ready") {
      glow(c, 0, 24, 65, "#ff9829b5");
      const top = -19 + Math.sin(clock * 27) * 6;
      c.beginPath();
      c.moveTo(0, top);
      c.bezierCurveTo(5, 13, 26, 40, 0, 41);
      c.bezierCurveTo(-18, 40, -8, 13, 0, top);
      c.fillStyle = gradient(
        c,
        0,
        top,
        0,
        41,
        "#ff5139",
        "#ffde6c",
        "#ffffdf",
        "#61baff",
      );
      c.fill();
    }
    c.restore();
  }
  function cigarette() {
    const { x, y, a, len, tip, tx, ty } = geom(),
      r = 12 * u,
      filter = len * 0.25,
      L = -tip;
    const [name, en, accent, bg, paper] = types[index];
    if (phase === "ready") lighter(tx, ty + 4 * u);
    c.save();
    c.translate(x, y);
    c.rotate(a);
    const shade = gradient(
      c,
      0,
      -r,
      0,
      r,
      "#1a163c55",
      "#ffffff85",
      "#ffffff02",
      "#130c3699",
    );
    rect(L, -r, tip - filter, 2 * r, paper);
    rect(
      -filter,
      -r,
      filter,
      2 * r,
      index === 0 ? "#97dbcf" : index === 2 ? "#181728" : "#bd7741",
    );
    for (let i = 0; i < 250; i++)
      rect(
        -((i * 131.37) % tip),
        ((i * 33.81) % (r * 2)) - r,
        1.5 * u,
        1 * u,
        "#4e2b412e",
      );
    rect(-filter, -r, 5 * u, 2 * r, accent);
    rect(-filter + 7 * u, -r, 2 * u, 2 * r, bg);
    rect(L, -r, tip, 2 * r, shade);
    oval(0, 0, r * 0.4, r, "#805346");
    oval(0, 0, r * 0.29, r * 0.85, "#efd6ab");
    if (tip - filter > 90 * u) {
      c.font = "bold " + 9 * u + "px monospace";
      c.fillStyle = index === 2 ? accent : bg;
      c.fillText(en, -filter - 70 * u, 3 * u);
    }
    if (phase !== "ready") {
      const alen = Math.min(len * ash * 0.75, 48 * u);
      rect(L - alen, -r, alen, r * 2, "#8a858d");
      for (let i = 0; i < alen; i += 2)
        rect(L - i, -r + Math.sin(i) * 2, 1.5, r * 1.9, "#403b48a0");
      rect(L - alen, -r, alen, r * 2, shade);
      rect(L, -r, 5 * u, 2 * r, phase === "end" ? "#302a36" : "#ed5426");
      if (phase === "lit") {
        glow(c, L, 0, (30 + heat * 38) * u, "#ff5f1799");
        for (let j = 0; j < 38; j++)
          disc(
            c,
            L + Math.sin(j * 18) * 4 * u,
            Math.sin(j * 41) * r,
            (1 + heat) * u,
            j % 2 ? "#ff9b29" : "#fff38a",
          );
      }
    }
    c.restore();
  }
  function draw() {
    c.drawImage(bg, 0, 0, w, h);
    c.lineWidth = 1;
    c.strokeStyle = "#b8dcff40";
    c.beginPath();
    for (let j = 0; j < 170; j++) {
      const x = (j * 173.65 - ((clock * 47) % w) + w) % w,
        y = (j * j * 51 + clock * 420) % (h * 0.72);
      c.moveTo(x, y);
      c.lineTo(x - 1, y + 10);
    }
    c.stroke();
    if (phase === "shop") {
      rect(0, 0, w, h, "#100b243e");
      return;
    }
    tray();
    cigarette();
    for (const p of smoke) {
      c.globalAlpha = (p.size > 10 * u ? 0.24 : 0.085) * (1 - p.age / p.life);
      glow(c, p.x, p.y, p.size + p.age * 25 * u, "#e6ebfaee");
    }
    c.globalAlpha = 1;
    const meter =
      phase === "ready" ? charge : held ? puff : phase === "lit" ? 1 - burn : 0;
    document.querySelector(".meter i").style.width = meter * 100 + "%";
    if (phase === "lit")
      $("state").textContent =
        "剩余 " +
        Math.ceil((1 - burn) * 100) +
        "%　灰 " +
        Math.floor(ash * 100) +
        " mm";
  }
  function resize() {
    const d = Math.min(devicePixelRatio, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    u = Math.min(w / 580, h / 510);
    canvas.width = w * d;
    canvas.height = h * d;
    c.setTransform(d, 0, 0, d, 0, 0);
    bg = city(w, h);
    draw();
  }
  function loop(t) {
    if (t - last >= 1000 / 55) {
      step(Math.min(0.06, (t - last) / 1000));
      draw();
      last = t;
    }
    requestAnimationFrame(loop);
  }
  resize();
  new ResizeObserver(resize).observe(canvas);
  if (live) requestAnimationFrame(loop);
})();
