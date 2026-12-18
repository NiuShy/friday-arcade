const field = $("#field"),
  dialog = $("dialog"),
  keys = new Set(),
  hypot = Math.hypot;
const barriers = desks
  .map(([x, y]) => [x - 8, y - 3, x + 120, y + 45])
  .concat([
    [0, 117, 32, 170],
    [544, 117, 576, 170],
  ]);
function blocked(x, y) {
  return (
    x < 12 ||
    x > 564 ||
    y < 75 ||
    y > 293 ||
    barriers.some(([a, b, d, e]) => x > a && x < d && y > b && y < e)
  );
}
function dist(a, b) {
  return hypot(a.x - b.x, a.y - b.y);
}
function move(a, dx, dy) {
  if (!blocked(a.x + dx, a.y)) a.x += dx;
  if (!blocked(a.x, a.y + dy)) a.y += dy;
}
function clear(a, b) {
  let n = Math.ceil(dist(a, b) / 4);
  for (let i = 1; i < n; i++)
    if (blocked(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n))
      return false;
  return true;
}
const grid = [];
for (let y = 80; y < 295; y += 8)
  for (let x = 16; x < 565; x += 8) if (!blocked(x, y)) grid.push({ x, y });
for (let a of grid)
  a.next = grid.filter(
    (b) =>
      b !== a &&
      Math.abs(b.x - a.x) <= 8 &&
      Math.abs(b.y - a.y) <= 8 &&
      clear(a, b),
  );
function routes() {
  let first = grid[0];
  for (let a of grid) {
    a.cost = Infinity;
    if (dist(a, p) < dist(first, p)) first = a;
  }
  first.cost = 0;
  let queue = [first];
  for (let a of queue)
    for (let b of a.next)
      if (b.cost === Infinity) {
        b.cost = a.cost + 1;
        b.to = a;
        queue.push(b);
      }
}
function target(a) {
  if (clear(a, p)) return p;
  let min = Infinity,
    t = p;
  for (let b of grid) {
    let d = dist(a, b);
    if (d > 26) continue;
    let score = d + 9 * b.cost;
    if (score < min && clear(a, b)) {
      min = score;
      t = b;
    }
  }
  return t;
}
let hard = false,
  limit = 90;
let p,
  enemies,
  cards,
  shots,
  rings,
  dust,
  mode,
  age,
  last,
  cool,
  toastTime,
  flow,
  stick,
  joy,
  ac,
  sound = true,
  has = [],
  coffee,
  skillList;
const names = ["", "就加个按钮！", "有个 Bug！", "开个短会", "帮我看下？"];
const perks = [
  ["已读不回", "移动速度 +22%", () => (p.speed *= 1.22)],
  ["续命咖啡", "恢复 2 点体力", () => (p.hp = Math.min(5, p.hp + 2))],
  ["马上就好", "冲刺冷却减半", () => (p.delay *= 0.5)],
  ["需求文档盾", "抵挡 2 次伤害", () => (p.shield = 2)],
  ["降噪耳机", "免疫会议和减速", () => (p.ear = true)],
  ["带薪摸鱼", "所有同事减速 25%", () => (p.chill = 0.75)],
  [
    "一键断网",
    "清除并禁用 Bug 单",
    () => {
      p.off = true;
      shots = [];
    },
  ],
];
function beep(hz, d = 0.11) {
  if (!sound || !window.AudioContext) return;
  ac ??= new AudioContext();
  let o = ac.createOscillator(),
    g = ac.createGain();
  o.type = "square";
  o.frequency.value = hz;
  g.gain.value = 0.04;
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d);
  o.connect(g).connect(ac.destination);
  o.start();
  o.stop(ac.currentTime + d);
}
function speaker() {
  $("#sound").innerHTML = "<canvas></canvas>";
  icon($("#sound canvas"), sound ? "on" : "off");
}
speaker();
$("#sound").onclick = () => {
  sound = !sound;
  speaker();
  beep(660);
};
function toast(s, d = 1.8) {
  $("#notice").textContent = s;
  toastTime = age + d;
}
function enemy(k, x, y) {
  enemies.push({ x, y, k, face: -1, wait: 1.6, stun: 0 });
}
function reset() {
  p = {
    x: 54,
    y: 186,
    k: 0,
    face: 1,
    vx: 1,
    vy: 0,
    hp: hard ? 3 : 5,
    speed: 95,
    dash: 0,
    inv: 0,
    delay: 2,
    shield: 0,
    slow: 0,
    chill: 1,
  };
  age = cool = flow = 0;
  has = [];
  mode = "idle";
  shots = [];
  dust = [];
  rings = [];
  enemies = [];
  cards = [
    { x: 56, y: 261 },
    { x: 284, y: 91 },
    { x: 507, y: 244 },
  ];
  coffee = [
    { x: 160, y: 87 },
    { x: 302, y: 271 },
  ];
  enemy(1, 175, 191);
  enemy(2, 324, 181);
  enemy(3, 420, 198);
  enemy(4, 268, 265);
  if (hard) {
    enemy(2, 515, 191);
    enemy(1, 229, 91);
  }
  $("#difficulty").disabled = false;
  $("#pause").disabled = true;
  toast("");
  hud();
  $("#action").textContent = "▶　开始逃生";
  $("main").className = "";
  $("#mission b").textContent = "准时下班";
  $("#mission p").textContent = "收集 3 张门禁卡，冲进电梯！";
}
function resume() {
  $("#difficulty").disabled = true;
  $("#pause").disabled = false;
  dialog.close();
  mode = "play";
  last = performance.now();
  $("main").className = "play";
  $("#action").textContent = "Ⅱ　暂停游戏";
}
function start() {
  dialog.close();
  reset();
  resume();
  beep(610);
  toast("拿到发光的门禁卡，躲开同事！");
}
function hud() {
  $("#life").replaceChildren();
  for (let i = 0; i < 5; i++) {
    let e = document.createElement("canvas");
    $("#life").append(e);
    icon(e, i < p.hp ? "heart" : "empty");
  }
  $("#count").textContent = 3 - cards.length + "/3";
  $("#time").textContent = hard ? "00:20" : "01:30";
  $("#charge").innerHTML = '<i class="full"></i>'.repeat(6);
}
function input() {
  let x = joy?.x || 0,
    y = joy?.y || 0;
  for (let [a, b, d] of [
    ["KeyA", "ArrowLeft", -1],
    ["KeyD", "ArrowRight", 1],
    ["KeyW", "ArrowUp", -1],
    ["KeyS", "ArrowDown", 1],
  ])
    if (keys.has(a) || keys.has(b)) {
      if (b === "ArrowLeft" || b === "ArrowRight") x += d;
      else y += d;
    }
  let h = hypot(x, y);
  return h > 0.12 ? [x / h, y / h] : [0, 0];
}
function dash() {
  if (mode !== "play" || cool > 0) return;
  let [x, y] = input();
  if (x || y) {
    p.vx = x;
    p.vy = y;
  }
  p.dash = 0.18;
  p.inv = Math.max(0.34, p.inv);
  cool = p.delay;
  beep(800);
}
function hit(s) {
  if (p.inv > 0) return;
  if (p.shield) {
    p.shield--;
    toast("文档盾挡住了！");
  } else {
    p.hp--;
    toast(s + "　体力 -1");
    hud();
  }
  beep(135, 0.23);
  p.inv = 1.6;
  if (!p.hp) end(false);
}
function update(dt) {
  age += dt;
  if (age >= limit) return end(false);
  if (age >= toastTime) $("#notice").textContent = "";
  cool = Math.max(0, cool - dt);
  p.inv -= dt;
  p.slow -= dt;
  p.dash -= dt;
  flow -= dt;
  let [x, y] = input();
  if (p.dash <= 0 && (x || y)) {
    p.vx = x;
    p.vy = y;
  }
  if (p.dash > 0) {
    x = p.vx;
    y = p.vy;
    dust.push({ x: p.x, y: p.y, t: 0.22 });
  }
  if (x) p.face = Math.sign(x);
  p.moving = x || y;
  let speed = (p.dash > 0 ? 396 : p.speed * (p.slow > 0 ? 0.55 : 1)) * dt;
  move(p, x * speed, y * speed);
  dust = dust.filter((a) => (a.t -= dt) > 0);
  if (flow <= 0) {
    routes();
    flow = 0.12;
  }
  for (let a of enemies) {
    let d = dist(p, a);
    a.wait -= dt;
    a.stun -= dt;
    if (p.dash > 0 && d < 26) a.stun = 1.7;
    if (a.stun > 0) continue;
    let ai = target(a),
      dx = ai.x - a.x,
      dy = ai.y - a.y,
      h = hypot(dx, dy) || 1;
    let v =
      ([0, 46, 34, 29, 39][a.k] + (3 - cards.length) * 4 + age * 0.09) *
      p.chill *
      dt *
      (hard ? 1.34 : 1);
    a.moving = !(a.k === 2 && d < 112 && clear(a, p) && !p.off);
    if (a.moving) move(a, (dx / h) * v, (dy / h) * v);
    if (dx) a.face = Math.sign(dx);
    for (let b of enemies)
      if (b !== a && dist(a, b) < 24)
        move(a, (a.x - b.x) * dt * 2, (a.y - b.y) * dt * 2);
    if (a.k === 2 && !p.off && a.wait <= 0 && clear(a, p)) {
      a.wait = hard ? 1.5 : 2.3;
      shots.push({ x: a.x, y: a.y, vx: (dx / h) * 117, vy: (dy / h) * 117 });
    }
    if (a.k === 3 && a.wait <= 0 && d < 118) {
      a.wait = 4.3;
      rings.push({ x: p.x, y: p.y, t: 1.2 });
    }
    if (d < 16) {
      if (a.k === 4 && !p.ear) p.slow = 0.8;
      hit(
        ["", "需求变更！", "测试打回！", "被老板逮住了！", "同事求助！"][a.k],
      );
      if (mode !== "play") return;
    }
  }
  for (let a of shots) {
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    if (blocked(a.x, a.y)) a.dead = true;
    else if (dist(a, p) < 13) {
      a.dead = true;
      hit("收到 Bug 单！");
      if (mode !== "play") return;
    }
  }
  shots = shots.filter((a) => !a.dead);
  for (let a of rings) {
    a.t -= dt;
    if (a.t <= 0 && dist(a, p) < 44 && !p.ear) {
      hit("被拉进会议！");
      if (mode !== "play") return;
    }
  }
  rings = rings.filter((a) => a.t > 0);
  coffee = coffee.filter((a) => {
    if (dist(a, p) < 15 && p.hp < 5) {
      p.hp++;
      hud();
      beep(750);
      toast("咖啡续命　体力 +1");
      return false;
    }
    return true;
  });
  for (let a of cards)
    if (dist(a, p) < 17) {
      cards = cards.filter((b) => b !== a);
      hud();
      return upgrade();
    }
  if (p.x > 495 && p.x < 560 && p.y < 86) {
    if (!cards.length) return end(true);
    toast("还差 " + cards.length + " 张门禁卡", 0.6);
  }
}
function label(x, y, txt, cl = "") {
  let e = document.createElement("span");
  e.textContent = txt;
  e.className = cl;
  e.style.left = (x / 576) * 100 + "%";
  e.style.top = y / 3 + "%";
  $("#tags").append(e);
}
function render(t) {
  c = field.getContext("2d");
  c.drawImage(bg, 0, 0);
  elevator(!cards.length);
  $("#tags").replaceChildren();
  label(528, 45, cards.length ? "电梯" : "快进来！", "exit");
  for (let a of rings) {
    c.beginPath();
    c.arc(a.x, a.y, 44, 0, Math.PI * 2);
    c.fillStyle = "#ff36464d";
    c.fill();
    c.strokeStyle = R;
    c.lineWidth = 2;
    c.stroke();
    disc(a.x, a.y, Math.round(44 * (1 - a.t / 1.2)), "#ff374655");
  }
  for (let a of coffee) {
    let x = a.x,
      y = a.y;
    box(x - 6, y - 12, 12, 14, W);
    r(x - 7, y - 12, 14, 3, "#482c3b");
    r(x - 5, y - 7, 10, 6, "#a35437");
    r(x - 2, y - 6, 4, 4, W);
    r(x - 2, y - 16, 1, 3, W);
  }
  for (let a of cards) {
    let x = a.x,
      y = Math.round(a.y - 6 + Math.sin(t / 280) * 2);
    for (let i = 19; i > 8; i -= 3) disc(x, y, i, "#ffca3221");
    badge(x, y);
    for (let i of [-1, 1]) {
      let z = y + Math.round(8 * i + Math.sin(t / 180) * 3);
      r(x + i * 13 - 2, z, 5, 1, W);
      r(x + i * 13, z - 2, 1, 5, W);
    }
  }
  for (let a of dust) {
    c.globalAlpha = a.t * 2;
    human(a.x, a.y, 0, p.face, 1);
  }
  c.globalAlpha = 1;
  for (let a of [...enemies, p].sort((a, b) => a.y - b.y)) {
    let x = a.x,
      y = a.y;
    r(x - 12, y - 2, 24, 5, "#10152b99");
    if (a === p) {
      r(x - 13, y + 2, 26, 2, Y);
      if (p.shield) disc(Math.round(x), Math.round(y) - 13, 20, "#60f6ae4d");
      if (p.inv > 0 && Math.sin(t / 50) > 0) c.globalAlpha = 0.5;
    }
    human(
      x,
      y,
      a.k,
      a.face,
      (a.moving && a.stun <= 0) || (a === p && p.moving)
        ? Math.round(Math.sin(t / 75))
        : 0,
    );
    c.globalAlpha = 1;
    if (a.stun > 0) r(x - 4, y - 35, 8, 3, Y);
    else if (mode === "idle" || (mode === "play" && age < 2))
      label(x, y - 36, a.k ? names[a.k] : "你", a.k ? "" : "hero");
    else if (a === p && mode === "play") label(x, y - 35, "你", "hero");
  }
  for (let a of shots) sheet(a.x - 5, a.y - 12);
  let n = Math.ceil(limit - age);
  $("#time").textContent =
    "0" + Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
  $("#time").style.color = n <= 15 ? R : W;
  Array.from($("#charge").children).forEach(
    (a, i) =>
      (a.className = i < Math.floor(6 * (1 - cool / p.delay)) ? "full" : ""),
  );
}
function loop(t) {
  let dt = Math.min(0.15, Math.max(0, (t - last) / 1000));
  last = t;
  if (mode === "play")
    while (dt > 0 && mode === "play") {
      let s = Math.min(0.016, dt);
      update(s);
      dt -= s;
    }
  if (mode === "idle" || mode === "play") render(t);
  requestAnimationFrame(loop);
}
function release() {
  keys.clear();
  stick = joy = null;
  $("#stick").style.display = "none";
}
function popup(title, text, state) {
  release();
  render(performance.now());
  mode = state;
  $("main").className = "";
  dialog.innerHTML = "<h2>" + title + "</h2><p>" + text + "</p>";
  dialog.showModal();
}
function option(txt, fn, cl = "") {
  let b = document.createElement("button");
  b.className = cl;
  b.innerHTML = txt;
  b.onclick = fn;
  dialog.append(b);
}
function upgrade() {
  beep(950, 0.3);
  popup(
    "门禁卡到手！ " + (3 - cards.length) + " / 3",
    cards.length
      ? "选一个升级，再去找下一张卡。"
      : "电梯已解锁！选好升级，往右上角跑。",
    "pick",
  );
  let choices = perks.filter(
    (a, i) => !has.includes(i) && (i !== 1 || p.hp <= 3),
  );
  for (let j = 0; j < 3; j++) {
    let a = choices.splice(Math.floor(Math.random() * choices.length), 1)[0];
    option(a[0] + "<small>" + a[1] + "</small>", () => {
      has.push(perks.indexOf(a));
      a[2]();
      hud();
      p.inv = 1.7;
      cool = 0;
      if (!cards.length) {
        $("#mission b").textContent = "电梯已开启";
        $("#mission p").textContent = "冲向右上角的绿色出口！";
        enemy(1, 532, 110);
      } else
        enemy(
          cards.length === 2 ? 1 : 2,
          dist(p, { x: 41, y: 92 }) > 160 ? 41 : 522,
          92,
        );
      resume();
      toast(cards.length ? "获得「" + a[0] + "」" : "电梯已开，快跑！");
    });
  }
}
function end(win) {
  beep(win ? 1100 : 90, 0.45);
  let record = "";
  if (win)
    try {
      let best = Math.min(
        age,
        Number(localStorage[hard ? "fridayPro" : "fridayTime"]) || Infinity,
      );
      localStorage[hard ? "fridayPro" : "fridayTime"] = best;
      record = "<br>最快下班纪录 " + best.toFixed(1) + " 秒";
    } catch {}
  popup(
    win ? "打卡成功，周末快乐！" : "逃生失败，今晚加班！",
    (win
      ? "电梯门合上了。老板发来的消息，下周再说。"
      : p.hp
        ? "错过了最后一班电梯。"
        : "体力耗尽。你被拉进了临时需求会。") +
      "<br><br>用时 " +
      Math.min(limit, age).toFixed(1) +
      " 秒　门禁卡 " +
      (3 - cards.length) +
      " / 3" +
      record,
    "end",
  );
  option("再来一局", start, "primary");
  option("返回工位", home);
}
function home() {
  dialog.close();
  reset();
}
function pause(help = false) {
  let playing = mode === "play";
  popup(
    help ? "逃生指南" : "已暂停",
    help
      ? limit +
          " 秒内收齐 3 张发光的门禁卡，每张可选一次升级。最后跑到右上角的绿色电梯门前。<br><br>用 WASD 或方向键移动，空格冲刺。手机在场景上拖动，另一只手点冲刺，建议横屏。<br><br>冲刺能撞晕同事。躲开测试的 Bug 单和老板的红色会议圈，别让热心同事拖慢脚步。咖啡能恢复体力。"
      : "已获得 " +
          (3 - cards.length) +
          " 张门禁卡。" +
          (has.length
            ? "<br>升级：" + has.map((i) => perks[i][0]).join("、")
            : ""),
    "pause",
  );
  option(playing ? "继续逃生" : "知道了", playing ? resume : home, "primary");
  if (playing) {
    option("重新开始", start);
    option("返回工位", home);
  }
}
dialog.oncancel = (e) => {
  e.preventDefault();
  if (mode === "pause") dialog.querySelector("button").click();
  else if (mode === "end" || mode === "select") home();
};
$("#difficulty").onclick = () => {
  popup(
    "选择难度",
    "普通模式适合熟悉路线，极限模式会增加两名追兵并提高追击速度。",
    "pause",
  );
  for (let h of [false, true])
    option(
      h ? "极限模式 · 20 秒 · 3 点体力" : "普通模式 · 90 秒 · 5 点体力",
      () => {
        hard = h;
        limit = h ? 20 : 90;
        $("#difficulty").textContent = (hard ? "极限" : "普通") + "模式 ▾";
        home();
      },
      hard === h ? "primary" : "",
    );
  mode = "select";
};
$("#help").onclick = () => pause(true);
$("#pause").onclick = () => (mode === "play" ? pause() : pause(true));
$("#action").onclick = () => (mode === "play" ? pause() : start());
onkeydown = (e) => {
  if (dialog.open || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.code === "Escape" && mode === "play") {
    pause();
    return;
  }
  if (
    ![
      "KeyW",
      "KeyA",
      "KeyS",
      "KeyD",
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      "Space",
    ].includes(e.code)
  )
    return;
  e.preventDefault();
  if (e.repeat) return;
  if (mode === "idle") start();
  else if (e.code === "Space") dash();
  keys.add(e.code);
};
onkeyup = (e) => keys.delete(e.code);
onblur = () => {
  if (mode === "play") pause();
};
const screenEl = $(".screen");
screenEl.onpointerdown = (e) => {
  if (stick) return;
  if (mode === "idle") start();
  if (mode !== "play") return;
  screenEl.setPointerCapture(e.pointerId);
  let b = field.getBoundingClientRect();
  stick = { id: e.pointerId, x: e.clientX, y: e.clientY };
  Object.assign($("#stick").style, {
    display: "block",
    left: e.clientX - b.left + "px",
    top: e.clientY - b.top + "px",
  });
  $("#stick i").style.transform = "none";
};
screenEl.onpointermove = (e) => {
  if (stick?.id !== e.pointerId) return;
  let x = e.clientX - stick.x,
    y = e.clientY - stick.y,
    h = Math.max(1, hypot(x, y) / (field.offsetWidth * 0.04));
  joy = { x: x / h, y: y / h };
  $("#stick i").style.transform = "translate(" + joy.x + "px," + joy.y + "px)";
};
screenEl.onlostpointercapture = (e) => {
  if (stick?.id === e.pointerId) release();
};
$("#dash").onpointerdown = (e) => {
  e.stopPropagation();
  dash();
};
reset();
requestAnimationFrame(loop);
