(() => {
  const $ = (id) => document.getElementById(id),
    canvas = document.querySelector("canvas"),
    ctx = canvas.getContext("2d"),
    TAU = 2 * Math.PI;
  const lime = "#b6ff40",
    cyan = "#51fbff",
    pink = "#ff4284",
    purple = "#c684ff",
    gold = "#ffb431";
  let w,
    h,
    mode = "intro",
    time = 0,
    hero,
    enemies,
    shots,
    gems,
    sparks,
    spawn,
    fire,
    heat,
    undo,
    ring,
    score,
    xp,
    need,
    level,
    bossSent,
    offers,
    stick,
    muted = false,
    audio,
    keys = new Set(),
    last = 0;
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const clamp = (a, b, x) => Math.min(b, Math.max(a, x));
  function resize() {
    const width = canvas.clientWidth,
      height = canvas.clientHeight,
      scale = Math.min(width / 480, height / 580);
    const oldW = w,
      oldH = h;
    w = width / scale;
    h = height / scale;
    if (hero)
      for (const p of [hero, ...enemies, ...shots, ...gems, ...sparks]) {
        p.x *= w / oldW;
        p.y *= h / oldH;
      }
    stick = null;
    const d = Math.min(devicePixelRatio, 2);
    canvas.width = width * d;
    canvas.height = height * d;
    ctx.setTransform(d * scale, 0, 0, d * scale, 0, 0);
    draw();
  }
  function rect(x, y, a, b, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, a, b);
  }
  function circle(x, y, r, color, stroke = 0) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    if (stroke) {
      ctx.lineWidth = stroke;
      ctx.strokeStyle = color;
      ctx.stroke();
    } else {
      ctx.fillStyle = color;
      ctx.fill();
    }
  }
  function glow(x, y, r, c) {
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, c);
    grad.addColorStop(1, c.slice(0, 7) + "00");
    rect(x - r, y - r, r * 2, r * 2, grad);
  }
  function sprite(rows, palette) {
    const s = document.createElement("canvas");
    s.width = rows[0].length;
    s.height = rows.length;
    const g = s.getContext("2d");
    rows.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        if (palette[ch]) {
          g.fillStyle = palette[ch];
          g.fillRect(x, y, 1, 1);
        }
      }),
    );
    return s;
  }
  const coder = sprite(
    [
      "      lllllll     ",
      "    llgggggggll   ",
      "   lgggxxxxxxxgl  ",
      "  lggxxbbbbbbbxxl ",
      "  lgxbppppbbpbbxl ",
      " lggxbbbbxbbxxxxgl",
      " lgxxbbxxffxffxxgl",
      " clxxxffffffffffxc",
      " ccxcccccxcccccxxc",
      " ccxcwwcxxxwwccxxc",
      " clxxxxxfffxxxxxgc",
      "  lgxxfffxffffxxl ",
      "  lgggxxxxxxxgggl ",
      " lgllbbbbbbbbbbbl ",
      " lgfxbppppppppbxfl",
      "  xxxbpppwwpppbxx ",
      "   xxbpppccpppbx  ",
      "   ccccccccccccc  ",
      "   xbbbx  xbbbx   ",
      "  lllllx  xlllll  ",
    ],
    {
      x: "#070c24",
      g: "#209665",
      l: lime,
      b: "#293169",
      p: "#535dab",
      f: "#ffb880",
      c: cyan,
      w: "#ffffff",
    },
  );
  function bugSprite(color, shadow) {
    return sprite(
      [
        "  a       a  ",
        "   a     a   ",
        "   aaaaaaa   ",
        "a abbbbbbb a ",
        " aabxbbbxbaa ",
        "  abwwbwwba  ",
        "aaabxxbxxbaaa",
        "  abbbbbbba  ",
        " aabbaaabbaa ",
        "a  aaaaaaa  a",
        "  aa     aa  ",
        "  a       a  ",
      ],
      { a: color, b: shadow, x: "#190e30", w: "#fff6bb" },
    );
  }
  const bugs = [
    bugSprite(pink, "#b21658"),
    bugSprite(gold, "#e85a1d"),
    bugSprite(purple, "#6945ce"),
  ];
  function icon(img, x, y, size) {
    ctx.imageSmoothingEnabled = false;
    let height = (size * img.height) / img.width;
    ctx.drawImage(img, x - size / 2, y - height / 2, size, height);
  }
  function crystal(x, y, r) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4);
    rect(-r, -r, r * 2, r * 2, cyan);
    rect(-r * 0.6, -r * 0.6, r * 1.2, r * 1.2, "#148cc7");
    rect(-r * 0.6, -r * 0.6, r, r, "white");
    ctx.restore();
  }
  function beam(x, y, angle, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    rect(-28 * s, -3 * s, 29 * s, 6 * s, "#29fff634");
    rect(-14 * s, -2 * s, 18 * s, 4 * s, cyan);
    rect(-5 * s, -s, 10 * s, 2 * s, "white");
    ctx.restore();
  }
  function backdrop() {
    rect(0, 0, w, h, "#080e23");
    glow(w * 0.5, h * 0.5, w * 0.6, "#25388770");
    for (let x = (w / 2) % 44; x < w; x += 44) rect(x, 0, 1, h, "#43598935");
    for (let y = (h / 2) % 44; y < h; y += 44) rect(0, y, w, 1, "#43598935");
    for (let i = 1; i < 90; i++) {
      const x = (i * 347.2) % w,
        y = (i * i * 39.8) % h;
      rect(x, y, 3, 3, i % 3 ? "#475ba3" : "#397597");
      if (i % 5 === 0) {
        rect(x - 4, y + 1, 11, 1, cyan);
        rect(x + 1, y - 4, 1, 11, cyan);
      }
    }
  }
  function cover() {
    const s = Math.min(w / 770, h / 570),
      x = w * 0.5,
      y = h * 0.563;
    for (const [a, b, k, t] of [
      [0.08, 0.14, 53, 0],
      [0.23, 0.39, 38, 2],
      [0.08, 0.65, 67, 1],
      [0.09, 0.81, 42, 0],
      [0.92, 0.26, 56, 2],
      [0.79, 0.48, 45, 1],
      [0.93, 0.7, 64, 0],
      [0.91, 0.82, 34, 2],
      [0.04, 0.43, 29, 0],
      [0.87, 0.08, 25, 1],
    ]) {
      const u = a * w,
        v = b * h;
      glow(u, v, 82 * s, [pink, gold, purple][t] + "44");
      icon(bugs[t], u, v, k * s);
    }
    for (const [a, b] of [
      [0.29, 0.64],
      [0.79, 0.12],
      [0.67, 0.65],
      [0.15, 0.48],
      [0.88, 0.54],
      [0.25, 0.09],
      [0.21, 0.7],
      [0.74, 0.75],
    ])
      crystal(w * a, h * b, 7 * s);
    glow(x, y, 155 * s, "#26ffe553");
    for (let i = 0; i < 12; i++) {
      const angle = (TAU * i) / 12;
      beam(
        x + Math.cos(angle) * (104 + (i % 2) * 40) * s,
        y + Math.sin(angle) * (104 + (i % 2) * 40) * s,
        angle,
        s,
      );
    }
    circle(x, y, 77 * s, cyan + "55", 2);
    icon(coder, x, y, 104 * s);
  }
  function draw() {
    backdrop();
    if (mode === "intro") return cover();
    for (const g of gems) crystal(g.x, g.y, 5);
    for (const p of shots) beam(p.x, p.y, p.a, 0.86);
    for (const e of enemies) {
      if (e.boss) {
        glow(e.x, e.y, 96, "#ff428477");
        rect(e.x - 44, e.y - 57, 88, 6, "#42204f");
        rect(e.x - 44, e.y - 57, (88 * e.hp) / e.max, 6, pink);
      }
      icon(bugs[e.type], e.x, e.y + Math.sin(time * 8 + e.x) * 1.5, e.r * 2.3);
    }
    for (const p of sparks) rect(p.x, p.y, 5, 5, p.color);
    if (undo > 11.5) circle(hero.x, hero.y, 210 * (12 - undo) * 2, cyan, 3);
    for (const p of shields()) {
      circle(p.x, p.y, 11, lime, 3);
      rect(p.x - 4, p.y - 4, 8, 8, lime);
    }
    if (hero.inv > 0) circle(hero.x, hero.y, 28, "#ff669999", 3);
    icon(coder, hero.x, hero.y, 40);
    if (stick) {
      circle(stick.x, stick.y, 46, "#ffffff44", 3);
      circle(stick.x + stick.dx * 40, stick.y + stick.dy * 40, 17, "#ffffff88");
    }
  }
  function tone(freq, len = 0.09) {
    if (!audio || muted) return;
    const o = audio.createOscillator(),
      g = audio.createGain();
    o.type = "triangle";
    o.frequency.value = freq;
    g.gain.value = 0.11;
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + len);
    o.connect(g).connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + len);
  }
  function start() {
    if (!audio && window.AudioContext) audio = new AudioContext();
    audio?.resume();
    hero = {
      x: w / 2,
      y: h / 2,
      hp: 6,
      inv: 0,
      power: 1,
      rate: 0.37,
      count: 1,
      speed: 195,
      magnet: 95,
    };
    enemies = [];
    shots = [];
    sparks = [];
    gems = [];
    time = spawn = fire = heat = undo = ring = xp = score = 0;
    level = 1;
    need = 5;
    bossSent = false;
    $("intro").hidden = true;
    for (let i = 0; i < 6; i++) addBug((i * TAU) / 6, Math.min(w, h) * 0.48);
    resume();
    tone(540);
  }
  function hud() {
    $("hp").innerHTML = Array.from(
      { length: 6 },
      (_, i) => '<i class="' + (i < (hero?.hp ?? 6) ? "on" : "") + '"></i>',
    ).join("");
    $("score").textContent = String(score || 0).padStart(4, "0");
    $("level").textContent = "LV. " + (level || 1);
    $("xp").style.width = (hero ? (100 * xp) / need : 0) + "%";
    if (hero)
      $("loadout").textContent =
        "AI 补全枪 ×" + hero.count + (ring ? " · 单测 ×" + ring : "");
  }
  function resume() {
    mode = "play";
    $("modal").hidden = true;
    $("pause").disabled = false;
    $("pause").textContent = "暂停";
    last = performance.now();
    hud();
    draw();
  }
  function modal(state, tag, title, desc, actions) {
    mode = state;
    stick = null;
    keys.clear();
    $("pause").disabled = state !== "pause";
    $("pause").textContent = state === "pause" ? "继续" : "暂停";
    $("undo").disabled = true;
    $("modal").hidden = false;
    $("tag").textContent = tag;
    document.querySelector("h2").textContent = title;
    $("desc").textContent = desc;
    $("options").replaceChildren(
      ...actions.map(([name, callback, details], i) => {
        const b = document.createElement("button");
        b.className = details ? "choice" : "primary";
        b.textContent = details ? i + 1 + "　" + name : name;
        if (details) {
          const d = document.createElement("small");
          d.textContent = details;
          b.append(d);
        }
        b.onclick = callback;
        return b;
      }),
    );
  }
  function pause() {
    if (mode === "play")
      modal("pause", "PAUSED", "已暂停", "拖动移动，拾取蓝色晶体升级。", [
        ["继续生存", resume],
      ]);
    else if (mode === "pause") resume();
  }
  function end(win) {
    hud();
    tone(win ? 940 : 92, 0.65);
    modal(
      "end",
      win ? "DEPLOYED" : "BUILD FAILED",
      win ? "上线成功！" : "系统崩溃了",
      "存活 " +
        Math.floor(time) +
        " 秒　·　修复 " +
        score +
        " 个 Bug　·　等级 " +
        level,
      [["↻　再来一局", start]],
    );
  }
  const upgrades = [
    ["并行开发", "每轮多发 1 枚子弹", () => hero.count++, () => hero.count < 5],
    ["单元测试", "增加 1 个环绕护盾", () => ring++, () => ring < 5],
    [
      "热修复",
      "恢复 2 格稳定性",
      () => (hero.hp = Math.min(6, hero.hp + 2)),
      () => hero.hp < 6,
    ],
    ["深度思考", "每发伤害 +1", () => hero.power++],
    ["极速生成", "射击间隔缩短 20%", () => (hero.rate *= 0.8)],
    ["自动合并", "拾取范围 +80", () => (hero.magnet += 80)],
    ["敏捷开发", "移动速度 +35", () => (hero.speed += 35)],
  ];
  function upgrade() {
    xp -= need;
    level++;
    need += 3;
    hud();
    tone(825, 0.25);
    const pool = upgrades.filter((u) => !u[3] || u[3]());
    offers = Array.from({ length: 3 }, () => {
      const [name, text, fn] = pool.splice(
        Math.floor(Math.random() * pool.length),
        1,
      )[0];
      return [
        name,
        () => {
          fn();
          resume();
        },
        text,
      ];
    });
    modal(
      "upgrade",
      "LEVEL UP  /  " + level,
      "选择一项升级",
      "战斗已暂停，点击或按 1 / 2 / 3",
      offers,
    );
  }
  function addBug(a = Math.random() * TAU, r, boss = false) {
    const dx = Math.cos(a),
      dy = Math.sin(a);
    const dist =
      r ??
      Math.min(
        ((dx > 0 ? w : 0) - hero.x) / dx,
        ((dy > 0 ? h : 0) - hero.y) / dy,
      ) + 30;
    const type = boss
      ? 0
      : time > 25 && Math.random() < 0.21
        ? 2
        : time > 10 && Math.random() < 0.3
          ? 1
          : 0;
    const hp = boss ? 85 : [1, 1, 4][type] + Math.floor(time / 38);
    enemies.push({
      x: hero.x + dx * dist,
      y: hero.y + dy * dist,
      r: boss ? 40 : [14, 11, 19][type],
      hp,
      max: hp,
      boss,
      type,
      speed: boss ? 83 : [48, 93, 34][type] + time * 0.53,
      hit: 0,
    });
  }
  function burst(e, color) {
    for (let i = 0; i < 7; i++)
      sparks.push({
        x: e.x,
        y: e.y,
        vx: Math.random() * 220 - 110,
        vy: Math.random() * 220 - 110,
        life: 0.3,
        color,
      });
  }
  function damage(e, amt) {
    if (e.hp <= 0) return;
    e.hp -= amt;
    if (e.hp > 0) return;
    score++;
    burst(e, [pink, gold, purple][e.type]);
    gems.push({
      x: clamp(10, w - 10, e.x),
      y: clamp(10, h - 10, e.y),
      value: e.boss ? 15 : e.type === 2 ? 2 : 1,
    });
    hud();
  }
  function rollback() {
    if (mode !== "play" || undo > 0) return;
    undo = 12;
    hero.inv = 1;
    bulletClear();
    tone(165, 0.35);
  }
  function bulletClear() {
    for (const e of enemies)
      if (distance(hero, e) < 210) damage(e, e.boss ? 25 : 100);
  }
  function shields() {
    return Array.from({ length: ring }, (_, i) => {
      const a = time * 3 + (i * TAU) / ring;
      return { x: hero.x + Math.cos(a) * 72, y: hero.y + Math.sin(a) * 72 };
    });
  }
  function shoot() {
    const targets = enemies
      .filter((e) => e.hp > 0)
      .sort((a, b) => distance(a, hero) - distance(b, hero));
    if (!targets.length) return;
    for (let i = 0; i < hero.count; i++) {
      const e = targets[i % targets.length],
        a = Math.atan2(e.y - hero.y, e.x - hero.x);
      shots.push({ x: hero.x, y: hero.y, a });
    }
    fire = hero.rate;
    heat += hero.count;
    if (heat >= 7) {
      heat -= 7;
      addBug();
    }
    tone(395, 0.04);
  }
  function update(dt) {
    time = Math.min(90, time + dt);
    const remaining = Math.ceil(90 - time);
    $("clock").textContent =
      "0" +
      Math.floor(remaining / 60) +
      ":" +
      String(remaining % 60).padStart(2, "0");
    if (time >= 90) return end(true);
    let dx = stick?.dx || 0,
      dy = stick?.dy || 0;
    for (const [key, x, y] of [
      ["a", -1, 0],
      ["d", 1, 0],
      ["w", 0, -1],
      ["s", 0, 1],
      ["arrowleft", -1, 0],
      ["arrowright", 1, 0],
      ["arrowup", 0, -1],
      ["arrowdown", 0, 1],
    ])
      if (keys.has(key)) {
        dx += x;
        dy += y;
      }
    const step = (hero.speed * dt) / Math.max(1, Math.hypot(dx, dy));
    hero.x = clamp(20, w - 20, hero.x + step * dx);
    hero.y = clamp(22, h - 22, hero.y + step * dy);
    hero.inv -= dt;
    spawn -= dt;
    fire -= dt;
    undo = Math.max(0, undo - dt);
    $("undo").disabled = undo > 0;
    $("undo").textContent = undo ? "冷却 " + Math.ceil(undo) + "s" : "↶ Ctrl+Z";
    if (spawn <= 0) {
      addBug();
      spawn = 0.62 - time * 0.0055;
    }
    if (time > 67 && !bossSent) {
      bossSent = true;
      addBug(hero.x > w / 2 ? Math.PI : 0.001, undefined, true);
      tone(110, 0.6);
    }
    if (fire <= 0) shoot();
    for (const p of shots) {
      p.x += Math.cos(p.a) * 540 * dt;
      p.y += Math.sin(p.a) * 540 * dt;
      const e = enemies.find((e) => e.hp > 0 && distance(p, e) < e.r + 6);
      if (e) {
        damage(e, hero.power);
        p.dead = true;
      }
    }
    shots = shots.filter(
      (p) => !p.dead && p.x > -50 && p.x < w + 50 && p.y > -50 && p.y < h + 50,
    );
    const tests = shields();
    for (const e of enemies) {
      if (e.hp <= 0) continue;
      const d = Math.max(0.1, distance(e, hero)),
        v = (dt * e.speed) / d;
      e.x += (hero.x - e.x) * v;
      e.y += (hero.y - e.y) * v;
      if (time > e.hit && tests.some((p) => distance(e, p) < e.r + 12)) {
        damage(e, 3);
        e.hit = time + 0.25;
      }
      if (e.hp > 0 && d < e.r + 13 && hero.inv <= 0) {
        hero.hp--;
        hero.inv = 1.2;
        tone(105, 0.26);
        burst(hero, pink);
        if (!e.boss) e.hp = 0;
        hud();
        if (!hero.hp) return end(false);
      }
    }
    enemies = enemies.filter((e) => e.hp > 0);
    for (const g of gems) {
      const d = distance(hero, g);
      if (d < 20) {
        xp += g.value;
        g.dead = true;
        hud();
        tone(720, 0.06);
      } else if (d < hero.magnet) {
        g.x += ((hero.x - g.x) * dt * 430) / d;
        g.y += ((hero.y - g.y) * dt * 430) / d;
      }
    }
    gems = gems.filter((g) => !g.dead);
    for (const p of sparks) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    sparks = sparks.filter((p) => p.life > 0);
    if (xp >= need) upgrade();
  }
  function pos(e) {
    const b = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - b.left) * w) / b.width,
      y: ((e.clientY - b.top) * h) / b.height,
    };
  }
  canvas.onpointerdown = (e) => {
    if (mode === "play") {
      canvas.setPointerCapture(e.pointerId);
      stick = { ...pos(e), id: e.pointerId, dx: 0, dy: 0 };
    }
  };
  canvas.onpointermove = (e) => {
    if (stick?.id === e.pointerId) {
      const p = pos(e);
      stick.dx = (p.x - stick.x) / 40;
      stick.dy = (p.y - stick.y) / 40;
      const d = Math.max(1, Math.hypot(stick.dx, stick.dy));
      stick.dx /= d;
      stick.dy /= d;
    }
  };
  canvas.onlostpointercapture = (e) => {
    if (e.pointerId === stick?.id) stick = null;
  };
  $("start").onclick = start;
  $("pause").onclick = pause;
  $("undo").onclick = rollback;
  $("sound").onclick = () => {
    muted = !muted;
    $("sound").textContent = muted ? "音效 关" : "音效 开";
    tone(620);
  };
  window.onkeydown = (e) => {
    const k = e.key.toLowerCase();
    if (mode === "play" && (k.startsWith("arrow") || k === " " || k === "z"))
      e.preventDefault();
    if (e.repeat) return;
    if (k === "escape") pause();
    else if (mode === "play") {
      keys.add(k);
      if (k === " " || k === "z") rollback();
    } else if (mode === "upgrade" && ["1", "2", "3"].includes(k))
      offers[+k - 1][1]();
  };
  window.onkeyup = (e) => keys.delete(e.key.toLowerCase());
  window.onblur = () => {
    if (mode === "play") pause();
  };
  function loop(now) {
    if (mode === "play") {
      let dt = Math.min(0.1, (now - last) / 1000);
      while (dt > 0 && mode === "play") {
        update(Math.min(dt, 0.016));
        dt -= 0.016;
      }
      draw();
    }
    last = now;
    requestAnimationFrame(loop);
  }
  hud();
  resize();
  new ResizeObserver(resize).observe(canvas);
  if (self === top) requestAnimationFrame(loop);
})();
