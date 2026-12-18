const $ = (s) => document.querySelector(s),
  cv = $("canvas"),
  ctx = null,
  veil = $("#veil"),
  go = $("#go"),
  pauseBtn = $("#pause"),
  touch = $("#touch"),
  PI = Math.PI,
  T = 2 * PI,
  { sin, cos, hypot, abs, min, max, floor } = Math;
let w,
  h,
  c = ctx,
  seed = 892,
  rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const hud = $("#hud"),
  overlay = hud.getContext("2d");
function resize() {
  w = innerWidth;
  h = innerHeight;
  let ratio = min(2, devicePixelRatio || 1);
  hud.width = w * ratio;
  hud.height = h * ratio;
  overlay.setTransform(ratio, 0, 0, ratio, 0, 0);
  renderer.setSize(w, h, false);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
}
function rect(x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function disk(x, y, r, color, n = 0) {
  c.fillStyle = color;
  c.beginPath();
  if (n) {
    for (let j = 0; j < n; j++)
      c.lineTo(x + r * cos((T * j) / n), y + r * sin((T * j) / n));
  } else c.arc(x, y, r, 0, T);
  c.fill();
}
function label(t, x, y, size, color = "#fff", align = "center") {
  c.textAlign = align;
  c.fillStyle = color;
  c.font = "900 " + size + "px Arial";
  c.fillText(t, x, y);
}
function road(width, color, dash = []) {
  c.beginPath();
  for (let p of path) c.lineTo(p.x, p.y);
  c.closePath();
  c.strokeStyle = color;
  c.lineJoin = "round";
  c.lineWidth = width;
  c.setLineDash(dash);
  c.stroke();
  c.setLineDash([]);
}
const routes = [
  [
    "赤岩峡谷",
    "起伏柏油 · 连续弯",
    3,
    1,
    1,
    "#d89959",
    "#e84127",
    [
      [500, 1150],
      [500, 690],
      [590, 420],
      [940, 330],
      [1260, 540],
      [1590, 540],
      [1890, 315],
      [2230, 410],
      [2410, 790],
      [2230, 1080],
      [1890, 1070],
      [1750, 1310],
      [2120, 1500],
      [2080, 1810],
      [1700, 1890],
      [1290, 1540],
      [920, 1790],
      [560, 1660],
      [500, 1430],
    ],
  ],
  [
    "海滨公路",
    "沿海柏油 · 高速长弯",
    3,
    0.38,
    1.05,
    "#ebd193",
    "#049fbe",
    [
      [500, 1150],
      [500, 660],
      [680, 370],
      [1120, 330],
      [1670, 620],
      [2160, 370],
      [2450, 580],
      [2420, 1110],
      [2090, 1270],
      [1820, 990],
      [1480, 1100],
      [1440, 1480],
      [2180, 1610],
      [2190, 1870],
      [1610, 1890],
      [900, 1850],
      [540, 1650],
      [500, 1430],
    ],
  ],
  [
    "松林雪谷",
    "压实积雪 · 低抓地力",
    1,
    1.18,
    0.76,
    "#e5eff8",
    "#1675c9",
    [
      [500, 1150],
      [500, 700],
      [730, 340],
      [1290, 350],
      [1480, 620],
      [1270, 850],
      [940, 780],
      [900, 1090],
      [1360, 1280],
      [1790, 950],
      [1870, 460],
      [2170, 310],
      [2450, 610],
      [2310, 1040],
      [1990, 1380],
      [2310, 1690],
      [2050, 1910],
      [1260, 1660],
      [790, 1870],
      [510, 1630],
      [500, 1430],
    ],
  ],
  [
    "雨夜都市",
    "湿滑街道 · 直角弯",
    0,
    0.09,
    0.9,
    "#272c49",
    "#ed398d",
    [
      [500, 1150],
      [500, 560],
      [680, 360],
      [1050, 360],
      [1200, 540],
      [1200, 890],
      [1390, 1060],
      [1620, 880],
      [1620, 530],
      [1820, 350],
      [2260, 350],
      [2430, 550],
      [2430, 1040],
      [2240, 1190],
      [2010, 1230],
      [1920, 1460],
      [2170, 1670],
      [1980, 1890],
      [1460, 1890],
      [1250, 1530],
      [920, 1520],
      [670, 1760],
      [500, 1620],
      [500, 1430],
    ],
  ],
  [
    "翡翠雨林",
    "红土山路 · 连续爬坡",
    3,
    1.32,
    0.82,
    "#59864a",
    "#f89f33",
    [
      [500, 1150],
      [500, 790],
      [690, 570],
      [1000, 720],
      [1230, 350],
      [1590, 330],
      [1870, 650],
      [2250, 400],
      [2480, 730],
      [2160, 980],
      [1650, 940],
      [1490, 1220],
      [1770, 1430],
      [2240, 1370],
      [2400, 1700],
      [2000, 1900],
      [1440, 1800],
      [1060, 1190],
      [800, 1300],
      [820, 1730],
      [560, 1730],
      [500, 1430],
    ],
  ],
  [
    "钢湾码头",
    "混凝土 · 发夹弯",
    3,
    0.06,
    0.97,
    "#828480",
    "#ffad18",
    [
      [500, 1150],
      [500, 520],
      [680, 340],
      [1750, 340],
      [2040, 500],
      [2350, 400],
      [2460, 680],
      [2250, 860],
      [1880, 820],
      [1460, 700],
      [1060, 850],
      [1110, 1090],
      [1540, 1120],
      [1870, 1280],
      [2310, 1230],
      [2440, 1520],
      [2270, 1810],
      [1680, 1810],
      [1230, 1530],
      [900, 1760],
      [590, 1760],
      [500, 1430],
    ],
  ],
];
let stage = 0,
  path = [],
  N,
  L,
  pt,
  nodes,
  course,
  recordKey;
try {
  stage = clipStage(+localStorage.dustStage);
} catch {}
function clipStage(i) {
  return Number.isInteger(i) && routes[i] ? i : 0;
}
const map = document.createElement("canvas");
map.width = 2900;
map.height = 2250;
function layout() {
  course = routes[stage];
  nodes = course[7];
  path = [];
  L = 0;
  let last;
  seed = 892 + stage * 451;
  for (let i = 0; i < nodes.length; i++)
    for (let j = 0; j < 200; j++) {
      let t = j / 200,
        [x, y] = [0, 1].map((k) => {
          let [a, b, d, e] = [-1, 0, 1, 2].map(
            (m) => nodes[(i + m + nodes.length) % nodes.length][k],
          );
          return (
            b +
            0.5 *
              t *
              (d -
                a +
                t * (2 * a - 5 * b + 4 * d - e + t * (3 * b - a - 3 * d + e)))
          );
        });
      if (!last || hypot(x - last.x, y - last.y) >= 6) {
        if (last) L += hypot(x - last.x, y - last.y);
        path.push((last = { x, y, s: L }));
      }
    }
  N = path.length;
  pt = (i) => path[(i + N) % N];
  L += hypot(last.x - 500, last.y - 1150);
  path.forEach(
    (p, i) =>
      (p.a = Math.atan2(pt(i + 1).y - pt(i - 1).y, pt(i + 1).x - pt(i - 1).x)),
  );
  c = map.getContext("2d");
  rect(0, 0, 2900, 2250, course[5]);
  for (let i = 0; i < 6500; i++)
    disk(
      rand() * 2900,
      rand() * 2250,
      rand() * 60,
      i % 2 ? "#fffbd313" : "#31132b10",
      7,
    );
  if (stage == 3 || stage == 5) {
    for (let x = 0; x < 2900; x += 98) rect(x, 0, 2, 2250, "#181b2a52");
    for (let z = 0; z < 2250; z += 98) rect(0, z, 2900, 2, "#181b2a52");
  }
  let dirt = stage == 4,
    snow = stage == 2,
    night = stage == 3;
  road(270, "#1a101628");
  road(
    246,
    night ? "#512c68" : snow ? "#aac4db" : dirt ? "#775235" : "#816451",
  );
  road(228, "#fff4e0");
  road(228, course[6], [23, 23]);
  road(208, night ? "#58eaff" : dirt ? "#916045" : "#373b49");
  road(
    201,
    snow ? "#bdcede" : dirt ? "#ae7047" : night ? "#33344d" : "#494b51",
  );
  road(191, "#ffffff72");
  road(
    187,
    snow ? "#afc4d8" : dirt ? "#b77850" : night ? "#32334a" : "#494b51",
  );
  road(134, "#0b1d2918");
  road(102, "#ffffff10");
  road(64, "#0e152019");
  road(34, "#ffffff0c");
  if (!dirt) road(3, night ? "#febd45" : "#ffffff82", [21, 27]);
  for (let i = 0; i < 125000; i++)
    rect(
      rand() * 2900,
      rand() * 2250,
      1 + rand() * 3,
      rand() * 2,
      i % 2 ? "#fff7c61f" : "#2811181b",
    );
  for (let i = 0; i < N; i += 8) {
    let p = pt(i);
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.a);
    for (let j = 0; j < 5; j++)
      rect(
        rand() * 53,
        rand() * 174 - 87,
        4 + rand() * 24,
        rand() * 1.6,
        "#0b131726",
      );
    if (i % 40 == 0 && i > 35 && i < N - 35) {
      let b = angle(pt(i + 20).a - p.a);
      if (abs(b) > 0.29)
        for (let j = 0; j < 3; j++) {
          c.save();
          c.translate(j * 16, (b > 0 ? -1 : 1) * 74);
          c.beginPath();
          c.moveTo(-6, -10);
          c.lineTo(3, 0);
          c.lineTo(-6, 10);
          c.strokeStyle = "#fff5b9b0";
          c.lineWidth = 4;
          c.stroke();
          c.restore();
        }
    }
    c.restore();
  }
  designJumps();
  for (let i = 0; i < 20; i++)
    for (let j = 0; j < 3; j++)
      rect(
        400 + i * 10,
        1120 + j * 10,
        10,
        10,
        (i + j) % 2 ? "#191921" : "#fff6df",
      );
  for (let i = 0; i < 4; i++) {
    let x = 457 + (i % 2) * 86,
      y = 1190 + floor(i / 2) * 100;
    rect(x - 28, y - 38, 56, 4, "#eee9");
    for (let k of [-28, 24]) rect(x + k, y - 38, 4, 21, "#eee9");
  }
  c = overlay;
}
let cars,
  me,
  boxes,
  fx,
  state = "menu",
  prev,
  time,
  count,
  keys = {},
  msg = "",
  ttl = 0,
  ac,
  muted = false,
  best;

function beep(f, d = 0.12) {
  if (!ac || muted) return;
  let o = ac.createOscillator(),
    g = ac.createGain();
  o.type = "triangle";
  o.frequency.value = f;
  o.connect(g);
  g.connect(ac.destination);
  g.gain.value = 0.14;
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + d);
  o.start();
  o.stop(ac.currentTime + d);
}
let shots = [],
  sparks = [],
  shake = 0,
  sky = 3,
  clock = 0,
  received = 0;
const climate = ["雷雨", "飞雪", "沙暴", "晴天", "自动"],
  weather = () => (sky == 4 ? [3, 0, 1][min(2, max(0, me.lap))] : sky);
$("#weather").onclick = () => {
  $("#weather").textContent = climate[(sky = (sky + 1) % 5)];
  $("#weather").blur();
};
function blast(s, v) {
  let blocked = v && v.guard;
  if (v && !blocked) {
    v.slow = 1.25;
    v.v *= 0.3;
    v.spin = 0.52;
    v.vY = max(v.vY, s.type == 5 ? 114 : 58);
    damage(v, s.type == 5 ? 24 : 19);
  }
  if (!blocked) pyros(s.x, s.y, 1);
  if (v == me || s.owner == me)
    notice(
      blocked
        ? "护盾格挡"
        : v
          ? v == me
            ? "被" + items[s.type] + "击中"
            : items[s.type] + "命中！"
          : "火箭消散",
    );
  if (hypot(me.x - s.x, me.y - s.y) < 500) {
    shake = v == me && !blocked ? 10 : 3;
    beep(83, 0.45);
    beep(132, 0.22);
  }
  for (let j = 0; j < 44; j++) {
    let a = T * rand(),
      v = 35 + rand() * 185;
    sparks.push({
      x: s.x,
      y: s.y,
      dx: v * cos(a),
      dy: v * sin(a),
      life: 0.3 + rand() * 0.45,
      t: 0,
      r: 4 + rand() * 15,
      color: blocked
        ? "#39eaff"
        : j % 4 == 0
          ? "#382f39"
          : j % 3
            ? "#ff6020"
            : "#ffe765",
    });
  }
}
function updateFX(dt) {
  shake = max(0, shake - dt * 24);
  bursts = bursts.filter((f) => (f.t += dt) < 0.84);
  wreckage = wreckage.filter((f) => {
    f.t += dt;
    f.x += f.dx * dt;
    f.z += f.dz * dt;
    return f.t < f.life;
  });
  sparks = sparks.filter((f) => {
    f.x += f.dx * dt;
    f.y += f.dy * dt;
    return (f.t += dt) < f.life;
  });
  shots = shots.filter((s) => {
    s.age += dt;
    if (s.type == 4) {
      let dist = Infinity,
        near = s.idx;
      for (let j = s.idx - 3; j < s.idx + 20; j++) {
        let p = pt(j),
          d = hypot(p.x - s.x, p.y - s.y);
        if (d < dist) {
          dist = d;
          near = j;
        }
      }
      s.idx = (near + N) % N;
      let q = pt(s.idx + 15);
      let target =
        cars
          .filter(
            (o) =>
              o != s.owner &&
              !o.done &&
              !o.cloak &&
              hypot(o.x - s.x, o.y - s.y) < 240 &&
              (o.x - s.x) * cos(s.a) + (o.y - s.y) * sin(s.a) > 0,
          )
          .sort(
            (a, b) => hypot(a.x - s.x, a.y - s.y) - hypot(b.x - s.x, b.y - s.y),
          )[0] || q;
      s.a += max(
        -dt * 9,
        min(dt * 9, angle(Math.atan2(target.y - s.y, target.x - s.x) - s.a)),
      );
      s.x += cos(s.a) * 680 * dt;
      s.y += sin(s.a) * 680 * dt;
      sparks.push({
        x: s.x,
        y: s.y,
        dx: 0,
        dy: 0,
        t: 0,
        life: 0.36,
        r: 10,
        color: "#ede0c9",
      });
    }
    let hit = cars.find(
      (o) =>
        !o.done &&
        !o.cloak &&
        o != s.owner &&
        (s.type == 4 || o.lift < 10) &&
        hypot(o.x - s.x, o.y - s.y) < (s.type == 4 ? 34 : 37),
    );
    if (hit || s.age > (s.type == 4 ? 2.3 : 22)) {
      if (hit || s.type == 4) blast(s, hit);
      return false;
    }
    return true;
  });
}
const ease = (rate, dt) => 1 - Math.exp(-rate * dt),
  clip = (v, a, b) => max(a, min(b, v));
let follow = true,
  rig,
  tracks = [];
try {
  follow = localStorage.dustFollow !== "north";
} catch {}
function cameraLabel() {
  $("#camera").textContent = follow ? "跟车" : "正北";
}
$("#camera").onclick = () => {
  follow = !follow;
  cameraLabel();
  $("#camera").blur();
  try {
    localStorage.dustFollow = follow ? "follow" : "north";
  } catch {}
};
cameraLabel();
function resetRig() {
  spray.length = 0;
  rig = {
    x: me.x,
    z: me.y,
    h: ground(me.x, me.y),
    yaw: 0,
    speed: 0,
    leadX: 0,
    leadZ: 0,
  };
  tracks = [];
}
let audioBus = null,
  noiseClip = null,
  lastImpact = -2;
function engineAudio() {
  if (!ac || audioBus) return;
  let output = ac.createGain(),
    compressor = ac.createDynamicsCompressor();
  output.gain.value = 0;
  output.connect(compressor);
  compressor.connect(ac.destination);
  let gainNode = (dest, g = 0) => {
    let n = ac.createGain();
    n.gain.value = g;
    n.connect(dest);
    return n;
  };
  let filter = (dest, kind, hz, q) => {
    let f = ac.createBiquadFilter();
    f.type = kind;
    f.frequency.value = hz;
    f.Q.value = q;
    f.connect(dest);
    return f;
  };
  noiseClip = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate);
  let data = noiseClip.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  function noise(hz, q = 0.8, kind = "bandpass", dest = output) {
    let amp = gainNode(dest),
      f = filter(amp, kind, hz, q),
      n = ac.createBufferSource();
    n.buffer = noiseClip;
    n.loop = true;
    n.connect(f);
    n.start(0, Math.random() * 3);
    return { amp: amp.gain, hz: f.frequency };
  }
  const motors = spec.map((v, i) => {
    let pan = ac.createStereoPanner();
    pan.connect(output);
    let vol = gainNode(pan),
      lp = filter(vol, "lowpass", 1200, 0.75),
      osc = ac.createOscillator(),
      sub = ac.createOscillator();
    let harmonics = new Float32Array(34);
    for (let j = 1; j < harmonics.length; j++)
      harmonics[j] =
        ((j % 2 ? 0.38 : 1) * (1 + 0.26 * Math.sin(i + j * 1.7))) /
        Math.pow(j, 0.68);
    osc.setPeriodicWave(ac.createPeriodicWave(new Float32Array(34), harmonics));
    osc.connect(lp);
    osc.start();
    sub.type = "triangle";
    sub.connect(gainNode(lp, 0.32));
    sub.start();
    let rasp = noise(240, 0.65, "bandpass", lp);
    rasp.amp.value = 0.7;
    return {
      pan: pan.pan,
      amp: vol.gain,
      hz: osc.frequency,
      sub: sub.frequency,
      tone: lp.frequency,
      rasp,
    };
  });
  audioBus = {
    output,
    motors,
    skid: noise(1570, 9),
    road: noise(470),
    wind: noise(340, 0.65, "lowpass"),
    rain: noise(3700, 0.45),
    sand: noise(880, 1.4),
    turbine: noise(1490, 4),
    surf: noise(520, 0.45),
  };
}
function hitSound(kind, power) {
  if (!audioBus || muted) return;
  let now = ac.currentTime;
  if (kind == "metal" && now - lastImpact < 0.14) return;
  if (kind == "metal") lastImpact = now;
  let [hz, duration, volume] = {
    land: [155, 0.32, 1.9],
    metal: [730, 0.21, 0.86],
    shift: [1800, 0.18, 0.42],
    down: [265, 0.19, 0.8],
    thunder: [94, 2.8, 1.3],
    boost: [1180, 0.55, 0.72],
  }[kind];
  let src = ac.createBufferSource(),
    f = ac.createBiquadFilter(),
    g = ac.createGain();
  src.buffer = noiseClip;
  src.loop = true;
  f.type = "bandpass";
  f.Q.value = kind == "metal" ? 1.5 : 0.64;
  f.frequency.setValueAtTime(hz, now);
  f.frequency.exponentialRampToValueAtTime(max(48, hz * 0.21), now + duration);
  g.gain.setValueAtTime(0.001, now);
  g.gain.linearRampToValueAtTime(
    power * volume,
    now + (kind == "thunder" ? 0.16 : 0.008),
  );
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  src.connect(f);
  f.connect(g);
  g.connect(audioBus.output);
  src.start(now, Math.random());
  src.stop(now + duration + 0.03);
  if (kind == "land" || kind == "metal") {
    let o = ac.createOscillator(),
      a = ac.createGain();
    o.frequency.setValueAtTime(kind == "metal" ? 190 : 92, now);
    o.frequency.exponentialRampToValueAtTime(36, now + 0.16);
    a.gain.setValueAtTime(0.42 * power, now);
    a.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);
    o.connect(a);
    a.connect(audioBus.output);
    o.start(now);
    o.stop(now + 0.23);
  }
}
function mixRace() {
  if (!audioBus) return;
  const bus = audioBus,
    now = ac.currentTime,
    on = !muted && (state == "race" || state == "count");
  const fade = (p, v, t = 0.046) => p.setTargetAtTime(v, now, t);
  fade(bus.output.gain, on ? 0.55 : 0, 0.018);
  if (!on) return;
  for (let b of cars) {
    let m = bus.motors[b.model],
      dx = b.x - me.x,
      dz = b.y - me.y,
      dist = hypot(dx, dz);
    let load = b.i
      ? 0.68
      : autoGas || keys.arrowup || keys.w
        ? 1
        : b.v > 30
          ? 0.26
          : 0.1;
    let rpm =
      b.rpm + (state == "count" ? load * (1120 + 600 * sin(clock * 7)) : 0);
    let f =
      (rpm / 60) *
      [1, 1.5, 1.25, 0.85][b.model] *
      (1 + 0.013 * sin(clock * 27 + b.i));
    let amp =
      (0.135 + 0.095 * load) *
      (b.i ? 0.51 / (1 + (dist / 126) ** 2) : 1) *
      (b.cut > 0.045 ? 0.35 : 1);
    fade(m.amp, b.done ? 0 : amp);
    fade(m.hz, f, 0.024);
    fade(m.sub, f * 0.503);
    fade(m.rasp.hz, f * 3.1);
    fade(m.tone, 460 + rpm * 0.21 + load * 540);
    fade(
      m.pan,
      clip((dx * cos(rig.yaw) + dz * sin(rig.yaw)) / 175, -0.94, 0.94),
    );
  }
  let speed = min(1.35, abs(me.v) / 380),
    slip = abs(angle(me.a - me.velocityAngle)),
    contact = me.contact;
  fade(
    bus.skid.amp,
    clip((slip - 0.08) * 0.92, 0, 0.46) * contact * speed * (1 - 0.53 * frost),
  );
  fade(bus.skid.hz, 1050 + speed * 680 + sin(clock * 21) * 77);
  fade(
    bus.road.amp,
    speed * contact * (0.15 + wet * 0.21 + (stage == 4 ? 0.18 : 0)),
  );
  fade(bus.road.hz, 320 + speed * 380 + 820 * wet);
  fade(bus.wind.amp, 0.035 + speed * speed * 0.27 + wx[2] * 0.26);
  fade(bus.wind.hz, 170 + 150 * gust + speed * 260);
  fade(bus.rain.amp, wx[0] * (0.057 + 0.026 * gust));
  fade(bus.sand.amp, (wx[2] * 0.14 + wx[1] * 0.06) * gust);
  fade(bus.sand.hz, 370 + 490 * gust);
  fade(bus.turbine.amp, me.boost ? 0.32 : 0);
  fade(bus.turbine.hz, 1560 + speed * 1110);
  fade(
    bus.surf.amp,
    stage == 1 || stage == 5
      ? 0.11 * (1 + 0.5 * sin(clock * 1.8)) * clip((1060 - me.x) / 650, 0, 1)
      : 0,
  );
}
// Terminal speed, acceleration, brake force, turn, mass, grip and spring frequency.
const spec = [
  [384, 218, 445, 1, 1, 1, 22],
  [369, 249, 435, 1.1, 0.85, 1.04, 24],
  [410, 206, 479, 0.94, 1.04, 1.06, 26],
  [360, 201, 398, 0.91, 1.35, 0.99, 18],
];
let jumps = [];
function designJumps() {
  jumps = [];
  for (let [lo, hi] of [
    [0.24, 0.46],
    [0.6, 0.84],
  ]) {
    let best,
      score = Infinity;
    for (let j = floor(N * lo); j < N * hi; j += 2) {
      let p = pt(j),
        cost = 0;
      for (let u = -22; u <= 42; u += 4)
        cost += abs(angle(pt(j + u).a - p.a)) * (u > 0 ? 1.4 : 1);
      let grade =
        (baseHeight(pt(j + 22).x, pt(j + 22).y) - baseHeight(p.x, p.y)) / 145;
      cost += abs(grade) * 8;
      if (cost < score) {
        best = j;
        score = cost;
      }
    }
    let p = pt(best),
      a = p.a;
    jumps.push({
      x: p.x,
      z: p.y,
      dx: cos(a),
      dz: sin(a),
      h: stage == 4 || stage == 0 ? 21 : 17,
    });
    c.save();
    c.translate(p.x, p.y);
    c.rotate(a);
    rect(-99, -93, 111, 186, "#13192482");
    for (let side of [-1, 1]) {
      for (let u = -96; u < 12; u += 12)
        rect(u, side * 87 - 4, 12, 8, u % 24 ? "#161e2a" : "#ffb62c");
    }
    for (let u of [-78, -51, -24]) {
      c.strokeStyle = "#ffce49";
      c.lineWidth = 8;
      c.beginPath();
      c.moveTo(u, 67);
      c.lineTo(u + 16, 0);
      c.lineTo(u, -67);
      c.stroke();
    }
    c.restore();
  }
}
function ground(x, z) {
  let h = baseHeight(x, z);
  for (let j of jumps) {
    let a = x - j.x,
      b = z - j.z;
    if (abs(a) > 192 || abs(b) > 192) continue;
    let d = a * j.dx + b * j.dz;
    if (d < -108 || d > 68) continue;
    let side = clip((146 - abs(b * j.dx - a * j.dz)) / 47, 0, 1);
    h +=
      j.h *
      side *
      side *
      (3 - 2 * side) *
      (d < 0 ? ((d + 108) / 108) ** 1.65 : 0.5 + 0.5 * cos((d * PI) / 68));
  }
  return h;
}
function resetCar(b) {
  Object.assign(b, {
    height: ground(b.x, b.y),
    lift: 0,
    vY: 0,
    roll: 0,
    nose: 0,
    rollRate: 0,
    pitchRate: 0,
    air: 0,
    contact: 1,
    kickX: 0,
    kickZ: 0,
    yawKick: 0,
    charge: 0,
    gear: 1,
    rpm: 1060,
    cut: 0,
    wallTime: -2,
    landing: -2,
    springs: Array.from({ length: 4 }, () => ({ last: null, travel: 0 })),
  });
  chassis(b, 0, 0);
}
function chassis(b, dt, acc) {
  let [, , , , mass, , omega] = spec[b.model];
  const track = 15.4,
    axle = liveries[b.model][6] - 10,
    dx = cos(b.a),
    dz = sin(b.a);
  let vertical = 0,
    roll = 0,
    pitch = 0,
    n = 0,
    gravity = 505,
    sum = 0,
    sideSum = 0,
    axleSum = 0;
  for (let i = 0; i < 4; i++) {
    let w = b.springs[i],
      side = i < 2 ? -1 : 1,
      end = i % 2 ? 1 : -1;
    let x = b.x - dz * track * side - dx * axle * end,
      z = b.y + dx * track * side - dz * axle * end;
    let curb = hypot(b.x - pt(b.idx).x, b.y - pt(b.idx).y) > 74;
    let bed =
      ground(x, z) +
      (curb ? 0.62 * sin(0.21 * b.distance + end) : 0) +
      (stage == 4 ? 0.32 * sin(x * 0.32 + z * 0.21) : 0);
    let mount = b.height + track * side * b.roll - axle * end * b.nose;
    let speed = b.vY + track * side * b.rollRate - axle * end * b.pitchRate;
    let roadV =
      dt && w.last !== null ? clip((bed - w.last) / dt, -220, 220) : 0;
    w.last = bed;
    sum += bed;
    sideSum += side * bed;
    axleSum -= end * bed;
    let compression = bed - mount;
    let force =
      compression < -3
        ? 0
        : clip(
            gravity +
              omega * omega * compression +
              1.18 * omega * (roadV - speed),
            0,
            gravity * 7,
          );
    if (force > 0) n++;
    w.travel = dt ? clip(compression, -2.6, b.model == 3 ? 3.4 : 2.3) : 0;
    vertical += force * 0.25;
    pitch -= (end * force * 0.25) / axle;
    roll += (side * force * 0.25) / track;
  }
  if (!dt) {
    b.height = sum / 4;
    b.nose = axleSum / (axle * 4);
    b.roll = sideSum / (track * 4);
    return;
  }
  const prior = b.air;
  b.contact = n * 0.25;
  if (n === 0) b.air += dt;
  else {
    if (prior > 0.13 && time - b.landing > 0.42) {
      b.landing = time;
      if (!b.i) {
        shake = max(shake, min(6, prior * 14));
        hitSound("land", clip(prior * 2, 0.32, 0.95));
      }
      for (let k = 0; k < 9; k++)
        fx.push({
          x: b.x + (randomFX() - 0.5) * 38,
          y: b.y + (randomFX() - 0.5) * 44,
          t: 0.4,
        });
    }
    b.air = 0;
  }
  let lateral =
    b.steer * min(1, abs(b.v) / 275) * (0.063 + (b.model == 3 ? 0.02 : 0));
  b.pitchRate +=
    (pitch +
      clip(acc * 0.00016, -0.069, 0.048) * omega ** 2 * b.contact -
      (n ? 0 : 0.94)) *
    dt;
  b.rollRate += (roll + lateral * omega ** 2 * b.contact) * dt;
  b.pitchRate = clip(b.pitchRate, -3.8, 3.8) * (n ? 1 : Math.exp(-5 * dt));
  b.rollRate = clip(b.rollRate, -3.8, 3.8) * (n ? 1 : Math.exp(-6 * dt));
  b.nose = clip(b.nose + b.pitchRate * dt, -0.58, 0.58);
  b.roll = clip(b.roll + b.rollRate * dt, -0.53, 0.53);
  b.vY += dt * (vertical - gravity);
  b.height += dt * b.vY;
  let road = ground(b.x, b.y);
  if (b.height < road - 2.5) {
    b.height = road - 2.5;
    b.vY = max(0, b.vY);
  }
  b.lift = max(0, b.height - road);
}
function gearbox(b, dt, gas) {
  const speed = abs(b.v),
    ratio = [0, 98, 166, 239, 319, 410, 570];
  b.cut = max(0, b.cut - dt);
  let g = b.gear;
  if (!b.cut && b.air < 0.045) {
    if (g < 6 && speed > ratio[g]) b.gear++;
    else if (g > 1 && speed < ratio[g - 1] * 0.78) b.gear--;
    if (g != b.gear) {
      b.cut = 0.105;
      if (!b.i) hitSound(g < b.gear ? "shift" : "down", 0.48);
    }
  }
  let target =
    960 +
    (speed / ratio[b.gear]) * 6030 +
    (gas ? 280 : 0) +
    (b.air > 0.055 && gas ? 1850 : 0);
  b.rpm += (clip(target, 930, 7650) - b.rpm) * ease(16, dt);
}
function collide(a, b) {
  if (
    a.cloak ||
    b.cloak ||
    abs(a.height - b.height) > 17 ||
    hypot(a.x - b.x, a.y - b.y) > 73
  )
    return;
  let depth = 0,
    nx,
    nz,
    armA,
    armB;
  for (let i of [-1, 1])
    for (let j of [-1, 1]) {
      let p = i * (liveries[a.model][6] - 16),
        q = j * (liveries[b.model][6] - 16);
      let x = b.x + cos(b.a) * q - a.x - cos(a.a) * p,
        z = b.y + sin(b.a) * q - a.y - sin(a.a) * p,
        d = hypot(x, z) || 0.01;
      if (35 - d > depth) {
        depth = 35 - d;
        nx = x / d;
        nz = z / d;
        armA = p;
        armB = q;
      }
    }
  if (depth <= 0) return;
  let A = (a.guard ? 0.16 : 1) / spec[a.model][4],
    B = (b.guard ? 0.16 : 1) / spec[b.model][4];
  let speed =
    (cos(a.velocityAngle) * a.v +
      a.kickX -
      cos(b.velocityAngle) * b.v -
      b.kickX) *
      nx +
    (sin(a.velocityAngle) * a.v +
      a.kickZ -
      sin(b.velocityAngle) * b.v -
      b.kickZ) *
      nz;
  if (speed > 80) {
    for (let o of [a, b])
      if (time - (o.hitTime ?? -1) > 0.6) {
        o.hitTime = time;
        damage(o, min(10, speed * 0.036));
      }
  }
  if (!a.i && speed > 52) {
    hitSound("metal", min(0.86, speed / 300));
    shake = max(shake, min(4, speed * 0.017));
  }
  for (let [o, share, arm] of [
    [a, -A, armA],
    [b, B, armB],
  ]) {
    let amount = share / (A + B),
      j = max(0, speed) * 1.18 * amount;
    o.x += nx * depth * amount;
    o.y += nz * depth * amount;
    let f = nx * cos(o.velocityAngle) + nz * sin(o.velocityAngle);
    o.v += f * j;
    o.kickX += j * (nx - f * cos(o.velocityAngle));
    o.kickZ += j * (nz - f * sin(o.velocityAngle));
    o.yawKick = clip(
      o.yawKick + j * arm * (cos(o.a) * nz - sin(o.a) * nx) * 0.00062,
      -1.35,
      1.35,
    );
  }
}

function drive(b, raw, dt, level) {
  const speed = abs(b.v),
    fast = clip((speed - 105) / 275, 0, 1);
  const reverse = b.v < 0;
  const aimed =
    keys.shift && !reverse && speed > 132 && (raw || abs(b.steer) > 0.22);
  b.slide += ((aimed ? 1 : 0) - b.slide) * ease(aimed ? 9 : 6, dt);
  const rate = !raw ? 21 : b.steer * raw < 0 ? 19 : 13 - fast * 5;
  b.steer += (raw - b.steer) * ease(rate, dt);
  const yaw =
    spec[b.model][3] *
    (2.92 - 0.91 * fast + 0.86 * b.slide) *
    min(1, speed / 83);
  b.a += b.steer * yaw * dt * (reverse ? -1 : 1);
  const grip =
    spec[b.model][5] *
    course[4] *
    (gripFactor(false) +
      save.parts[chosen][0] * 1.2 +
      (b.model == 3 ? 4 : 0) +
      level);
  const slip = angle(b.a - b.velocityAngle);
  // Settle the nose toward the actual travel direction on lift-off.
  if (!raw || raw * slip < 0) b.a -= slip * ease(4.5, dt);
  b.velocityAngle +=
    angle(b.a - b.velocityAngle) *
    ease(speed < 80 ? 34 : grip * (1 - b.slide) + 3.5 * b.slide, dt);
  b.a = b.velocityAngle + clip(angle(b.a - b.velocityAngle), -0.72, 0.72);
  b.v *= Math.exp(-dt * (0.36 * b.slide + 0.07 * fast) * abs(b.steer));
  b.distance += dt * b.v;
  let marking =
    b.contact > 0 &&
    ((abs(slip) > 0.22 && speed > 100) || (frost > 0.3 && speed > 40));
  if (
    b.slide > 0.35 &&
    abs(slip) > 0.23 &&
    b.contact > 0.25 &&
    !b.boost &&
    speed > 135 &&
    b.wallTime < time - 0.25
  ) {
    let prev = b.charge;
    b.charge = min(
      1,
      b.charge + (dt * min(0.88, abs(slip) * 1.6) * speed) / 325,
    );
    if (prev < 1 && b.charge == 1) {
      notice("氮气就绪 · F");
      beep(860);
    }
  }
  if (marking && b.mark) {
    let len = hypot(b.mark.x - b.x, b.mark.y - b.y);
    if (len >= 6) {
      for (let s of [-13, 13]) {
        let u = b.x - 19 * cos(b.a) - s * sin(b.a),
          v = b.y - 19 * sin(b.a) + s * cos(b.a);
        let du = b.mark.x - 19 * cos(b.mark.a) - s * sin(b.mark.a) - u,
          dv = b.mark.y - 19 * sin(b.mark.a) + s * cos(b.mark.a) - v;
        tracks.push({
          x: u + du / 2,
          z: v + dv / 2,
          a: Math.atan2(du, dv),
          len: hypot(du, dv) + 1,
          t: time,
        });
      }
      b.mark = null;
    }
  }
  if (!marking) b.mark = null;
  else if (!b.mark) b.mark = { x: b.x, y: b.y, a: b.a };
  while (tracks.length && (tracks.length > 240 || time - tracks[0].t > 4))
    tracks.shift();
}
function chase(dt) {
  const r = rig,
    v = me.v,
    f = clip(abs(v) / 380, 0, 1.28);
  r.speed += (f - r.speed) * ease(3.6, dt);
  const q = pt(me.idx + 22),
    roadAngle = Math.atan2(q.y - pt(me.idx).y, q.x - pt(me.idx).x);
  const travel = me.velocityAngle + 0.22 * angle(me.a - me.velocityAngle);
  const bend = v > 50 ? clip(angle(roadAngle - travel), -0.78, 0.78) : 0;
  const heading = travel + 0.36 * bend;
  const yawTarget = follow ? heading + PI / 2 : 0;
  r.yaw += clip(angle(yawTarget - r.yaw) * ease(6, dt), -2.65 * dt, 2.65 * dt);
  const distance = clip(v * 0.43, -48, 184),
    look = travel + 0.72 * bend;
  r.leadX += (distance * cos(look) - r.leadX) * ease(5, dt);
  r.leadZ += (distance * sin(look) - r.leadZ) * ease(5, dt);
  r.x += (me.x - r.x) * ease(18, dt);
  r.z += (me.y - r.z) * ease(18, dt);
  r.h +=
    (baseHeight(me.x, me.y) +
      0.29 * (me.height - baseHeight(me.x, me.y)) -
      r.h) *
    ease(7, dt);
}

function init() {
  resetEffects();
  shots = [];
  sparks = [];
  shake = received = 0;
  cars = ["#ffcc21", "#f14335", "#37cdf9", "#efeff9"].map((color, i) => ({
    color,
    x: 457 + (i % 2) * 86,
    y: 1190 + floor(i / 2) * 100,
    a: -PI / 2,
    v: 0,
    i,
    idx: N - (i < 2 ? 6 : 21),
    lap: -1,
    progress: -40 - floor(i / 2) * 100,
    steer: 0,
    slide: 0,
    distance: 0,
    pitch: 0,
    velocityAngle: -PI / 2,
    spin: 0,
    item: i ? 0 : 4,
    boost: 0,
    guard: 0,
    slow: 0,
    done: 0,
  }));
  me = cars[0];
  resetRig();
  selectCar(0);
  boxes = [];
  fx = [];
  time = ttl = 0;
  count = 3;
  for (let b of cars) {
    b.maxHP = b.hp = b.i
      ? 100
      : 100 + save.parts[chosen][2] * 14 + floor(chosen / 4) * 5;
    b.out = 0;
    b.cloak = 0;
    if (eventId == 2) {
      b.item = 0;
      if (b.i) b.done = 1e6;
    }
  }
  if (eventId != 2)
    for (let i = 65; i < N - 25; i += 135)
      for (let k of [-44, 44]) {
        let p = pt(i);
        boxes.push({ x: p.x - k * sin(p.a), y: p.y + k * cos(p.a), wait: 0 });
      }
}
$("#backRoute").onclick = () => choose(stage);
function mode(s) {
  state = s;
  let live = ["race", "count"].includes(s);
  $("nav").hidden = s == "replay" || s == "end";
  veil.hidden = live || s == "replay";
  touch.hidden = pauseBtn.hidden = !live;
  go.textContent = s == "pause" ? "继续比赛" : "开始比赛";
  document.body?.classList.toggle("paused", s == "pause");
  if (!live) {
    for (let id of fingers.keys()) release(id);
    keys = {};
  }
  mixRace();
  if (s == "pause")
    $("#desc").textContent = course[0] + "　/　" + kinds[eventId];
}
function start() {
  if (state == "replay" || modal) return;
  then = null;
  try {
    ac ??= new AudioContext();
    ac.resume();
    engineAudio();
  } catch {}
  init();
  mode("count");
  beep(400);
}
function toggle() {
  if (state == "replay" || modal) return;
  if (state == "pause") mode(prev);
  else if (!veil.hidden) return;
  else {
    prev = state;
    mode("pause");
  }
}
go.onclick = () => (state == "pause" ? toggle() : start());
pauseBtn.onclick = toggle;
$("#sound").onclick = (e) => {
  muted = !muted;
  mixRace();
  e.currentTarget.textContent = "声音 " + (muted ? "关" : "开");
  beep(750);
};
onblur = () => {
  if (veil.hidden) toggle();
};
onkeydown = (e) => {
  let k = e.key.toLowerCase();
  if (
    [" ", "enter", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(
      k,
    )
  )
    e.preventDefault();
  if (e.repeat) return;
  if (modal) {
    if (k == "escape") $("#closeSheet").onclick();
    else if (modal == "end" && k == "enter") {
      home();
      start();
    }
    return;
  }
  if (state == "replay") return;
  if (
    (state == "menu" || state == "end") &&
    ["arrowleft", "arrowright"].includes(k)
  ) {
    choose(stage + (k == "arrowleft" ? -1 : 1));
    return;
  }
  if (k == "l") $("#day").onclick();
  else if (k == "c") $("#camera").onclick();
  else if (k == "r") start();
  else if (k == "p" || k == "escape") toggle();
  else if (!veil.hidden && (k == "enter" || k == " ")) go.click();
  else keys[k] = true;
};
onkeyup = (e) => (keys[e.key.toLowerCase()] = false);
const fingers = new Map();
function release(id) {
  let old = fingers.get(id);
  fingers.delete(id);
  if (old && ![...fingers.values()].includes(old)) {
    keys[old.dataset.k] = false;
    old.classList.remove("held");
  }
}
for (let b of touch.querySelectorAll("button")) {
  b.onpointerdown = (e) => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, b);
    keys[b.dataset.k] = true;
    b.classList.add("held");
  };
  b.onpointermove = (e) => {
    if (!fingers.has(e.pointerId) || b.parentNode.id != "steer") return;
    let r = b.parentNode.getBoundingClientRect(),
      next = b.parentNode.children[+(e.clientX > r.left + r.width / 2)];
    if (fingers.get(e.pointerId) != next) {
      release(e.pointerId);
      fingers.set(e.pointerId, next);
      keys[next.dataset.k] = true;
      next.classList.add("held");
    }
  };
  b.onpointercancel =
    b.onpointerup =
    b.onlostpointercapture =
      (e) => release(e.pointerId);
}
function setAuto(on) {
  autoGas = on;
  $("#auto").textContent = on ? "自动油门 ✓" : "手动油门";
  $("#auto").className = on ? "active" : "";
  try {
    localStorage.dustAuto = +on;
  } catch {}
}
function mobileInit() {
  for (let el of document.querySelectorAll("[data-icon]"))
    el.innerHTML = ico(el.dataset.icon);
  let auto = false;
  try {
    auto = localStorage.dustAuto == "1";
  } catch {}
  setAuto(auto);
  $("#auto").onclick = () => setAuto(!autoGas);
  $("#retry").onclick = start;
  $("#full").hidden = $("#rotateFull").hidden = !document.fullscreenEnabled;
  $("#full").onclick = $("#rotateFull").onclick = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }
      await document.documentElement.requestFullscreen();
      await screen.orientation.lock("landscape");
    } catch {}
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && veil.hidden) toggle();
  });
}

const items = ["空", "涡轮", "护盾", "脉冲", "火箭", "地雷", "油污", "隐身"],
  angle = (a) => Math.atan2(sin(a), cos(a));
function notice(t) {
  msg = t;
  ttl = 1.4;
}
function use(b) {
  if (!b.item) return;
  if (b.item == 1) {
    b.boost = 1.8;
    if (!b.i) hitSound("boost", 1);
  }
  if (b.item == 2) {
    b.guard = 5;
    b.slow = 0;
  }
  if (b.item == 3) {
    fx.push({ x: b.x, y: b.y, t: 0.45, ring: true });
    for (let o of cars)
      if (
        o != b &&
        !o.guard &&
        !o.cloak &&
        !o.done &&
        hypot(o.x - b.x, o.y - b.y) < 300
      ) {
        o.slow = 1.6;
        if (o == me) notice("受到脉冲干扰");
      }
  }
  if (b.item == 6)
    oil.push({
      x: b.x - 37 * cos(b.a),
      z: b.y - 37 * sin(b.a),
      a: b.a,
      t: time,
      by: b,
    });
  if (b.item == 7) b.cloak = 4;
  if (b.item == 4 || b.item == 5) {
    let d = b.item == 4 ? 32 : -44;
    shots.push({
      owner: b,
      type: b.item,
      x: b.x + cos(b.a) * d,
      y: b.y + sin(b.a) * d,
      a: b.a,
      idx: b.idx,
      age: 0,
    });
    beep(b.item == 4 ? 530 : 225);
  }
  if (!b.i) {
    notice(items[b.item] + " 已启动");
    beep(920);
  }
  b.item = 0;
}

function step(dt) {
  if (state == "replay") {
    slowTime += dt;
    if (slowTime >= 3.8) {
      mode("end");
      openSheet("end");
    }
    return;
  }
  if (state == "count") {
    let old = Math.ceil(count);
    count -= dt;
    if (Math.ceil(count) != old) beep(count > 0 ? 400 : 880, 0.25);
    if (count <= 0) mode("race");
    return;
  }
  if (state != "race") return;
  time += dt;
  updateFX(dt);
  if (state != "race") return;
  ttl -= dt;
  fx = fx.filter((f) => (f.t -= dt) > 0);
  boxes.forEach((b) => (b.wait -= dt));
  for (let b of cars) {
    if (b.done) continue;
    for (let k of ["boost", "guard", "slow", "spin", "cloak"])
      b[k] = max(0, b[k] - dt);
    let p = pt(b.idx),
      steer,
      goal,
      limit = b.slow ? 130 : b.boost ? 560 : 380;
    if (!b.i) {
      steer =
        +(keys.arrowright || keys.d || 0) - (keys.arrowleft || keys.a || 0);
      goal =
        keys.arrowdown || keys.s
          ? -140
          : autoGas || keys.arrowup || keys.w
            ? limit
            : 0;
      if (keys[" "]) {
        use(b);
        keys[" "] = false;
      }
    } else {
      let q = pt(b.idx + 15),
        offset = (b.i - 2) * 40;
      steer = max(
        -1,
        min(
          1,
          angle(
            Math.atan2(
              q.y + cos(q.a) * offset - b.y,
              q.x - sin(q.a) * offset - b.x,
            ) - b.a,
          ) * 2.6,
        ),
      );
      goal = min(
        limit,
        367 -
          b.i * 7 -
          83 * min(1, abs(angle(pt(b.idx + 33).a - p.a))) +
          (b.boost ? 160 : 0),
      );
      if (b.item && rand() < dt * 0.8) use(b);
    }
    let level = b.i ? 0 : save.level[chosen],
      tier = b.i ? 0 : floor(chosen / 4);
    if (!b.i && keys.f) {
      keys.f = false;
      if (b.charge >= 1 && !b.boost) {
        b.boost = 2.1;
        b.charge = 0;
        hitSound("boost", 1);
        notice("氮气加速");
      }
    }
    let cfg = spec[b.model],
      gas = goal > 0;
    if (!b.i && gas) goal += cfg[0] - 380 + level * 9 + tier * 10;
    gearbox(b, dt, gas);
    let oldV = b.v;
    let acc =
      b.v > goal
        ? goal < 0
          ? b.v > 0
            ? cfg[2] + (b.i ? 0 : save.parts[chosen][1] * 24)
            : 145
          : goal == 0
            ? 111
            : 320
        : (cfg[1] + level * 12 + tier * 11) *
          (b.cut > 0.04 ? 0.48 : 1) *
          (b.boost ? 1.68 : 1);
    if (b.air > 0.04) acc = 0;
    b.v += max(-acc * dt, min(acc * dt, goal - b.v));
    if (b.i)
      b.a +=
        steer *
        dt *
        2.95 *
        (b.air > 0.04 ? 0.24 : 1) *
        min(1, abs(b.v) / 72) *
        (b.v < 0 ? -1 : 1);
    let slope =
      (ground(b.x + cos(b.a) * 10, b.y + sin(b.a) * 10) - ground(b.x, b.y)) *
      0.1;
    if (abs(b.v) > 12 && b.contact) b.v -= dt * 185 * slope;
    if (b.i) {
      b.distance += dt * b.v;
      b.steer = steer;
    }
    b.pitch +=
      (max(-0.06, min(0.045, ((b.v - oldV) / dt) * 0.00016)) - b.pitch) *
      dt *
      7;
    if (b.air > 0.04) {
      b.distance += b.i ? 0 : dt * b.v;
      b.mark = null;
      if (!b.i) b.a += steer * dt * 0.34;
    } else if (b.i) {
      let grip =
        course[4] * (gripFactor(true) + (b.model == 3 ? 5 : 0) + level);
      b.velocityAngle +=
        angle(b.a - b.velocityAngle) * min(1, dt * (abs(b.v) < 80 ? 35 : grip));
    } else drive(b, steer, dt, level);
    b.a += b.yawKick * dt;
    b.yawKick *= Math.exp(-6 * dt);
    b.x += (cos(b.velocityAngle) * b.v + b.kickX) * dt;
    b.y += (sin(b.velocityAngle) * b.v + b.kickZ) * dt;
    b.kickX *= Math.exp(-5 * dt);
    b.kickZ *= Math.exp(-5 * dt);
    chassis(b, dt, (b.v - oldV) / dt);
    let bestD = Infinity,
      ix = b.idx;
    for (let j = b.idx - 10; j <= b.idx + 10; j++) {
      let q = pt(j),
        d = hypot(q.x - b.x, q.y - b.y);
      if (d < bestD) {
        bestD = d;
        ix = j;
      }
    }
    if (ix >= N) b.lap++;
    if (ix < 0) b.lap--;
    b.idx = (ix + N) % N;
    p = pt(b.idx);
    b.progress = b.lap * L + p.s;
    if (bestD > 93) {
      b.x = p.x + ((b.x - p.x) * 93) / bestD;
      b.y = p.y + ((b.y - p.y) * 93) / bestD;
      if (b.i) b.v *= Math.exp(-dt * 3);
      else {
        let normal = Math.atan2(b.y - p.y, b.x - p.x),
          out = cos(b.velocityAngle - normal) * Math.sign(b.v);
        if (out > 0) {
          if (out * abs(b.v) > 50 && time - b.wallTime > 0.32) {
            b.wallTime = time;
            damage(b, min(8, out * abs(b.v) * 0.027));
            hitSound("metal", min(1, (out * abs(b.v)) / 285));
            shake = max(shake, 3);
          }

          let tangent = p.a + (cos(b.velocityAngle - p.a) < 0 ? PI : 0);
          b.v *= Math.exp(-dt * (0.45 + out * 3.6));
          b.velocityAngle += angle(tangent - b.velocityAngle) * ease(12, dt);
          b.a += angle(tangent - b.a) * ease(6, dt);
        }
      }
    }
    if (
      b.contact &&
      abs(b.v) > 90 &&
      (abs(steer) > 0.45 || bestD > 88 || b.boost) &&
      rand() < 0.55
    )
      fx.push({
        x: b.x - 24 * cos(b.a),
        y: b.y - 24 * sin(b.a),
        t: 0.42,
        boost: b.boost,
      });
    encounter(b, dt);
    if (state != "race") return;
    if (!b.item)
      for (let box of boxes)
        if (box.wait <= 0 && hypot(b.x - box.x, b.y - box.y) < 39) {
          box.wait = 5;
          b.item = b.i
            ? 1 + floor(rand() * 7)
            : [5, 1, 6, 2, 4, 7, 3][received++ % 7];
          if (!b.i) {
            notice("获得" + items[b.item]);
            beep(680);
          }
          break;
        }
    if (b.lap >= 3 && !b.done) {
      if (eventId == 3) {
        if (b.i) {
          eliminate(me);
          return;
        }
        for (let r of cars)
          if (r.i && !r.out) {
            r.out = 2;
            r.done = 1e6;
          }
      }
      b.done = time;
      if (!b.i) {
        finish(true);
        return;
      }
    }
  }
  for (let a of cars)
    for (let b of cars) if (!a.done && !b.done && a.i < b.i) collide(a, b);
  if (state != "race") return;
  raceEvents(dt);
  chase(dt);
}
function fmt(t) {
  return floor(t / 60) + ":" + (t % 60).toFixed(2).padStart(5, "0");
}
const liveries = [
  ["#ffbd08", "#fff47c", "#ad4808", "#181e29", "#ff5719", 17.5, 29, 12, 16],
  ["#f33227", "#ff8a62", "#93162a", "#fff7e6", "#172339", 17, 26, 15, 17],
  ["#16cdef", "#99f8ff", "#005997", "#172233", "#bafb36", 18, 31, 9, 14],
  ["#e0e6ec", "#ffffff", "#646d85", "#283455", "#fe4e29", 18, 31, 5, 18],
];
const names = [
  "宽体拉力车",
  "短轴掀背车",
  "低趴跑车",
  "越野皮卡",
  "烈阳 RS",
  "薄荷 GT",
  "深蓝 R",
  "荒原 X",
  "曜石 S",
  "莓红 XR",
  "银翼 LM",
  "极地 T",
];
const colors = [
  "#ffbd08",
  "#f33227",
  "#16cdef",
  "#e0e6ec",
  "#ff6624",
  "#50edb3",
  "#4478ff",
  "#aec453",
  "#595370",
  "#eb4890",
  "#b6cee2",
  "#54a9a5",
];
const rims = ["#d5deed", "#fbb640", "#323646", "#ff6d47"];
const kinds = ["自由竞速", "六站锦标赛", "计时赛", "淘汰赛", "生存赛"];
const rules = [
  "三圈四车，争夺冠军。绿色加号区可修复车损。",
  "依次跑完六条赛道，按名次得 10 / 6 / 4 / 2 分。积分相同时按末站名次排名，前三名有额外奖金。",
  "独自挑战三圈，关闭对手与道具。刷新本赛道计时纪录后，下次可追赶自己的幽灵车。",
  "领跑者每跑完一圈，末位出局。坚持到最后获胜。",
  "三圈内耐久归零立即出局。伤害加倍，维修区仍可使用。",
];
let save = { cash: 0, races: 0, wins: 0, level: [0, 0, 0, 0] };
try {
  let old = JSON.parse(localStorage.dust3Dcareer);
  if (old?.level?.length >= 4) save = old;
} catch {}
function ensure(key, n, create) {
  save[key] ??= [];
  for (let i = 0; i < n; i++) save[key][i] ??= create(i);
}
ensure("level", 12, () => 0);
ensure("parts", 12, () => [0, 0, 0]);
ensure("owned", 12, (i) => i < 4);
ensure("paint", 12, (i) => colors[i]);
ensure("rim", 12, () => 0);
ensure("stars", 6, () => 0);
save.cup ??= { next: 0, pts: [0, 0, 0, 0] };
save.titles ??= 0;
let chosen = save.owned[save.selected] ? save.selected : 0,
  eventId = 0,
  preview = 0,
  modal = "",
  record = [],
  ghostData = [],
  driftScore = 0,
  lastPlace = 1,
  driftTotal = 0,
  elimLap = 0,
  result = null,
  slowTime = 0,
  storageFailed = false;
const $panel = () => $("#sheet"),
  cost = (i) =>
    i < 4 ? 0 : i < 8 ? 700 + 100 * (i - 4) : 1500 + 150 * (i - 8);
function persist() {
  save.selected = chosen;
  try {
    localStorage.dust3Dcareer = JSON.stringify(save);
  } catch {
    storageFailed = true;
  }
}
function paintCar(b, index) {
  let model = vehicles[b.model],
    paint = save.paint[index];
  b.color = paint;
  for (let m of extraBeams[b.model].paintwork) m.color.set(paint);
  model.hub.color.set(rims[save.rim[index]]);
  model.aero.visible = index >= 4;
  model.pro.visible = index >= 8;
}
function starsAt(i) {
  return [1, 2, 4].map((v) => (save.stars[i] & v ? "★" : "☆")).join("");
}
const icons = {
  flag: "M5 28V5Q11 1 18 5T29 5V19Q23 22 17 19T5 19M5 12Q11 8 18 12T29 12M13 4V17M21 6V20",
  car: "M3 23V15L6 13L10 6H22L26 13L29 15V23H3M6 13H26M7 18H11M21 18H25M6 24V26M26 24V26",
  up: "M6 24L16 15L26 24M6 15L16 6L26 15",
  full: "M5 12V5H12M20 5H27V12M27 20V27H20M12 27H5V20",
  cup: "M9 4H23V12Q23 21 16 21T9 12ZM9 7H4Q4 17 10 16M23 7H28Q28 17 22 16M16 21V27M10 28H22",
  timer: "M27 18A11 11 0 1 1 5 18A11 11 0 1 1 27 18M12 3H20M16 7V3M16 18L21 12",
  cross: "M5 5L27 27M27 5L5 27M5 12V5H12M20 5H27V12",
  shield: "M16 3L28 8Q28 23 16 29Q4 23 4 8ZM16 11V21M11 16H21",
};
const ico = (k) =>
  '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><path d="' +
  icons[k] +
  '"/></svg>';
let tabIndex = 0,
  autoGas = false,
  modeChoice = 0;
const num = (i) => String(i + 1).padStart(2, "0");
function updateGarage() {
  $("#stats").innerHTML =
    "<b>" +
    save.cash.toLocaleString() +
    " CR</b>　" +
    save.wins +
    " 胜 / " +
    save.races +
    " 场";
  $("#vehicle").textContent = names[chosen];
  $("#kind").textContent =
    kinds[eventId] + (eventId == 1 ? " " + (save.cup.next + 1) + "/6" : "");
  $("#challenges").textContent = starsAt(stage);
}
function landscape(i) {
  const [sky, land, ink] = [
    ["#ff9658", "#b44c31", "#64292a"],
    ["#53c9f4", "#278daf", "#105075"],
    ["#94cdfa", "#fff", "#466797"],
    ["#6d64c5", "#39396f", "#20223d"],
    ["#9cd999", "#469981", "#14504a"],
    ["#ffb26b", "#707782", "#313d53"],
  ][i];
  let back = [
    "M0 88L34 75L44 36H89L98 65L150 76L161 19H188L198 72L246 82L259 47H285L300 83",
    "M0 77L40 44L80 51L130 80H300",
    "M0 85L75 24L115 65L182 12L265 84L300 56",
    "M0 78V34H49V54H66V17H93V61H140V31H177V76H212V10H254V44H300",
    "M0 84Q48 -10 120 70Q198 -27 300 70",
    "M0 69H60V45H120V66H180V49H219V73H300",
  ][i];
  let detail = [
    '<path d="M0 62H24L30 81L125 110H205L252 87L256 64H300V140H0"/>',
    '<path d="M0 96Q80 82 140 103T300 83V140H0M63 84L87 48V84M89 84V56L105 84M58 87H110L100 93H68"/>',
    '<path fill="#87addb" d="M182 12L265 84L212 62L189 65L195 49Z"/>' +
      Array.from(
        { length: 17 },
        (_, j) =>
          '<path d="M' +
          j * 19 +
          " 120l14 -" +
          (33 + ((j * 17) % 43)) +
          " 14 " +
          (33 + ((j * 17) % 43)) +
          'Z"/>',
      ).join(""),
    Array.from(
      { length: 12 },
      (_, j) =>
        '<path d="M' +
        j * 26 +
        " 140v-" +
        (54 + ((j * 41) % 46)) +
        'h23V140Z"/><path stroke="#ff86be" stroke-dasharray="3 4" d="M' +
        (j * 26 + 7) +
        ' 100v-29"/>',
    ).join(""),
    '<path d="M0 41Q70 121 189 80T300 67V140H0M56 100L50 39Q29 42 21 58Q23 35 44 33Q29 24 24 28Q43 13 52 31Q76 12 86 38L58 36Q80 40 77 61L55 41L65 100"/>',
    '<path stroke="' +
      ink +
      '" stroke-width="5" fill="none" d="M65 100V21L116 40H16L65 21M82 40V90M108 40V62M200 92V29L265 54H160L200 29M220 54V97"/><path d="M0 88H300V140H0"/>',
  ][i];
  let pts = routes[i][7],
    p = "M" + pts[0];
  pts.forEach((a, j) => {
    let n = pts.length,
      b = pts[(j + 1) % n],
      c = pts[(j + n - 1) % n],
      d = pts[(j + 2) % n];
    p +=
      "C" +
      a.map((x, k) => x + (b[k] - c[k]) / 6) +
      " " +
      b.map((x, k) => x - (d[k] - a[k]) / 6) +
      " " +
      b;
  });
  return (
    '<svg class="scene" viewBox="0 0 300 140" preserveAspectRatio="none"><rect width="300" height="140" fill="' +
    sky +
    '"/><circle fill="#fff2bf" cx="124" cy="40" r="23"/><path fill="' +
    land +
    '" d="' +
    back +
    'V140H0Z"/><g fill="' +
    ink +
    '">' +
    detail +
    '</g></svg><svg class="trace" viewBox="260 130 2460 1980"><path d="' +
    p +
    '" fill="none" stroke="#101621" stroke-width="155"/><path d="' +
    p +
    '" fill="none" stroke="white" stroke-width="76"/><circle cx="500" cy="1150" r="130" fill="#ffca29" stroke="#141d2c" stroke-width="42"/></svg>'
  );
}

function fitCar(index) {
  let model = index % 4;
  for (let b of cars) {
    b.model = b.i == 0 ? model : b.i == model ? 0 : b.i;
    b.color = liveries[b.model][0];
    resetCar(b);
    let m = vehicles[b.model];
    for (let mat of extraBeams[b.model].paintwork) mat.color.set(b.color);
    m.hub.color.set(rims[0]);
    m.aero.visible = m.pro.visible = false;
  }
  paintCar(me, index);
}
function selectCar(delta) {
  if (delta) {
    do {
      chosen = (chosen + delta + 12) % 12;
    } while (!save.owned[chosen]);
    persist();
  }
  fitCar(chosen);
  updateGarage();
}
$("#pick").onclick = () => {
  tabIndex = 0;
  preview = chosen;
  openSheet("garage");
};
function closeSheet() {
  orbitAngle = 0;
  if (modal == "garage") selectCar(0);
  modal = "";
  $("nav").hidden = false;
  $panel().hidden = true;
}
let orbitAngle = 0;
function attachOrbit() {
  const area = $("#orbit");
  if (!area) return;
  let x = null;
  area.onpointerdown = (e) => {
    x = e.clientX;
    area.setPointerCapture(e.pointerId);
  };
  area.onpointermove = (e) => {
    if (x != null) {
      orbitAngle += ((e.clientX - x) * 9) / w;
      x = e.clientX;
    }
  };
  area.onlostpointercapture = () => (x = null);
}
function openSheet(kind) {
  modal = kind;
  $("nav").hidden = true;
  $panel().hidden = false;
  let title = "",
    text = "",
    action = (id, name, disabled = false, cls = "") =>
      '<button class="' +
      cls +
      '" data-do="' +
      id +
      '" ' +
      (disabled ? "disabled" : "") +
      ">" +
      name +
      "</button>";
  if (kind == "garage") {
    let i = preview,
      l = save.level[i],
      owned = save.owned[i],
      d = spec[i % 4],
      tier = floor(i / 4);
    title = "我的车库 <b>" + save.cash.toLocaleString() + " CR</b>";
    fitCar(i);
    text =
      '<div class="bay"><div class="tabs">' +
      ["选车", "性能升级", "外观"]
        .map((n, j) => action("tab" + j, n, false, j == tabIndex ? "on" : ""))
        .join("") +
      "</div>";
    if (!tabIndex)
      text +=
        '<div class="rack">' +
        names
          .map((n, j) =>
            action(
              "car" + j,
              '<em style="background:' +
                save.paint[j] +
                '"></em>' +
                n +
                "<small>" +
                (save.owned[j]
                  ? j == chosen
                    ? "出赛中"
                    : "已拥有"
                  : cost(j) + " CR") +
                "</small>",
              false,
              j == i ? "on" : "",
            ),
          )
          .join("") +
        "</div>";
    else if (tabIndex == 1)
      text +=
        '<div class="parts">' +
        ["引擎", "轮胎", "制动", "装甲"]
          .map((n, j) => {
            let v = j ? save.parts[i][j - 1] : l,
              p = (j ? 200 : 300) * (v + 1);
            return action(
              "part" + j,
              "<span>" +
                n +
                "<small>" +
                ["极速 +4.9 km/h", "抓地力 +1.2", "制动力 +24", "耐久 +14"][j] +
                '</small></span><span class="meter">' +
                [0, 1, 2]
                  .map((x) => '<u class="' + (x < v ? "lit" : "") + '"></u>')
                  .join("") +
                "</span><b>" +
                (v >= 3 ? "已满级" : !owned ? "未拥有" : p + " CR") +
                "</b>",
              !owned || v >= 3 || p > save.cash,
            );
          })
          .join("") +
        "</div>";
    else
      for (let [key, list, label] of [
        ["paint", colors, "车漆"],
        ["rim", rims, "轮毂"],
      ]) {
        text +=
          '<div class="swatches"><strong>' +
          label +
          "</strong>" +
          list
            .map((col, j) =>
              action(
                key + j,
                '<span aria-label="' +
                  label +
                  (j + 1) +
                  '" style="background:' +
                  col +
                  '"></span>',
                !owned,
                (key == "paint" ? save.paint[i] == col : save.rim[i] == j)
                  ? "selected"
                  : "",
              ),
            )
            .join("") +
          "</div>";
      }
    text +=
      '</div><div id="orbit" title="拖动查看车身"></div><div class="model"><small>' +
      ["基础版", "竞技版", "旗舰版"][tier] +
      "　/　" +
      ["均衡", "灵活", "高速", "稳定"][i % 4] +
      "</small><strong>" +
      names[i] +
      "</strong>极速 " +
      Math.round(0.54 * (d[0] + l * 9 + tier * 10)) +
      " km/h　耐久 " +
      (100 + save.parts[i][2] * 14 + tier * 5) +
      "</div>";
    text += owned
      ? action(
          "equip",
          chosen == i ? "完成改装" : "设为出赛车",
          false,
          "primary",
        )
      : action(
          "buy",
          (save.cash < cost(i)
            ? "购买还差 " + (cost(i) - save.cash)
            : "购买并出赛　" + cost(i)) + " CR",
          save.cash < cost(i),
          "primary",
        );
  } else if (kind == "events") {
    title = "比赛模式";
    let m = modeChoice;
    text =
      '<div class="modes">' +
      kinds
        .map((n, i) =>
          action(
            "focus" + i,
            ico(["flag", "cup", "timer", "cross", "shield"][i]) +
              n +
              (eventId == i ? "<small>当前</small>" : ""),
            false,
            i == m ? "on" : "",
          ),
        )
        .join("") +
      '</div><div class="rules"><small>EVENT　/　' +
      num(m) +
      "</small><h3>" +
      kinds[m] +
      "</h3><p>" +
      rules[m] +
      "</p>";
    if (m == 1)
      text +=
        "<b>第 " +
        (save.cup.next + 1) +
        " 站　" +
        routes[save.cup.next][0] +
        "　夺冠 " +
        save.titles +
        " 次</b><p>" +
        save.cup.pts
          .map((p, i) => (i ? "车手 " + i : "你") + " " + p)
          .join("　") +
        "</p>";
    text += "</div>" + action("race" + m, "选择模式", false, "primary");
  } else if (kind == "challenge") {
    title =
      "选择赛道 <b>★ " +
      save.stars.reduce(
        (a, v) => a + v.toString(2).replaceAll("0", "").length,
        0,
      ) +
      " / 18</b>";
    text =
      '<div class="maps">' +
      routes
        .map((r, i) =>
          action(
            "track" + i,
            landscape(i) +
              "<em>" +
              num(i) +
              "</em><span>" +
              r[0] +
              " <b>" +
              starsAt(i) +
              "</b><small>" +
              r[1] +
              "</small></span>",
            eventId == 1 && stage != i,
            stage == i ? "on" : "",
          ),
        )
        .join("") +
      "</div>";
    text +=
      '<div class="legend">' +
      (eventId == 1
        ? "锦标赛按站次进行，切换模式后可自由选图"
        : "★ 完赛　　★ 夺冠　　★ 完赛且漂移 ≥ 500 分　　每星 +100 CR") +
      "</div>";
  } else if (kind == "end") {
    title = result.title;
    text =
      "<p>" +
      course[0] +
      "　·　" +
      kinds[eventId] +
      "　·　" +
      fmt(time) +
      "</p>";
    if (!result.ok) text += "<p>出局时排名　第 " + result.pos + " 名</p>";
    else if (eventId != 2) {
      text +=
        '<div class="podium">' +
        [1, 0, 2]
          .map((j) => {
            let id = result.order[j];
            return (
              '<div class="step' +
              j +
              '">' +
              (id ? "车手 " + id : "你") +
              "<strong>" +
              (j + 1) +
              "</strong></div>"
            );
          })
          .join("") +
        "</div>";
    }
    text +=
      "<h3>" +
      starsAt(stage) +
      "　+" +
      result.prize +
      " CR</h3><p>漂移 " +
      driftScore +
      " 分　·　耐久 " +
      Math.round(me.hp) +
      "　·　" +
      (result.pb ? "新纪录！" : best ? "最佳 " + fmt(+best) : "未完成") +
      "</p>";
    if (result.cup) text += "<p>" + result.cup + "</p>";
    text +=
      action(
        "next",
        eventId == 1 && !result.last ? "下一站　›" : "再跑一场　›",
        false,
        "primary",
      ) + action("home", "返回车库大厅", false, "wide");
  }
  $("#sheetTitle").innerHTML = title;
  $("#content").innerHTML =
    text +
    (storageFailed
      ? "<p>浏览器存储不可用，本次进度仅在当前页面保留。</p>"
      : "");
  $panel().className = kind;
  if (kind == "garage") attachOrbit();
}
$("#events").onclick = () => {
  modeChoice = eventId;
  openSheet("events");
};

$("#tune").onclick = () => {
  tabIndex = 1;
  preview = chosen;
  openSheet("garage");
};
function home() {
  closeSheet();
  choose(eventId == 1 ? save.cup.next : stage);
}
$("#closeSheet").onclick = () => (state == "end" ? home() : closeSheet());
$("#content").onclick = (e) => {
  let button = e.target.closest("[data-do]");
  if (!button || button.disabled) return;
  let a = button.dataset.do,
    i = Number(a.match(/\d+$/)?.[0]),
    v = preview;
  if (a.startsWith("focus")) {
    modeChoice = i;
    openSheet("events");
    return;
  }
  if (a.startsWith("tab")) {
    tabIndex = i;
    openSheet("garage");
    return;
  }
  if (a.startsWith("race")) {
    eventId = i;
    let oldSky = sky,
      oldStage = stage,
      oldPhase = phaseMode;
    home();
    if (stage == oldStage) {
      sky = oldSky;
      phaseMode = oldPhase;
      $("#weather").textContent = climate[sky];
      $("#day").textContent = phases[phaseMode];
    }
    return;
  }
  if (a.startsWith("track")) {
    closeSheet();
    if (stage != i) choose(i);
    return;
  }
  if (a == "next" || a == "home") {
    home();
    if (a == "next") start();
    return;
  }
  if (a.startsWith("car")) preview = i;
  if (a.startsWith("part") && save.owned[v]) {
    let l = i ? save.parts[v][i - 1] : save.level[v],
      price = (i ? 200 : 300) * (l + 1);
    if (l < 3 && save.cash >= price) {
      save.cash -= price;
      if (i) save.parts[v][i - 1]++;
      else save.level[v]++;
      beep(740);
    }
  }
  if (a.startsWith("paint")) save.paint[v] = colors[i];
  if (a.startsWith("rim")) save.rim[v] = i;
  if (a == "buy" && !save.owned[v] && save.cash >= cost(v)) {
    save.cash -= cost(v);
    save.owned[v] = true;
    beep(980);
  }
  if ((a == "buy" || a == "equip") && save.owned[v]) {
    chosen = v;
    persist();
    closeSheet();
    return;
  }
  persist();
  updateGarage();
  openSheet("garage");
};
function standings() {
  return cars
    .slice()
    .sort((a, b) =>
      a.out || b.out
        ? (a.out || 0) - (b.out || 0)
        : a.done && b.done
          ? a.done - b.done
          : b.progress - a.progress,
    );
}
function rank() {
  return standings().indexOf(me) + 1;
}
function finish(ok) {
  if (state != "race") return;
  let order = standings().map((b) => b.i),
    pos = rank(),
    pb = ok && (!best || time < +best);
  if (pb) {
    best = time;
    try {
      localStorage[recordKey] = time;
      if (eventId == 2)
        localStorage["dustGhost" + stage] = JSON.stringify(record);
    } catch {
      storageFailed = true;
    }
  }
  let prize = ok ? (eventId == 2 ? 250 : [600, 400, 250, 150][pos - 1]) : 0;
  let star = ok
    ? 1 + (pos == 1 && eventId != 2 ? 2 : 0) + (driftScore >= 500 ? 4 : 0)
    : 0;
  for (let bit of [1, 2, 4])
    if (star & bit && !(save.stars[stage] & bit)) prize += 100;
  save.stars[stage] |= star;
  save.races++;
  if (pos == 1 && ok && eventId != 2) save.wins++;
  let cup = "",
    last = false;
  if (eventId == 1) {
    let pts = save.cup.pts;
    order.forEach((id, i) => (pts[id] += [10, 6, 4, 2][i]));
    let table = order.slice().sort((a, b) => pts[b] - pts[a]);
    last = ++save.cup.next == 6;
    cup =
      (last ? "总排名" : "积分榜") +
      "　" +
      table.map((id) => (id ? "车手" + id : "你") + " " + pts[id]).join("　");
    if (last) {
      let overall = table.indexOf(0) + 1;
      prize += [1500, 850, 450, 0][overall - 1];
      if (overall == 1) save.titles++;
      cup += "　总成绩第 " + overall + " 名";
      save.cup = { next: 0, pts: [0, 0, 0, 0] };
    }
  }
  save.cash += prize;
  persist();
  result = {
    ok,
    order,
    pos,
    prize,
    last,
    cup,
    pb,
    title: !ok
      ? "本场出局"
      : eventId == 2
        ? "计时完成"
        : pos == 1
          ? "分站冠军"
          : "完赛　/　第 " + pos + " 名",
  };
  slowTime = 0;
  mode("replay");
  beep(ok ? 920 : 185, 0.6);
}
function eliminate(b) {
  b.out = cars.filter((o) => !o.out).length;
  b.done = 1e6;
  if (!b.i) finish(false);
  else if (b.out == 2) finish(true);
  else notice("车手 " + b.i + " 已出局");
}
function raceEvents(dt) {
  if (time >= record.length * 0.05)
    record.push([
      Math.round(me.x),
      Math.round(me.y),
      Math.round(me.a * 1000),
      Math.round(me.height * 10),
    ]);
  if (
    me.slide > 0.32 &&
    me.contact &&
    abs(me.v) > 110 &&
    abs(angle(me.a - me.velocityAngle)) > 0.19
  ) {
    driftTotal += abs(me.v) * dt * 1.4;
    driftScore = floor(driftTotal);
  }
  if (
    eventId == 3 &&
    elimLap < 2 &&
    cars.some((b) => !b.out && b.lap > elimLap + 1 - 1 && b.lap >= elimLap + 1)
  ) {
    elimLap++;
    eliminate(
      standings()
        .filter((b) => !b.out)
        .at(-1),
    );
  }
  if (eventId == 4 && cars.filter((b) => !b.out).length == 1) finish(!me.out);
  let place = rank();
  if (place < lastPlace && time > 3 && ttl <= 0)
    notice("超车！　第 " + place + " 名");
  lastPlace = place;
}
const G = THREE,
  scene = new G.Scene(),
  cam = new G.PerspectiveCamera(44, 1, 1, 5500);
let renderer;
try {
  renderer = new G.WebGLRenderer({
    canvas: cv,
    antialias: true,
    powerPreference: "high-performance",
  });
} catch (error) {
  document.body.innerHTML =
    '<main style="font-size:18px">当前浏览器未启用 WebGL。请用 Safari 或 Chrome 打开，或<a style="color:gold" href="DustShift.html">玩旧版</a>。</main>';
  throw error;
}
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = G.PCFSoftShadowMap;
renderer.setPixelRatio(min(1.6, devicePixelRatio || 1));
const sun = new G.DirectionalLight(0xffe2bf, 2.3),
  ambient = new G.HemisphereLight(0xfffaff, 0xeab68c, 1.8);
scene.add(sun, ambient, sun.target);
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
  left: -480,
  right: 480,
  top: 480,
  bottom: -480,
  near: 10,
  far: 2400,
});
sun.shadow.mapSize.set(1536, 1536);
sun.shadow.normalBias = 0.48;
sun.shadow.bias = -0.0002;
scene.background = new G.Color(0xefbe92);
scene.fog = new G.Fog(0xefbe92, 600, 2100);
const cube = new G.BoxGeometry(),
  cyl = new G.CylinderGeometry(1, 1, 1, 20),
  materials = new Map(),
  black = 0x10151e;
function mat(color) {
  if (color.isMaterial) return color;
  if (!materials.has(color))
    materials.set(
      color,
      new G.MeshStandardMaterial({ color, roughness: 0.53, metalness: 0.1 }),
    );
  return materials.get(color);
}
function group(parent) {
  let g = new G.Group();
  parent.add(g);
  return g;
}
function mesh(parent, geo, m, x = 0, y = 0, z = 0, a = 1, b = 1, d = 1) {
  let o = new G.Mesh(geo, mat(m));
  o.position.set(x, y, z);
  o.scale.set(a, b, d);
  parent.add(o);
  o.castShadow = o.receiveShadow = true;
  return o;
}
function block(p, m, ...args) {
  return mesh(p, cube, m, ...args);
}
function unlit(color) {
  return new G.MeshBasicMaterial({ color });
}
function canvasMat(canvas, lit = false) {
  let t = new G.CanvasTexture(canvas);
  t.colorSpace = G.SRGBColorSpace;
  t.anisotropy = 4;
  return lit
    ? new G.MeshStandardMaterial({ map: t })
    : new G.MeshBasicMaterial({ map: t });
}
function sign(t, bg, fg, width = 512) {
  let a = document.createElement("canvas");
  a.width = width;
  a.height = 128;
  let u = a.getContext("2d");
  u.fillStyle = bg;
  u.fillRect(0, 0, width, 128);
  u.fillStyle = fg;
  u.textAlign = "center";
  u.font = "italic 900 94px Arial";
  u.fillText(t, width / 2, 101, width * 0.9);
  return canvasMat(a);
}
const baseHeight = (x, z) =>
  course[3] *
  (34 * sin((x - 500) / 210) * sin((z - 1190) / 230) +
    27 * (1 - cos((z - 1190) / 165)) +
    12 * (1 - cos((x - 500) / 92)));
let terrain = new G.PlaneGeometry(2900, 2250, 288, 224);
terrain.rotateX(-PI / 2);
terrain.translate(1450, 0, 1125);
let pos = terrain.attributes.position;
let asphalt = canvasMat(map, true),
  land = mesh(scene, terrain, asphalt);
land.castShadow = false;
const base = block(scene, 0xc58250, 1400, -50, 1100, 10000, 20, 10000);
const instances = new Map(),
  dummy = new G.Object3D();
function place(geo, col, x, y, z, a, b, d, rot = 0, rx = 0, rz = 0) {
  if (!instances.has(geo)) instances.set(geo, []);
  dummy.position.set(x, y, z);
  dummy.scale.set(a, b, d);
  dummy.rotation.set(rx, rot, rz, "YXZ");
  dummy.updateMatrix();
  instances.get(geo).push([dummy.matrix.clone(), new G.Color(col)]);
}
let rock = new G.CylinderGeometry(0.74, 1, 1, 7),
  stone = new G.DodecahedronGeometry();
const scenery = group(scene),
  cone = new G.ConeGeometry(1, 1, 7),
  flare = new G.BoxGeometry(),
  frond = new G.OctahedronGeometry(),
  glow = unlit(0xffffff);
let water,
  rotors = [],
  waves = new G.BoxGeometry(),
  ripple;
const clearAt = (x, z, r) =>
  !path.some((p) => (p.x - x) ** 2 + (p.y - z) ** 2 < (148 + r) ** 2);
function pine(x, y, z, size) {
  place(cyl, 0x513935, x, y + size * 0.22, z, 4, size * 0.55, 4);
  for (let j = 0; j < 3; j++) {
    let r = size * (0.29 - 0.055 * j),
      v = y + size * (0.44 + j * 0.19);
    place(cone, 0x15485a, x, v, z, r, size * 0.52, r);
    place(
      cone,
      0xf4fbff,
      x,
      v + size * 0.067,
      z,
      r * 0.91,
      size * 0.49,
      r * 0.91,
    );
  }
}
function palm(x, y, z, h) {
  place(cyl, 0x87513b, x, y + h * 0.49, z, 3, h, 3);
  for (let j = 0; j < 7; j++) {
    let a = (j * T) / 7 + h;
    place(
      frond,
      j % 2 ? 0x238659 : 0x65ad44,
      x + sin(a) * h * 0.25,
      y + h + (j % 3) * 2,
      z + cos(a) * h * 0.25,
      h * 0.1,
      4,
      h * 0.34,
      a,
      0.16,
    );
  }
}
function cabin(x, y, z) {
  place(cube, 0x864634, x, y + 17, z, 66, 42, 52);
  for (let s of [-1, 1]) {
    place(cube, 0xf2faff, x + s * 18, y + 47, z, 47, 7, 67, 0, 0, -s * 0.51);
    for (let a of [-1, 1])
      place(flare, 0xffb439, x + s * 17, y + 20, z + 26 * a, 12, 13, 2);
  }
  place(cube, 0x593939, x + 15, y + 53, z - 14, 9, 25, 9);
}
function tower(x, y, z) {
  let n = 3 + floor(rand() * 6),
    h = n * 13;
  place(cube, 0x1e263e, x, y + h / 2 - 2, z, 88, h + 6, 86);
  place(cube, 0x383b54, x, y + h + 6, z, 68, 10, 68);
  let tone = [0x33d7ff, 0xfe488b, 0xa395ff, 0xffbf67][floor(rand() * 4)];
  for (let s of [-1, 1]) {
    place(flare, tone, x + 44 * s, y + h, z, 2, 3, 88);
    place(flare, tone, x, y + h, z + 43 * s, 88, 3, 2);
    for (let j = 0; j < n - 1; j++)
      for (let k = -1; k <= 1; k++) {
        let light = rand() > 0.6 ? tone : 0x33466e;
        place(flare, light, x + 44 * s, y + 10 + j * 13, z + k * 23, 1, 4, 16);
        place(flare, light, x + k * 23, y + 10 + j * 13, z + 43 * s, 16, 4, 1);
      }
  }
}
function container(x, y, z) {
  let tone = [0xca4930, 0x215882, 0x148f92, 0xe9a029][floor(rand() * 4)];
  place(cube, tone, x, y + 17, z, 84, 34, 36);
  for (let j = -36; j < 38; j += 8)
    place(cube, tone, x + j, y + 17, z, 3, 36, 39);
  for (let s of [-1, 1])
    place(cube, 0x303842, x + 40 * s, y + 17, z, 2, 35, 38);
  place(cube, 0xe3ded1, x + 21, y + 36, z, 20, 1, 11);
}
function crane(x, z) {
  let y = ground(x, z);
  for (let a of [-1, 1])
    for (let b of [-1, 1])
      place(cube, 0xd96822, x + 25 * a, y + 47, z + b * 42, 9, 110, 9);
  for (let a of [-1, 1]) {
    place(cube, 0xffb519, x - 27, y + 105, z + a * 42, 176, 12, 11);
  }
  let lift = group(scenery);
  lift.position.set(x - 70, y + 52, z);
  for (let s of [-1, 1]) block(lift, black, 0, 28, s * 42, 2, 58, 2);
  block(lift, 0xffab16, 0, 0, 0, 12, 7, 95);
  block(lift, 0x9e392b, 0, -14, 0, 34, 21, 75);
  for (let n = -3; n <= 3; n++)
    block(lift, 0xd44d31, 0, -14, n * 10, 36, 21, 2);
  hoists.push({ lift, x, y, z });
  place(cube, 0x334858, x - 20, y + 94, z, 24, 20, 29);
}
let hoists = [];
function populate() {
  hoists = [];
  let coast = stage == 1,
    port = stage == 5,
    night = stage == 3;
  if (coast || port) {
    water = block(
      scenery,
      coast ? 0x129eb8 : 0x225a73,
      6,
      -4,
      1110,
      600,
      8,
      3100,
    );
    water.castShadow = false;
    for (let j = 0; j < 390; j++) {
      let z = rand() * 2300,
        x = rand() * 303;
      place(
        waves,
        x > 280 ? 0xdbffff : coast ? 0x55dccc : 0x43758d,
        x,
        0.85,
        z,
        rand() * 4 + 1,
        1,
        rand() * 38 + 5,
      );
    }
    for (let z = 260; z <= 2000; z += 360) {
      if (port) {
        crane(330, z);
        continue;
      }
      let x = 130 + rand() * 80;
      place(stone, 0xfff5eb, x, 4, z, 12, 7, 36);
      place(cyl, black, x, 26, z, 1, 44, 1);
      place(cone, 0xff6233, x, 26, z, 11, 38, 8);
    }
    if (coast) {
      for (let z of [650, 1580]) {
        place(rock, 0xfffcdb, 341, 38, z, 22, 82, 22);
        place(rock, 0xdc4126, 341, 49, z, 19, 18, 19);
        place(cyl, 0x27353d, 341, 81, z, 23, 5, 23);
        place(flare, 0xffea78, 341, 91, z, 20, 18, 20);
        place(cone, 0xe84926, 341, 107, z, 22, 18, 22);
      }
    }
  }
  if (night || port)
    for (let x = night ? 104 : 510; x < 2830; x += 121)
      for (let z = 93; z < 2180; z += 111) {
        if (!clearAt(x, z, 68) || rand() < 0.26) continue;
        let y = ground(x, z);
        if (night) tower(x, y, z);
        else
          for (let j = 0; j < 2; j++) {
            container(x, y, z + j * 43);
            if (rand() < 0.45) container(x, y + 36, z + j * 43);
          }
      }
  for (let i = 0; i < (night || port ? 0 : stage == 4 ? 2350 : 1550); i++) {
    let x = rand() * 2900,
      z = rand() * 2250,
      r = rand(),
      y = ground(x, z),
      h = 39 + 55 * rand();
    if ((coast && x < 332) || !clearAt(x, z, 42)) continue;
    if (coast) {
      if (r < 0.37) palm(x, y, z, h * 0.84);
      else if (r < 0.5) {
        place(cyl, black, x, y + 11, z, 1, 25, 1);
        place(cone, i % 2 ? 0xff5541 : 0x29b7d6, x, y + 25, z, 15, 8, 15);
      } else place(stone, 0x99b84c, x, y, z, 16, 13, 14);
    } else if (stage == 2) {
      if (r < 0.055 && clearAt(x, z, 58)) cabin(x, y, z);
      else if (r < 0.7) pine(x, y, z, h);
      else {
        place(stone, 0x687e95, x, y, z, 25, 26, 25);
        place(stone, 0xffffff, x, y + 10, z, 24, 19, 24);
      }
    } else if (stage == 4) {
      if (r < 0.23) palm(x, y, z, h);
      else if (r < 0.64) {
        place(cyl, 0x6f4232, x, y + h * 0.25, z, 5, h * 0.58, 5);
        place(stone, 0x145644, x, y + h * 0.6, z, 28, 24, 26);
        place(
          stone,
          i % 2 ? 0x428d38 : 0x539d47,
          x + 6,
          y + h * 0.8,
          z,
          21,
          17,
          23,
        );
      } else {
        place(stone, 0x285947, x, y + 4, z, 20, 12, 17);
        if (r > 0.92) place(stone, 0xff6942, x, y + 16, z, 5, 4, 5);
      }
    } else if (i % 6 == 0) {
      for (let j = -1; j <= 1; j++)
        place(frond, 0xbda244, x + j * 5, y + 6, z, 3, 12, 4, j, j * 0.5);
    }
  }
  if (stage == 0)
    for (let [x, z] of [
      [320, 890],
      [725, 1460],
      [1470, 800],
      [2320, 1460],
      [1120, 1050],
    ]) {
      if (!clearAt(x, z, 18)) continue;
      let y = ground(x, z);
      place(rock, 0xb36633, x, y + 40, z, 8, 96, 8);
      let rotor = group(scenery);
      rotor.position.set(x, y + 88, z + 10);
      for (let j = 0; j < 8; j++) {
        let a = (j * PI) / 4;
        block(
          rotor,
          j % 2 ? 0xfdf4dc : 0xca5327,
          cos(a) * 22,
          sin(a) * 22,
          0,
          32,
          7,
          2,
        ).rotation.z = a;
      }
      rotors.push(rotor);
    }
  for (let j = 8; j < N; j += 20) {
    let p = pt(j),
      s = j % 40 == 8 ? 1 : -1,
      x = p.x - 143 * s * sin(p.a),
      z = p.y + 143 * s * cos(p.a),
      y = ground(x, z);
    if (night || j % 60 == 8) {
      lamps.push({
        x,
        y,
        z,
        color: night ? (s == 1 ? 0x32fbff : 0xff398d) : 0xffc78c,
      });
      place(cyl, 0x435170, x, y + 35, z, 2, 72, 2);
      if (night)
        place(flare, s == 1 ? 0x32fbff : 0xff2899, x, y + 55, z, 5, 35, 5);
      place(flare, 0xffe899, x, y + 74, z, 10, 5, 10);
    }
    if (!night && j % 60 == 8) {
      for (let k = 0; k < 3; k++) {
        let u = x + k * 11 * cos(p.a),
          v = z + k * 11 * sin(p.a);
        place(cyl, 0x1d2231, u, ground(u, v) + 6, v, 6, 13, 6);
        place(cyl, 0xffe4aa, u, ground(u, v) + 9, v, 6.1, 2, 6.1);
      }
    }
  }
}

const sponsor = sign("/// SHIFT", "#161e27", "#ffcc2f"),
  adFace = new G.PlaneGeometry(114, 28);
function rebuild() {
  lamps.length = 0;
  scenery.traverse((o) => {
    if (o.isInstancedMesh) o.dispose();
  });
  scenery.clear();
  instances.clear();
  rotors = [];
  ripple = null;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i),
      z = pos.getZ(i);
    pos.setY(i, (stage == 1 || stage == 5) && x < 313 ? -14 : ground(x, z));
  }
  pos.needsUpdate = true;
  terrain.computeVertexNormals();
  terrain.computeBoundingSphere();
  asphalt.map.needsUpdate = true;
  base.material = mat(course[5]);
  populate();
  if (!stage)
    for (let i = 0; i < 3100; i++) {
      let x = rand() * 3100 - 100,
        z = rand() * 2450 - 100,
        r = 5 + rand() ** 4 * 62,
        y = ground(x, z),
        a = rand() * 6;
      if (path.some((p) => (p.x - x) ** 2 + (p.y - z) ** 2 < (153 + r) ** 2))
        continue;
      if (r > 32) {
        let h = r * (0.55 + rand() * 0.95);
        place(rock, 0x93412b, x, y + h * 0.36 - 5, z, r, h, r, a);
        place(
          rock,
          0xd86537,
          x,
          y + h * 0.84,
          z,
          r * 0.82,
          h * 0.45,
          r * 0.82,
          a,
        );
        place(
          rock,
          0xffae5b,
          x,
          y + h * 1.09,
          z,
          r * 0.68,
          h * 0.13,
          r * 0.68,
          a,
        );
      } else if (i % 5 == 0) {
        place(cube, 0x317458, x, y + 19, z, 8, 45, 9);
        for (let s of [-1, 1]) {
          let u = y + 15 + 5 * s;
          place(cube, 0x479869, x + 6 * s, u, z, 15, 6, 6);
          place(cube, 0x347857, x + 13 * s, u + 6, z, 6, 18, 6);
        }
      } else
        place(stone, i % 2 ? 0xad5639 : 0xe18a4c, x, y, z, r, r * 0.86, r, a);
    }
  for (let i = 0; i < N; i += 5) {
    let p = pt(i);
    for (let s of [-1, 1]) {
      let x = p.x - 125 * s * sin(p.a),
        z = p.y + 125 * s * cos(p.a),
        y = ground(x, z);
      if (i % 20 == 0 || i < 45 || i > N - 55) {
        place(
          cube,
          i % 10 ? course[6] : 0xfff0d2,
          x,
          y + 5,
          z,
          8,
          16,
          30,
          -p.a - PI / 2,
        );
      } else {
        place(cube, 0x292b34, x, y + 7, z, 4, 16, 4);
        place(cube, 0xffb620, x, y + 16, z, 5, 3, 5);
      }
      if (i % 65 == 0) {
        place(cyl, black, x, y + 30, z, 1, 62, 1);
        place(cube, 0xff5627, x + 12 * s, y + 54, z, 25, 15, 1);
        place(cube, 0xffd53a, x + 12 * s, y + 56, z + 1, 25, 4, 1);
      }
    }
  }
  for (let [geo, list] of instances) {
    let o = new G.InstancedMesh(
      geo,
      geo == flare ? glow : mat(0xffffff),
      list.length,
    );
    list.forEach(([m, col], i) => {
      o.setMatrixAt(i, m);
      o.setColorAt(i, col);
    });
    if (geo == waves) ripple = o;
    o.castShadow = o.receiveShadow = geo != flare && geo != waves;
    scenery.add(o);
  }
  for (let s of [-1, 1])
    for (let z of [1030, 1170, 1310]) {
      let x = 500 + s * 152;
      let board = group(scenery);
      board.name = "panel";
      board.position.set(x, ground(x, z) + 21, z);
      board.rotation.y = (-s * PI) / 2;
      block(board, black, 0, 0, 0, 116, 30, 4);
      mesh(board, adFace, sponsor, 0, 0, 2.1);
    }
  instances.clear();
}
function choose(i) {
  if (eventId == 1) i = save.cup.next;
  stage = (i + routes.length) % routes.length;
  layout();
  rebuild();
  hazardSetup();
  recordKey =
    eventId == 0
      ? "dust3DBest" + (stage || "")
      : "dustEvent" + eventId + "_" + stage;
  best = null;
  try {
    localStorage.dustStage = stage;
    best = localStorage[recordKey];
  } catch {}
  sky = course[2];
  resetWeather();
  $("#weather").textContent = climate[sky];
  $("#tag").textContent =
    "赛道 " + num(stage) + "　" + ((L * 0.15) / 1000).toFixed(2) + " km";
  $("#desc").textContent = best
    ? "本站最佳　" + fmt(+best)
    : course[1] + "　/　3 圈";
  $("#course").textContent = course[0];
  c = $("#outline").getContext("2d");
  c.clearRect(0, 0, 180, 134);
  c.save();
  c.scale(0.061, 0.059);
  road(102, "#ffda54");
  disk(500, 1150, 116, "white");
  c.restore();
  c = overlay;
  init();
  mode("menu");
  updateGarage();
}
$("#info").onclick = () => openSheet("challenge");
// One fixed studio sky for clearcoat highlights; scene lights supply moving highlights.
const skyCube = new G.CubeTexture(
  Array.from({ length: 6 }, (_, i) => {
    let canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    let c = canvas.getContext("2d");
    for (let y = 0; y < 128; y++) {
      let t = i == 2 ? 1 : i == 3 ? 0 : y / 128;
      c.fillStyle =
        t < 0.37
          ? "#171c27"
          : t < 0.46
            ? "#394658"
            : t < 0.49
              ? "#1b2539"
              : t < 0.54
                ? "#bcd7e8"
                : t < 0.68
                  ? "#94b9d1"
                  : t < 0.76
                    ? "#e8f1ff"
                    : "#456691";
      c.fillRect(0, y, 128, 1);
    }
    if (i != 2 && i != 3) {
      c.fillStyle = "#101624";
      for (let x = 0; x < 128; x += 14)
        c.fillRect(x, 49, 10, 10 + 11 * abs(sin(x + i)));
    }
    return canvas;
  }),
);
skyCube.colorSpace = G.SRGBColorSpace;
skyCube.needsUpdate = true;
const glass = new G.MeshPhongMaterial({
  color: 0x0e1d2b,
  shininess: 100,
  specular: 0x7596ad,
  envMap: skyCube,
  combine: G.MixOperation,
  reflectivity: 0.32,
  side: G.DoubleSide,
});
const white = unlit(0xfffadd),
  tailLight = unlit(0xff2312),
  boostMat = unlit(0x45edff);
const alloy = new G.MeshStandardMaterial({
  color: 0xd5deed,
  metalness: 0.63,
  roughness: 0.28,
  envMap: skyCube,
});
const rubber = new G.MeshStandardMaterial({ color: 0x12151b, roughness: 0.93 });
const carbon = new G.MeshStandardMaterial({
  color: 0x191f29,
  metalness: 0.24,
  roughness: 0.47,
  side: G.DoubleSide,
});
const rounded = new Map();
function roundPanel(parent, material, x, y, z, w, h, d, r) {
  let key = [w, h, d, r].join("-"),
    geo = rounded.get(key);
  if (!geo) {
    geo = new G.BoxGeometry(w, h, d, 7, 5, 7);
    let p = geo.attributes.position,
      n = geo.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      let v = new G.Vector3().fromBufferAttribute(p, i),
        core = v
          .clone()
          .clamp(
            new G.Vector3(-w / 2 + r, -h / 2 + r, -d / 2 + r),
            new G.Vector3(w / 2 - r, h / 2 - r, d / 2 - r),
          );
      let normal = v.sub(core).normalize();
      n.setXYZ(i, normal.x, normal.y, normal.z);
      core.addScaledVector(normal, r);
      p.setXYZ(i, core.x, core.y, core.z);
    }
    rounded.set(key, geo);
  }
  return mesh(parent, geo, material, x, y, z);
}
function surface(parent, material, rows) {
  let cols = rows[0].length,
    idx = [],
    geo = new G.BufferGeometry();
  for (let j = 1; j < rows.length; j++)
    for (let k = 1; k < cols; k++) {
      let i = j * cols + k;
      idx.push(i - cols - 1, i - 1, i, i - cols - 1, i, i - cols);
    }
  geo.setAttribute("position", new G.Float32BufferAttribute(rows.flat(2), 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return mesh(parent, geo, material);
}
function bar(parent, m, a, b, r) {
  let p = new G.Vector3(...a),
    q = new G.Vector3(...b),
    v = q.clone().sub(p),
    mid = p.add(q).multiplyScalar(0.5);
  let obj = mesh(parent, cyl, m, mid.x, mid.y, mid.z, r, v.length(), r);
  obj.quaternion.setFromUnitVectors(new G.Vector3(0, 1, 0), v.normalize());
  return obj;
}
// Batch fixed trim, leaving steering knuckles and wheels independent.
function batch(parent, skip = []) {
  let groups = new Map();
  for (let part of [...parent.children]) {
    if (!part.isMesh || skip.includes(part)) continue;
    let m = part.material;
    if (!groups.has(m)) groups.set(m, []);
    groups.get(m).push(part);
  }
  for (let [m, list] of groups) {
    if (list.length < 2) continue;
    let verts = [],
      normals = [],
      uv = [],
      index = [],
      v = new G.Vector3(),
      nm = new G.Matrix3();
    for (let o of list) {
      o.updateMatrix();
      nm.getNormalMatrix(o.matrix);
      let g = o.geometry,
        p = g.attributes.position,
        n = g.attributes.normal,
        a = g.attributes.uv,
        off = verts.length / 3;
      for (let j = 0; j < p.count; j++) {
        v.fromBufferAttribute(p, j).applyMatrix4(o.matrix);
        verts.push(v.x, v.y, v.z);
        v.fromBufferAttribute(n, j).applyMatrix3(nm).normalize();
        normals.push(v.x, v.y, v.z);
        uv.push(a ? a.getX(j) : 0, a ? a.getY(j) : 0);
      }
      if (g.index) for (let k of g.index.array) index.push(off + k);
      else for (let j = 0; j < p.count; j++) index.push(off + j);
      parent.remove(o);
    }
    let g = new G.BufferGeometry();
    g.setIndex(index);
    for (let [k, a, n] of [
      ["position", verts, 3],
      ["normal", normals, 3],
      ["uv", uv, 2],
    ])
      g.setAttribute(k, new G.Float32BufferAttribute(a, n));
    mesh(parent, g, m);
  }
}
function carModel(i) {
  const root = group(scene),
    body = group(root),
    wheels = [],
    flames = [];
  const [paint, light, shade, ink, accent, B, L] = liveries[i],
    H = [21.6, 22, 18, 23.5][i],
    axle = L - 10;
  const front = [-5, -6, -3, -5][i],
    rear = [9, 14, 7, 6][i],
    back = [22, 22, 24, 10][i],
    baseH = [13.6, 13.4, 12.4, 15.3][i];
  const enamel = new G.MeshStandardMaterial({
    color: paint,
    metalness: 0.38,
    roughness: 0.23,
    side: G.DoubleSide,
    envMap: skyCube,
    envMapIntensity: 0.72,
  });
  const stripe = new G.MeshStandardMaterial({
    color: ink,
    roughness: 0.41,
    side: G.DoubleSide,
  });
  const archRadius = i == 3 ? 8.4 : 7.55;
  function profile(z) {
    let end = abs(z),
      flare = Math.exp(-(((end - axle) / 7.6) ** 2)),
      tip = max(0, end - L + 5) / 5;
    let w = B - 2.2 + flare * 2.6 - tip * 2.35,
      hood = baseH - 0.12 * max(0, -z - 14) - 0.077 * max(0, z - 13);
    return { w, hood, flare, tip };
  }
  let rows = [],
    hoodLines = [[], [], []],
    sideBand = [[], []];
  for (let j = 0; j <= 100; j++) {
    let z = L * (j / 50 - 1),
      { w, hood: h, f, flare, tip } = profile(z);
    let arch = abs(abs(z) - axle),
      bottom =
        arch < archRadius
          ? 6 + Math.sqrt(archRadius ** 2 - arch ** 2)
          : max(3.3, 6 - 2.7 * (arch - archRadius));
    let shoulder = max(bottom + 0.6, h - 0.75 + 2.05 * flare);
    let section = [
      [0, h + 0.1],
      [8, h],
      [w - 4, h + 0.18],
      [w - 2.1, shoulder + 0.33],
      [w - 0.55, shoulder],
      [w, shoulder - 0.42],
      [w - 0.16, (shoulder + bottom) * 0.5],
      [w - 0.7, bottom],
    ];
    rows.push([
      ...section
        .slice(1)
        .reverse()
        .map(([x, y]) => [-x, y, z]),
      ...section.map(([x, y]) => [x, y, z]),
    ]);
    if (z < -13.9 || (z > back && i != 3)) {
      let a = i == 2 ? 5.2 : 2.4,
        off = i == 1 ? -3 : 0;
      let add = (list, l, r) =>
        list.push([
          [l + off, h + 0.23, z],
          [r + off, h + 0.23, z],
        ]);
      add(hoodLines[0], -a, a);
      add(hoodLines[1], a + 0.55, a + 1.25);
      add(hoodLines[2], -a - 1.25, -a - 0.55);
    }
    if (abs(z) < axle - archRadius)
      for (let s of [-1, 1])
        sideBand[(s + 1) / 2].push([
          [s * (w + 0.04), 4, z],
          [s * (w + 0.14), 8.5 + 0.12 * z, z],
        ]);
  }
  surface(body, enamel, rows);
  for (let list of sideBand) surface(body, stripe, list);
  for (let j = 0; j < 3; j++)
    for (let side of [-1, 1]) {
      let band = hoodLines[j].filter((r) => r[0][2] * side > 0);
      if (band.length > 1) surface(body, j ? mat(accent) : stripe, band);
    }
  block(body, carbon, 0, 3.7, 0, 25, 2.2, L * 2 - 2);
  const roofWidth = i == 2 ? 10.6 : 11.6;
  let cabin = [];
  for (let [z, x, y] of [
    [-14.8, 13.8, baseH + 0.21],
    [front - 2, roofWidth + 0.5, H - 1.1],
    [front, roofWidth, H],
    [rear, roofWidth, H],
    [rear + 1, roofWidth + 0.3, H - 0.65],
    [back, 13.6, baseH - 0.18],
  ]) {
    cabin.push([
      [-14.35, baseH - 0.12, z],
      [-x, y - 0.48, z],
      [-x + 0.8, y, z],
      [0, y + 0.32, z],
      [x - 0.8, y, z],
      [x, y - 0.48, z],
      [14.35, baseH - 0.12, z],
    ]);
  }
  surface(body, glass, cabin);
  roundPanel(
    body,
    enamel,
    0,
    H + 0.23,
    (front + rear) / 2,
    roofWidth * 2 + 0.25,
    1.05,
    rear - front + 1,
    0.48,
  );
  let badge = sign("0" + (i + 1), "#131925", "#fff", 162);
  mesh(
    body,
    new G.PlaneGeometry(12.4, min(10, rear - front - 0.8)),
    badge,
    0,
    H + 0.8,
    (front + rear) / 2,
  ).rotation.x = -PI / 2;
  for (let s of [-1, 1]) {
    let x = roofWidth * s;
    bar(body, enamel, [s * 13.94, baseH, -14.9], [x, H + 0.2, front], 0.74);
    bar(body, enamel, [x, H + 0.2, rear], [s * 13.87, baseH, back], 0.88);
    bar(body, carbon, [x, H, 3], [s * 14.4, baseH, 3], 0.68);
    bar(body, enamel, [s * 14.38, baseH, -14.7], [s * 14.4, baseH, back], 0.43);
    bar(body, carbon, [s * 14, baseH, -9], [s * 18, baseH + 1, -9], 0.58);
    roundPanel(body, stripe, s * 18.9, baseH + 1.7, -9, 4.6, 2.5, 3, 1);
    block(body, alloy, s * 18.9, baseH + 1.7, -7.48, 3.4, 1.45, 0.13);
    roundPanel(
      body,
      carbon,
      s * (B - 2),
      3.25,
      0,
      2.55,
      1.65,
      2 * (axle - 6.8),
      0.52,
    );
    block(body, accent, s * (B - 0.68), 3.6, 0, 0.24, 0.61, 2 * (axle - 7));
    block(body, carbon, s * (B - 1.76), baseH - 2.45, 5, 0.61, 0.57, 3.5);
    for (let j = 0; j < 3; j++)
      block(
        body,
        black,
        s * 8.2,
        baseH + 0.18 - 0.16 * j,
        -17 - j * 1.43,
        3.36,
        0.55,
        0.72,
      ).rotation.x = -0.16;
    for (let end of [-1, 1]) {
      let z = end * axle,
        pivot = group(root),
        wheel = group(pivot);
      pivot.position.set(s * 15.4, 6, z);
      wheels.push({ pivot, wheel, z });
      let arch = [];
      for (let k = 0; k <= 24; k++) {
        let a = (k * PI) / 24,
          v = z + archRadius * cos(a),
          w = profile(v).w;
        arch.push([
          [s * (w - 0.76), 6 + archRadius * sin(a), v],
          [s * (w + 0.19), 6 + archRadius * sin(a) + 0.48, v],
          [s * (w - 0.05), 6 + archRadius * sin(a) + 1.16, v],
        ]);
      }
      surface(body, i == 3 ? carbon : enamel, arch);
      let tyre = new G.LatheGeometry(
        [
          [3.72, -3],
          [5.36, -3],
          [5.88, -2.55],
          [6, -2.05],
          [6, 2.05],
          [5.88, 2.55],
          [5.36, 3],
          [3.72, 3],
        ].map((a) => new G.Vector2(...a)),
        32,
      );
      mesh(wheel, tyre, rubber).rotation.z = PI / 2;
      let ring = (r, t, x, m) => {
        mesh(
          wheel,
          new G.TorusGeometry(r, t, 6, 28),
          m,
          s * x,
          0,
          0,
        ).rotation.y = PI / 2;
      };
      ring(4.02, 0.33, 3.13, alloy);
      ring(4.89, 0.095, 3.04, carbon);
      for (let y of [-1, 1]) ring(5.98, 0.1, y, rubber);
      mesh(wheel, cyl, 0x596473, s * 2.25, 0, 0, 3.76, 0.42, 3.76).rotation.z =
        PI / 2;
      block(pivot, 0xe5471a, s * 2.63, 0, 2.53, 0.48, 3.08, 1.2);
      for (let j = 0; j < 8; j++) {
        let a = (j * PI) / 4;
        block(
          wheel,
          alloy,
          s * 3.25,
          2.18 * cos(a),
          2.18 * sin(a),
          0.46,
          3.48,
          0.46,
        ).rotation.x = a + 0.12;
      }
      mesh(wheel, cyl, carbon, s * 3.33, 0, 0, 1.32, 0.8, 1.32).rotation.z =
        PI / 2;
      mesh(wheel, cyl, accent, s * 3.83, 0, 0, 0.71, 0.18, 0.71).rotation.z =
        PI / 2;
      batch(wheel);
    }
  }
  let nose = profile(-L).hood;
  roundPanel(
    body,
    enamel,
    0,
    nose * 0.62,
    -L + 0.92,
    28.9,
    nose * 0.8,
    3.7,
    1.45,
  );
  roundPanel(body, carbon, 0, 3, -L + 0.3, 30.3, 1.48, 4, 0.68);
  roundPanel(body, carbon, 0, nose * 0.62, -L - 1, 14.4, 5, 1.34, 0.6);
  for (let j = 0; j < 4; j++)
    block(body, 0x4a5360, 0, nose * 0.62 + j - 1.5, -L - 1.71, 13, 0.26, 0.3);
  roundPanel(body, enamel, 0, 7.3, L - 0.74, 29, 8.66, 3.1, 1.28);
  roundPanel(body, carbon, 0, 3.6, L - 0.41, 30, 2.44, 3.6, 0.89);
  block(body, black, 0, 8.2, L + 0.9, 26, 3.2, 0.37);
  for (let s of [-1, 1]) {
    let y = nose - 0.98;
    roundPanel(body, carbon, s * 10.94, y, -L - 0.75, 7.3, 3.72, 1.47, 0.73);
    if (i == 2 || i == 1) {
      block(body, white, s * 11, y + 0.56, -L - 1.58, 6, 0.73, 0.26);
      block(body, white, s * 13.8, y - 0.06, -L - 1.58, 0.55, 1.81, 0.3);
    } else
      for (let x of [9.44, 12.51]) {
        mesh(
          body,
          cyl,
          alloy,
          s * x,
          y,
          -L - 1.52,
          1.49,
          0.37,
          1.49,
        ).rotation.x = PI / 2;
        mesh(
          body,
          cyl,
          white,
          s * x,
          y,
          -L - 1.74,
          1.12,
          0.22,
          1.12,
        ).rotation.x = PI / 2;
      }
    roundPanel(
      body,
      carbon,
      s * 10.77,
      5.15,
      -L - 0.91,
      5.68,
      1.82,
      0.98,
      0.44,
    );
    block(body, accent, s * 10.77, 4.23, -L - 1.35, 5.35, 0.38, 0.44);
    for (let u of [7.84, 8.95])
      block(body, tailLight, 9.9 * s, u, L + 1.2, 7.2, 0.69, 0.54);
    for (let [r, col, z] of [
      [1.48, alloy, 0.7],
      [1.04, black, 2.31],
    ])
      mesh(body, cyl, col, s * 10, 3.5, L + z, r, 3.1, r).rotation.x = PI / 2;
    flames.push(
      mesh(body, new G.ConeGeometry(2.4, 17, 8), boostMat, s * 10, 3.5, L + 11),
    );
    flames.at(-1).rotation.x = PI / 2;
  }
  if (i == 0 || i == 3) {
    roundPanel(body, enamel, 0, baseH + 0.42, -19, 9.6, 2.3, 5.35, 0.8);
    block(body, carbon, 0, baseH + 0.64, -21.62, 7.8, 1.08, 0.4);
  }
  if (i != 3) {
    let y = i == 1 ? H : i == 2 ? 16.3 : 18;
    for (let s of [-1, 1]) {
      block(body, carbon, s * 9, (y + 11) / 2, L - 3, 1.2, y - 11, 2.8);
      roundPanel(body, accent, s * 16.3, y, L - 3, 0.84, 3.43, 6, 0.4);
    }
    roundPanel(body, carbon, 0, y, L - 3, 33, 1.5, 5.7, 0.58);
  } else {
    block(body, carbon, 0, 15.4, 19.7, 27, 0.92, 19.3);
    for (let s of [-1, 1])
      roundPanel(body, enamel, s * 14.21, 16.1, 20, 2.4, 2.5, 19, 1);
    mesh(
      body,
      new G.TorusGeometry(5.15, 1.63, 10, 30),
      rubber,
      0,
      17.46,
      20,
    ).rotation.x = PI / 2;
    mesh(body, cyl, alloy, 0, 17, 20, 3.59, 2.5, 3.59);
  }
  batch(body, flames);
  let shield = mesh(
    root,
    new G.SphereGeometry(37, 16, 12),
    new G.MeshBasicMaterial({
      color: 0x56eeff,
      wireframe: true,
      transparent: true,
      opacity: 0.18,
    }),
    0,
    9,
    0,
  );
  shield.castShadow = false;
  let hub = alloy.clone();
  for (let { wheel } of wheels)
    wheel.traverse((o) => {
      if (o.material === alloy) o.material = hub;
    });
  let aero = group(body),
    pro = group(body);
  for (let s of [-1, 1]) {
    block(aero, carbon, s * 12, 2.8, -L - 1, 9, 1, 5);
    block(aero, enamel, s * 17, 3.5, 0, 2, 2, 19);
    block(pro, carbon, s * 12, 15, -L + 8, 2.4, 1, 7);
    block(pro, carbon, s * 9, H + 1, 1, 1.2, 1.6, 11);
  }
  roundPanel(aero, carbon, 0, H + 1.25, 0, 9, 1.7, 5, 0.6);
  block(pro, carbon, 0, H + 2, 1, 20, 1.3, 3);
  for (let x of [-7, -3, 3, 7])
    block(pro, white, x, H + 2.15, -0.55, 3, 1.5, 0.45);
  let scratches = group(body);
  for (let j = 0; j < 11; j++)
    block(
      scratches,
      0x4b4740,
      ((j % 4) - 2) * 2.7,
      baseH + 0.35,
      -16 - (j % 5),
      1,
      0.5,
      4 + (j % 4),
    ).rotation.y = 0.66;
  return { root, body, wheels, flames, shield, hub, aero, pro, scratches };
}
const vehicles = [0, 1, 2, 3].map(carModel);
const beams = [-1, 1].map((side) => {
  let beam = new G.SpotLight(0xfff2bc, 25000, 165, 0.38, 0.7, 1.85);
  scene.add(beam, beam.target);
  return beam;
});
const pickupMat = sign("?", "#00b7cc", "#fff", 128);
let pickups = [],
  props = [],
  particles = new G.InstancedMesh(stone, unlit(0xffffff), 512);
particles.frustumCulled = false;
scene.add(particles);
const arrow = group(scene);
for (let s of [-1, 1]) {
  let bar = block(arrow, unlit(0xffd223), s * 6, 0, 0, 6, 4, 18);
  bar.rotation.y = -s * 0.78;
  bar.castShadow = false;
}
const marker = mesh(scene, new G.ConeGeometry(6, 10, 4), unlit(0xffda22));
marker.rotation.z = PI;
let pulse = mesh(
  scene,
  new G.RingGeometry(0.97, 1, 64),
  new G.MeshBasicMaterial({ color: 0x73ffff, side: G.DoubleSide }),
);
pulse.rotation.x = -PI / 2;
const skid = new G.InstancedMesh(
  cube,
  new G.MeshBasicMaterial({
    color: 0x12121a,
    transparent: true,
    opacity: 0.54,
    depthWrite: false,
  }),
  240,
);
skid.frustumCulled = false;
scene.add(skid);
// Shared atmospheric state. Time and weather are independent of the physics RNG.
let wxSeed = 84509;
function randomFX() {
  wxSeed = (wxSeed * 16807) % 2147483647;
  return wxSeed / 2147483647;
}
function gripFactor(bot) {
  return (bot ? 15 : 16) - 5 * wet - 8 * frost - 3 * wx[2];
}
const phases = ["日夜循环", "午后", "黄昏", "夜间"],
  wx = [0, 0, 0, 1];
let phaseMode = 0,
  solarTime = 0,
  wxTime = 0,
  dark = 0,
  gust = 0,
  flash = 0,
  stormAt = 6,
  wet = 0,
  frost = 0;
const U = (v) => ({ value: v }),
  colorOf = (n) => new G.Color(n);
const mask = document.createElement("canvas");
mask.width = 1450;
mask.height = 1125;
const laneMap = new G.CanvasTexture(mask);
const reflectRT = new G.WebGLRenderTarget(640, 400, { depthBuffer: true }),
  reflectionCam = new G.PerspectiveCamera();
const unis = {
  wxClock: U(0),
  wxWet: U(0),
  wxSnow: U(0),
  wxRain: U(0),
  wxCloud: U(0),
  wxNight: U(0),
  wxMap: U(laneMap),
  wxMirror: U(reflectRT.texture),
  wxMatrix: U(new G.Matrix4()),
  wxHaze: U(new G.Color()),
  wxWind: U(0),
};
function resetWeather() {
  wx.fill(0);
  wx[weather()] = 1;
  wet = wx[0];
  frost = wx[1] * 0.66;
  solarTime = stage == 3 ? PI : 0.32;
  phaseMode = 0;
  $("#day").textContent = phases[0];
  wxTime = clock;
  flash = 0;
  stormAt = clock + 5;
  c = mask.getContext("2d");
  c.save();
  c.scale(0.5, 0.5);
  rect(0, 0, 2900, 2250, "#000");
  road(207, "#ff2000");
  road(174, "#ff6600");
  road(137, "#ffef00");
  road(100, "#ff8800");
  road(64, "#ffef00");
  road(27, "#ff9900");
  c.restore();
  c = overlay;
  laneMap.needsUpdate = true;
  spray.length = 0;
}
$("#day").onclick = () => {
  phaseMode = (phaseMode + 1) % 4;
  $("#day").textContent = phases[phaseMode];
  $("#day").blur();
};
const glslNoise = `
float whash(vec2 p){
 vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float wnoise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(whash(i),whash(i+vec2(1,0)),f.x),mix(whash(i+vec2(0,1)),whash(i+1.),f.x),f.y);
}`;
asphalt.onBeforeCompile = (shader) => {
  Object.assign(shader.uniforms, unis);
  shader.vertexShader =
    "varying vec3 wGround;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\nwGround=position;",
    );
  shader.fragmentShader =
    `
 varying vec3 wGround;
 uniform sampler2D wxMap,wxMirror;
 uniform mat4 wxMatrix;
 uniform vec3 wxHaze;
 uniform float wxClock,wxWet,wxRain,wxSnow,wxCloud,wxNight,wxWind;
 ` +
    glslNoise +
    "\n" +
    shader.fragmentShader
      .replace(
        "#include <map_fragment>",
        `
 #include <map_fragment>
 vec2 wp=wGround.xz;
 vec2 lane=texture2D(wxMap,vMapUv).rg;
 lane.g=texture2D(wxMap,vMapUv+wxSnow*(wnoise(wp*.024)-.5)*.005).g;
 float grain=wnoise(wp*.31);
 float pools=.57*wnoise(wp*vec2(.019,.033))+.28*wnoise(wp*.073)+.15*grain;
 float puddle=wxWet*lane.r*smoothstep(.39,.67,pools);
 float cover=wxSnow*clamp(.53+.83*pools-.71*lane.g,0.,1.);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.89,.98)*(.73+grain*.27),cover);
 diffuseColor.rgb*=1.-wxWet*.22-puddle*.28;
 `,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `
 #include <roughnessmap_fragment>
 roughnessFactor=mix(roughnessFactor,.19,puddle);
 `,
      )
      .replace(
        "#include <opaque_fragment>",
        `
 vec2 scroll=wp*.0027+vec2(wxClock*.045,-wxClock*.022);
 float cloud=smoothstep(.32,.79,wnoise(scroll)*.74+wnoise(scroll*2.77)*.26);
 outgoingLight*=1.-cloud*wxCloud;
 if(wxWet>.005&&lane.r>.01){
  vec2 uv=wp*.058;
  vec2 cell=floor(uv);float h=whash(cell);
  float age=fract(wxClock*1.9+h*23.);
  vec2 d=fract(uv)-.26-.48*vec2(h,whash(cell+8.));
  float ring=(1.-smoothstep(.002,.025,abs(length(d)+.028*(grain-.5)-age*(.12+.14*h))))*(1.-age)*wxRain*smoothstep(.23,.8,h);
  vec4 projected=wxMatrix*vec4(wGround,1.);
  vec2 uvR=.5+.5*projected.xy/projected.w;
  uvR+=vec2(.009,.024)*(pools-.47)+vec2(.006,.012)*(grain-.5)+d*ring*.12;
  vec3 refl=texture2D(wxMirror,clamp(uvR,.002,.998)).rgb;
  float edge=smoothstep(0.,.035,min(min(uvR.x,1.-uvR.x),min(uvR.y,1.-uvR.y)));
  float fresnel=pow(1.-abs(normalize(cameraPosition-wGround).y),2.);
  float strength=(.055*wxWet+.35*puddle)*(1.+fresnel)*lane.r;
  outgoingLight=mix(outgoingLight,refl,edge*strength*.87);
  outgoingLight+=wxHaze*(.035+.066*puddle)*wxWet+ring*(.017+.092*puddle);
 }
 #include <opaque_fragment>`,
      );
};
function mirrorRoad() {
  if (wet < 0.005) return;
  cam.updateMatrixWorld();
  let p = me,
    level = ground(p.x, p.y),
    v = reflectionCam;
  v.copy(cam);
  v.position.y = 2 * level - cam.position.y;
  let dir = cam.getWorldDirection(new G.Vector3());
  dir.y *= -1;
  v.up.set(0, -1, 0);
  v.lookAt(v.position.clone().add(dir));
  v.updateMatrixWorld();
  unis.wxMatrix.value.multiplyMatrices(
    v.projectionMatrix,
    v.matrixWorldInverse,
  );
  const hide = [
    land,
    base,
    arrow,
    marker,
    skid,
    particles,
    weatherGroup,
    pulse,
    ...pickups,
  ];
  let was = hide.map((o) => o.visible);
  hide.forEach((o) => (o.visible = false));
  renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(reflectRT);
  renderer.render(scene, v);
  renderer.setRenderTarget(null);
  renderer.shadowMap.autoUpdate = true;
  hide.forEach((o, i) => (o.visible = was[i]));
}
// Soft, depth-tested mist and lamp halos.
function spriteTex(mist) {
  let cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  let u = cv.getContext("2d"),
    data = u.createImageData(128, 128);
  for (let i = 0; i < 16384; i++) {
    let x = ((i % 128) - 64) / 64,
      y = (floor(i / 128) - 64) / 64,
      d = hypot(x, y);
    let a = mist
      ? max(0, 1 - d * d) ** 2 *
        (0.65 +
          0.18 * sin(7 * x + sin(y * 11)) +
          0.12 * sin(13 * y + cos(x * 15)) +
          0.05 * randomFX())
      : max(0, 1 - d) ** 3;
    data.data.set([255, 255, 255, 255 * a], i * 4);
  }
  u.putImageData(data, 0, 0);
  return new G.CanvasTexture(cv);
}
const weatherGroup = group(scene),
  soft = spriteTex(false),
  smoke = spriteTex(true);
function sprite(parent, color, size, add = true) {
  let o = new G.Sprite(
    new G.SpriteMaterial({
      map: add ? soft : smoke,
      color,
      transparent: true,
      depthWrite: false,
      blending: add ? G.AdditiveBlending : G.NormalBlending,
    }),
  );
  o.scale.set(size, size, 1);
  parent.add(o);
  return o;
}
const extraBeams = vehicles.map((m, i) => {
  let light = new G.SpotLight(0xffedc0, 0, 210, 0.39, 0.66, 1.85);
  m.root.add(light, light.target);
  light.position.set(0, 14, -33);
  light.target.position.set(0, -6, -139);
  let paintwork = new Set();
  m.body.traverse((part) => {
    if (
      part.material?.isMeshStandardMaterial &&
      part.material.color.equals(colorOf(liveries[i][0]))
    )
      paintwork.add(part.material);
  });
  let lamps = [];
  for (let s of [-1, 1]) {
    let front = sprite(m.root, 0xffeda9, 27),
      rear = sprite(m.root, 0xff260b, 21);
    front.position.set(s * 11, 9, -liveries[i][6] - 2);
    rear.position.set(s * 10, 9, liveries[i][6] + 2);
    lamps.push({ front, rear });
  }
  let red = new G.PointLight(0xff1905, 0, 48, 1.85);
  red.position.set(0, 7, 34);
  m.root.add(red);
  return { light, lamps, red, paintwork };
});
const streetLights = Array.from({ length: 4 }, () => {
  let l = new G.PointLight(0xffdb8c, 0, 190, 1.7);
  scene.add(l);
  let halo = sprite(weatherGroup, 0xffda99, 57);
  return { l, halo };
});
const lamps = [];
const skyColor = new G.Color(),
  floorLight = new G.Color(),
  lightColor = new G.Color();
function lightScene(x, y, z) {
  const dt = clip(clock - wxTime, 0, 0.12);
  wxTime = clock;
  const k = weather();
  for (let i = 0; i < 4; i++)
    wx[i] += ((k == i ? 1 : 0) - wx[i]) * ease(2.2, dt);
  const [rain, snow, sand, fair] = wx;
  wet += (rain - wet) * ease(rain > wet ? 1.15 : 0.44, dt);
  frost += (snow - frost) * ease(snow > frost ? 0.27 : 0.55, dt);
  if (!phaseMode) solarTime += (dt * T) / 154;
  else
    solarTime +=
      angle([0, 0.59, 1.47, PI][phaseMode] - solarTime) * ease(2.1, dt);
  let altitude = cos(solarTime),
    gold = Math.exp(-((altitude - 0.09) ** 2) / 0.092);
  dark = clip((0.16 - altitude) * 2.65, 0, 1);
  let azimuth = solarTime + 0.37 + 0.1 * sin(clock * 0.09);
  let height = 0.38 + 0.76 * abs(altitude);
  gust = 0.58 + 0.24 * sin(clock * 0.83) + 0.14 * cos(clock * 1.73);
  if (clock > stormAt) {
    flash = rain * 1.6;
    if (rain > 0.35) hitSound("thunder", rain * 0.78);
    stormAt = clock + 5 + randomFX() * 7;
  }
  flash *= Math.exp(-dt * 6.8);
  const clouds = 0.5 + 0.28 * sin(clock * 0.62) + 0.22 * cos(clock * 0.33);
  sun.position.set(
    x - 830 * cos(azimuth),
    y + 830 * height,
    z - 830 * sin(azimuth),
  );
  sun.target.position.set(x, y, z);
  sun.color
    .setHex(0xffedcc)
    .lerp(colorOf(0xff9240), gold)
    .lerp(colorOf(0xabc9ff), rain * 0.83 + snow * 0.63)
    .lerp(colorOf(0x83abff), dark);
  sun.intensity =
    (2.88 - 0.44 * clouds - 1.56 * rain - 1.1 * snow - 1.14 * sand) *
      (1 - 0.72 * dark) +
    flash;
  ambient.color
    .setHex(0xe4f1ff)
    .lerp(colorOf(0xb8ccfa), rain)
    .lerp(colorOf(0xffcd93), sand)
    .lerp(colorOf(0xffcbbb), 0.42 * gold)
    .lerp(colorOf(0x9cafec), dark);
  ambient.groundColor
    .setHex(stage == 2 ? 0xb5cfff : stage == 4 ? 0x94ac75 : 0xeab68c)
    .lerp(colorOf(0xbad1e5), snow)
    .lerp(colorOf(0x4a486b), dark + 0.42 * rain * (1 - dark));
  ambient.intensity =
    1.6 + 0.23 * snow - 0.21 * rain - 0.47 * dark + flash * 0.9;
  skyColor
    .setHex(0xf3d6ab)
    .lerp(colorOf(0xff9863), gold)
    .lerp(colorOf(0x8399b5), rain)
    .lerp(colorOf(0xd4e5f5), snow)
    .lerp(colorOf(0xd19355), sand)
    .lerp(colorOf(0x19213e), dark * 0.88);
  scene.fog.color.copy(skyColor);
  scene.background.copy(skyColor);
  scene.fog.near =
    430 * fair + 260 * rain + 245 * snow + (170 - 70 * gust) * sand;
  scene.fog.far =
    2120 * fair + 1350 * rain + 1250 * snow + (1100 - 205 * gust) * sand;
  asphalt.roughness = 0.89 - 0.39 * wet;
  asphalt.emissive.setHex(0x070916).multiplyScalar(dark);
  let illumination = clip(
    dark + rain * 0.8 + snow * 0.59 + sand * 0.6 + gold * 0.47,
    0,
    1,
  );
  for (let b of cars) {
    let { light, lamps, red, paintwork } = extraBeams[b.model],
      braking = b.pitch < -0.016;
    for (let surface of paintwork) {
      surface.emissive.copy(surface.color);
      surface.emissiveIntensity = dark * (b.i ? 0.13 : 0.23);
      surface.roughness = 0.34 - wet * 0.16;
    }
    light.intensity = b.i ? 29000 * illumination : 0;
    red.intensity = (braking ? 410 : 90) * (0.12 + illumination);
    for (let pair of lamps) {
      pair.front.material.opacity = illumination * 0.74;
      pair.rear.material.opacity =
        (braking ? 0.95 : 0.4) * (0.2 + illumination);
    }
  }
  for (let beam of beams) beam.intensity = 37500 * illumination;
  const nearest = lamps
    .map((p) => ({ ...p, d: (p.x - x) ** 2 + (p.z - z) ** 2 }))
    .sort((a, b) => a.d - b.d);
  streetLights.forEach(({ l, halo }, i) => {
    let p = nearest[i];
    if (!p) {
      halo.visible = false;
      l.intensity = 0;
      return;
    }
    halo.visible = true;
    halo.position.set(p.x, p.y + 74, p.z);
    l.position.set(p.x, p.y + 52, p.z);
    l.color.setHex(p.color);
    halo.material.color.copy(l.color);
    l.intensity = 4800 * illumination;
    halo.material.opacity = 0.87 * illumination;
  });
  unis.wxClock.value = clock;
  unis.wxWet.value = wet;
  unis.wxSnow.value = frost;
  unis.wxRain.value = rain;
  unis.wxCloud.value = (0.43 - 0.22 * rain - 0.1 * snow) * (1 - 0.84 * dark);
  unis.wxHaze.value.copy(skyColor);
  precipitation(x, y, z, dt);
}
const seeds = Array.from({ length: 3300 }, () => [
  randomFX(),
  randomFX(),
  randomFX(),
  randomFX(),
]);
const wrapWX = (a, s) => a - s * floor(a / s + 0.5);
function field(n, lines, color) {
  let geo = new G.BufferGeometry(),
    buf = new G.BufferAttribute(new Float32Array(n * 3), 3);
  geo.setAttribute("position", buf);
  buf.setUsage(G.DynamicDrawUsage);
  let mat = lines
    ? new G.LineBasicMaterial({ color, transparent: true, depthWrite: false })
    : new G.ShaderMaterial({
        uniforms: { fade: U(0), sz: U(0) },
        transparent: true,
        depthWrite: false,
        vertexShader: `uniform float sz;varying float f;
 void main(){
 vec4 p=modelViewMatrix*vec4(position,1.);
 float r=fract(dot(position.xz,vec2(.00019,.00031)));
 gl_Position=projectionMatrix*p;
 gl_PointSize=clamp(sz*(.46+r)/max(1.,-p.z),1.,10.);
 f=smoothstep(16.,80.,-p.z)*(.4+.58*r);
 }`,
        fragmentShader: `varying float f;uniform float fade;void main(){
 vec2 q=gl_PointCoord-.5;float a=1.-smoothstep(.015,.24,dot(q,q));
 gl_FragColor=vec4(.94,.98,1.,a*f*fade);
 }`,
      });
  let obj = lines ? new G.LineSegments(geo, mat) : new G.Points(geo, mat);
  obj.frustumCulled = false;
  weatherGroup.add(obj);
  return { obj, geo, buf, mat };
}
const rainfall = field(6600, true, 0xbcd9ff),
  snowfall = field(3300, false),
  dust = field(2600, true, 0xe5c28c);
const banks = Array.from({ length: 19 }, (_, i) =>
  sprite(weatherGroup, 0xffffff, 300, false),
);
const spray = [],
  trail = Array.from({ length: 84 }, () =>
    sprite(weatherGroup, 0xffffff, 1, false),
  );
let windX = 0,
  windZ = 0,
  puffTime = 0;
function precipitation(x, y, z, dt) {
  let [rain, snow, sand] = wx,
    t = clock;
  windX += dt * (12 + gust * 20);
  windZ += dt * (7 + sin(t) * 6);
  const close = state == "menu" || state == "end";
  for (let f of [rainfall, snowfall, dust]) {
    let r = f === rainfall,
      b = f === dust,
      weight = r ? rain : b ? sand : snow;
    f.obj.visible = weight > 0.01;
    if (!f.obj.visible) continue;
    if (r || b) f.mat.opacity = weight * (r ? 0.32 : 0.29);
    else {
      f.mat.uniforms.fade.value = weight * (1 - 0.18 * dark);
      f.mat.uniforms.sz.value = cv.height * 2.45;
    }
    let n = 0,
      count = b ? 1300 : r ? 3300 : 2450;
    for (let j = 0; j < count; j++) {
      let [a, g, e, v] = seeds[j],
        near = close && j < 930,
        span = near ? 285 : 1300,
        high = near ? 123 : 385;
      let px =
        x +
        wrapWX(
          span * a -
            x -
            windX * (b ? 9 : r ? 3.2 : 0.9) +
            (!r ? sin(t * 2 + e * 48) * 9 : 0),
          span,
        );
      let pz =
        z +
        wrapWX(
          span * g -
            z +
            windZ * (b ? 4 : r ? 1.2 : 0.7) +
            (!r ? cos(t * 1.1 + a * 63) * 5 : 0),
          span,
        );
      let top = high * e - t * (r ? 536 + v * 221 : b ? 11 : 39 + v * 29);
      let py = top - floor(top / high) * high;
      let h0 = ground(px, pz);
      if (px < 310 && (stage == 1 || stage == 5)) h0 = 0;
      if (b) py *= 0.39;
      let length = r ? min(py, 8 + v * 17) : b ? 3 + v * 11 : 0;
      f.buf.setXYZ(n++, px, py + h0, pz);
      if (r || b)
        f.buf.setXYZ(
          n++,
          px + length * (b ? 1 : 0.17),
          py + h0 - (r ? length : 1),
          pz - length * (b ? 0.29 : 0.04),
        );
    }
    f.geo.setDrawRange(0, n);
    f.buf.needsUpdate = true;
  }
  banks.forEach((o, i) => {
    let [a, b, e, v] = seeds[i],
      px = x + wrapWX(1480 * a - x - windX * (1.7 + v * 3), 1480),
      pz = z + wrapWX(1480 * b - z + windZ * 2, 1480);
    o.position.set(px, ground(px, pz) + 16 + 58 * e, pz);
    o.scale.set(290 + 415 * v, 84 + 212 * e, 1);
    o.material.opacity = clip(
      (0.09 * rain + 0.15 * snow + sand * (0.28 + gust * 0.36)) *
        (0.6 + 0.35 * sin(t * 1.6 + i)),
      0,
      1,
    );
    o.material.color.copy(skyColor);
    o.visible = o.material.opacity > 0.002;
  });
  if (state == "race" && t > puffTime) {
    puffTime = t + 0.038;
    for (let b of cars) {
      let speed = min(1, abs(b.v) / 330);
      if (b.done || speed < 0.2 || !b.contact) continue;
      let amp = clip(
        wet +
          0.8 * frost +
          0.5 * sand +
          0.38 * b.slide +
          (stage == 4 ? 0.45 : 0),
        0,
        1,
      );
      if (amp < 0.04) continue;
      for (let s of [-1, 1])
        spray.push({
          x: b.x - cos(b.a) * 21 - s * 13 * sin(b.a),
          z: b.y - sin(b.a) * 21 + s * 13 * cos(b.a),
          a: b.a,
          s,
          t,
          v: speed,
          amp,
          life: 0.28 + randomFX() * 0.19,
        });
    }
  }
  while (spray.length && (spray.length > 84 || t - spray[0].t > 0.5))
    spray.shift();
  trail.forEach((o, i) => {
    let p = spray[i];
    o.visible = !!p && t - p.t < p.life;
    if (!o.visible) return;
    let age = (t - p.t) / p.life,
      px = p.x - 20 * age * (cos(p.a) + p.s * sin(p.a)),
      pz = p.z - 20 * age * (sin(p.a) - p.s * cos(p.a));
    o.position.set(px, ground(px, pz) + 4 + age * 16 * p.v, pz);
    let size = 9 + 43 * age * p.v;
    o.scale.set(size, size * 0.76, 1);
    o.material.opacity = (1 - age) ** 1.6 * p.v * p.amp * 0.66;
    o.material.color
      .setHex(wet > 0.26 ? 0xb1cbe1 : frost > 0.24 ? 0xe4f5ff : 0xd69c6b)
      .multiplyScalar(1 - dark * 0.52);
  });
}

let propsRoad = [],
  oil = [],
  bursts = [],
  wreckage = [],
  movers = [],
  repairSpots = [];
const fixtures = group(scene),
  hazards = group(scene);
const plus = sign("+", "#059764", "#eeffff", 128),
  hazardMat = unlit(0xff6022),
  repairMat = unlit(0x47ffc8);
const flashLamp = new G.PointLight(0xff8022, 0, 190, 1.65);
scene.add(flashLamp);
const shockGeo = new G.RingGeometry(0.9, 1, 44);
const shocks = Array.from({ length: 5 }, () => {
  let o = mesh(
    scene,
    shockGeo,
    new G.MeshBasicMaterial({
      color: 0xffde97,
      transparent: true,
      depthWrite: false,
      side: G.DoubleSide,
    }),
  );
  o.rotation.x = -PI / 2;
  o.castShadow = false;
  return o;
});
let oilPaint = new G.MeshStandardMaterial({
  color: 0x0c1125,
  metalness: 0.8,
  roughness: 0.13,
});
const slicks = Array.from({ length: 14 }, () => {
  let o = mesh(scene, cyl, oilPaint, 0, 0, 0, 29, 0.6, 18);
  o.castShadow = false;
  return o;
});
const ghost = group(scene),
  ghostMat = new G.MeshBasicMaterial({
    color: 0x64efff,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
shellGhost();
function shellGhost() {
  let v = vehicles[0];
  for (let part of v.body.children)
    if (
      part.isMesh &&
      part.geometry.attributes.position.count > 180 &&
      !v.flames.includes(part)
    ) {
      let obj = new G.Mesh(part.geometry, ghostMat);
      obj.position.copy(part.position);
      obj.rotation.copy(part.rotation);
      obj.scale.copy(part.scale);
      ghost.add(obj);
    }
  for (let t of v.wheels) {
    let o = mesh(ghost, cyl, ghostMat, t.pivot.position.x, 6, t.z, 6, 6, 6);
    o.rotation.z = PI / 2;
    o.castShadow = false;
  }
}
function sampleRun(list, t) {
  let j = min(list.length - 1, max(0, floor(t * 20))),
    v = list[j],
    w = list[j + 1] || v,
    k = clip(t * 20 - j, 0, 1);
  return {
    x: v[0] + (w[0] - v[0]) * k,
    y: v[1] + (w[1] - v[1]) * k,
    a: v[2] / 1000 + angle((w[2] - v[2]) / 1000) * k,
    height: (v[3] + (w[3] - v[3]) * k) * 0.1,
  };
}
function hazardSetup() {
  fixtures.clear();
  hazards.clear();
  movers = [];
  propsRoad = [];
  repairSpots = [];
  const itemAt = (i, offset) => {
    let p = pt(i);
    return { x: p.x - offset * sin(p.a), z: p.y + offset * cos(p.a), a: p.a };
  };
  for (let f of [0.19, 0.56, 0.88]) {
    let p = itemAt(floor(N * f), f == 0.56 ? -46 : 46),
      o = group(fixtures);
    o.position.set(p.x, ground(p.x, p.z), p.z);
    let tag = block(o, plus, 0, 16, 0, 24, 24, 24);
    repairSpots.push({ ...p, o, tag, wait: 0 });
  }
  for (let i = 48; i < N - 18; i += 26) {
    let p = itemAt(i, (((i - 48) / 26) % 2 ? 1 : -1) * 91),
      type = ((i - 48) / 26) % 4,
      o = group(fixtures);
    o.position.set(p.x, ground(p.x, p.z), p.z);
    o.rotation.y = -p.a;
    if (type == 0) {
      block(o, 0xb06b34, 0, 9, 0, 17, 18, 17);
      for (let s of [-1, 1]) block(o, 0x593722, s * 5, 9, 0, 2, 19, 18);
    }
    if (type == 1) {
      mesh(o, cyl, rubber, 0, 5, 0, 9, 10, 9);
      mesh(o, cyl, 0x333642, 0, 10, 0, 5, 1, 5);
    }
    if (type == 2) {
      block(o, 0xf2f1d0, 0, 8, 0, 25, 15, 6);
      for (let j of [-8, 0, 8])
        block(o, 0xe32b24, j, 8, 0, 4, 16, 7).rotation.z = 0.22;
    }
    if (type == 3) {
      block(o, black, 0, 1, 0, 11, 2, 11);
      mesh(o, cone, hazardMat, 0, 10, 0, 6, 19, 6);
      mesh(o, cyl, 0xffffff, 0, 10, 0, 3.6, 3, 3.6);
    }
    propsRoad.push({ ...p, o, type, hit: 0 });
  }
  for (let i = 0; i < 12; i++) {
    let obj = group(hazards),
      q = pt(floor(((i + 0.47) * N) / 12)),
      x = q.x - 204 * sin(q.a),
      z = q.y + 204 * cos(q.a);
    let side = i % 2 ? 1 : -1;
    if (stage == 0) {
      if (i % 2) {
        mesh(obj, stone, 0xaa7445, 0, 7, 0, 9, 9, 9);
      } else
        for (let s of [-1, 1])
          block(obj, 0x3e2920, s * 8, 0, 0, 18, 1, 4).rotation.z = 0.25 * s;
    } else if (stage == 1 || stage == 5) {
      x = 65 + (i % 3) * 53;
      z = i * 284;
      let ship = stage == 5;
      mesh(
        obj,
        stone,
        ship ? 0x354157 : 0xfff2c0,
        0,
        5,
        0,
        ship ? 31 : 12,
        10,
        ship ? 73 : 34,
      );
      block(obj, 0x245677, 0, 14, 5, 18, 10, 21);
      if (ship) {
        for (let s of [-1, 1])
          block(obj, s > 0 ? 0xf79d28 : 0xb33d25, 14 * s, 17, -19, 22, 20, 63);
      } else
        for (let s of [-1, 1])
          block(obj, 0xb3f4fd, 8 * s, 1, 48, 4, 1, 55).rotation.y = s * 0.23;
    } else if (stage == 2) {
      if (i >= 6) continue;
      z = 415 + i * 315;
      x = 400;
      block(hazards, 0x212537, 1450, 154, z, 2800, 1.1, 1.1);
      for (let x of [120, 2730]) block(hazards, 0x46535f, x, 73, z, 6, 165, 6);
      block(obj, black, 0, 9, 0, 2, 16, 2);
      roundPanel(obj, 0xcf3a35, 0, -8, 0, 33, 24, 23, 4);
      block(obj, 0x294152, 0, -5, 0, 34, 10, 24);
    } else if (stage == 3) {
      if (i % 2) {
        x = 104;
        z = 300 * i;
        block(obj, 0x43586a, 0, 10, 0, 31, 16, 60);
        block(obj, 0x223655, 0, 21, 0, 26, 10, 30);
        block(obj, white, 0, 10, -30, 27, 3, 2);
      } else {
        let p = itemAt(floor(((i + 0.2) * N) / 12), -155);
        x = p.x;
        z = p.z;
        obj.rotation.y = -p.a;
        block(obj, black, 0, 39, 0, 91, 40, 6);
        block(obj, sponsor, 0, 39, 0, 88, 37, 7);
      }
    } else {
      if (i % 2) {
        for (let j = 0; j < 5; j++)
          mesh(obj, frond, 0x91c949, j * 5, 0, j, 4, 1, 8, j);
      } else
        for (let s of [-1, 1]) mesh(obj, frond, 0xff9a26, s * 3, 0, 0, 4, 1, 5);
    }
    movers.push({ obj, x, z, i, side });
  }
}
function resetEffects() {
  bursts = [];
  wreckage = [];
  oil = [];
  record = [];
  driftTotal = driftScore = 0;
  lastPlace = 1;
  elimLap = 0;
  slowTime = 0;
  for (let o of propsRoad) {
    o.hit = 0;
    o.o.visible = true;
  }
  for (let o of repairSpots) o.wait = 0;
  ghostData = [];
  if (eventId == 2)
    try {
      ghostData = JSON.parse(localStorage["dustGhost" + stage] || "[]");
    } catch {}
}
function pyros(x, z, level = 1) {
  bursts.push({ x, z, level, t: 0 });
  if (bursts.length > 5) bursts.shift();
  for (let i = 0; i < 14; i++) {
    let a = randomFX() * T,
      v = (70 + randomFX() * 123) * level;
    wreckage.push({
      x,
      z,
      t: 0,
      dx: v * cos(a),
      dz: v * sin(a),
      up: 50 + randomFX() * 130,
      life: 0.72 + randomFX() * 0.37,
      r: 2 + randomFX() * 3,
      col: i % 3 ? 0x442d29 : 0xff9a35,
    });
  }
  if (hypot(me.x - x, me.y - z) < 480) hitSound("land", level);
}
function damage(b, points) {
  if (b.guard || b.done || eventId == 2) return;
  b.hp = max(0, b.hp - points * (eventId == 4 ? 2 : 1));
  if (b.hp > 0) return;
  pyros(b.x, b.y);
  if (eventId == 4) {
    eliminate(b);
    return;
  }
  b.hp = b.maxHP * 0.55;
  b.v = 0;
  b.slow = 2.4;
  b.guard = 3;
  b.spin = 0.76;
  if (!b.i) notice("紧急维修 · 恢复 55%");
}
function encounter(b, dt) {
  if (b.done || b.lift > 12) return;
  for (let p of propsRoad) {
    if (p.hit || abs(p.x - b.x) > 36 || hypot(p.x - b.x, p.z - b.y) > 26)
      continue;
    p.hit = time;
    p.dx = cos(b.a) * b.v * 0.32;
    p.dz = sin(b.a) * b.v * 0.32;
    if (!b.i) {
      hitSound("metal", 0.22);
      shake = max(1.25, shake);
    }
    b.v *= b.guard ? 0.999 : 0.971;
    for (let j = 0; j < 5; j++)
      wreckage.push({
        x: p.x,
        z: p.z,
        t: 0,
        dx: p.dx + randomFX() * 64 - 32,
        dz: p.dz + randomFX() * 64 - 32,
        up: 70 + 80 * randomFX(),
        life: 0.76,
        r: 3,
        col: [0xa27a48, 0x272329, 0xf6efde, 0xff4f12][p.type],
      });
  }
  for (let p of repairSpots)
    if (p.wait <= time && b.hp < b.maxHP && hypot(p.x - b.x, p.z - b.y) < 39) {
      b.hp = min(b.maxHP, b.hp + 38);
      p.wait = time + 4;
      if (!b.i) {
        notice("维修完成");
        beep(1080);
      }
    }
  for (let f of oil)
    if (!b.guard && b != f.by && hypot(b.x - f.x, b.y - f.z) < 37) {
      b.spin = 0.62;
      b.slow = 0.83;
      b.yawKick = 1.4;
      f.t = -99;
      if (!b.i) notice("路面打滑");
    }
  if (b.hp < b.maxHP * 0.44 && randomFX() < dt * 9)
    wreckage.push({
      x: b.x + cos(b.a) * 18,
      z: b.y + sin(b.a) * 18,
      t: 0,
      dx: 0,
      dz: 0,
      up: 45,
      life: 0.85,
      r: 8,
      col: 0x40404a,
      smoke: true,
    });
}
function motion() {
  for (let { lift, x, y, z } of hoists)
    lift.position.set(
      x - 68 + sin(clock * 0.6 + z) * 32,
      y + 47 + 7 * sin(clock * 0.83 + z),
      z,
    );
  const t = clock;
  for (let { obj, x, z, i, side } of movers) {
    let u = t + i * 21;
    if (!stage) {
      if (i % 2) {
        obj.position.set(
          x + 60 * sin(u),
          ground(x, z) + 5 + abs(sin(3 * u)) * 6,
          z + 30 * cos(u),
        );
        obj.rotation.z = u * 4;
      } else {
        obj.position.set(
          x + 115 * cos(u * 0.62),
          155 + sin(u) * 12,
          z + 80 * sin(u * 0.62),
        );
        obj.rotation.y = -u * 0.62;
      }
    } else if (stage == 1 || stage == 5) {
      obj.position.set(
        x,
        2 + sin(u * 2),
        2450 - ((z + t * (stage == 1 ? 140 : 36)) % 2800),
      );
    } else if (stage == 2)
      obj.position.set(1430 + 1220 * sin(u * 0.14), 141, z);
    else if (stage == 3) {
      if (i % 2) obj.position.set(x, 2, 2400 - ((z + t * 148) % 2600));
      else {
        obj.position.set(x, ground(x, z), z);
        obj.scale.y = 0.92 + 0.13 * sin(u * 3);
      }
    } else {
      obj.position.set(
        x + 55 * sin(u),
        ground(x, z) + 48 + 38 * sin(u * 1.2),
        z + 42 * cos(u),
      );
      obj.rotation.z = sin(u * 6);
    }
  }
  for (let p of propsRoad) {
    let age = p.hit ? time - p.hit : 0;
    p.o.visible = age < 0.86;
    if (p.o.visible) {
      let x = p.x + (p.dx || 0) * age,
        z = p.z + (p.dz || 0) * age;
      p.o.position.set(x, ground(x, z) + max(0, age * (160 - 215 * age)), z);
      p.o.rotation.set(age * 8, -p.a, age * 6);
    }
  }
  for (let q of repairSpots) {
    q.o.visible = q.wait <= time && eventId != 2;
    q.tag.rotation.y = t * 2;
    q.tag.position.y = 17 + 3 * sin(t * 4);
  }
  oil = oil.filter((o) => time - o.t < 17);
  slicks.forEach((o, i) => {
    let f = oil[i];
    o.visible = !!f;
    if (f) {
      o.position.set(f.x, ground(f.x, f.z) + 1, f.z);
      o.rotation.y = -f.a;
    }
  });
  ghost.visible =
    eventId == 2 && state == "race" && ghostData.length > time * 20;
  if (ghost.visible) {
    let f = sampleRun(ghostData, time);
    ghost.position.set(f.x, f.height + 1, f.y);
    ghost.rotation.y = -f.a - PI / 2;
  }
  flashLamp.intensity = 0;
  shocks.forEach((o, i) => {
    let b = bursts[i];
    o.visible = !!b && b.t < 0.45;
    if (!o.visible) return;
    o.position.set(b.x, ground(b.x, b.z) + 6, b.z);
    o.scale.setScalar(8 + b.t * 232 * b.level);
    o.material.opacity = 0.9 - 2 * b.t;
    if (i == bursts.length - 1) {
      flashLamp.position.copy(o.position);
      flashLamp.position.y += 20;
      flashLamp.intensity = 45000 * b.level * Math.exp(-b.t * 10);
    }
  });
}
function effectsDraw(puff) {
  for (let o of bursts)
    if (o.t < 0.8) {
      let a = o.t;
      for (let j = 0; j < 9; j++) {
        let r = (7 + j * 1.4) * o.level;
        puff(
          o.x + sin(j * 5) * r,
          o.z + cos(j * 5) * r,
          (1 - a * 0.86) * r,
          a > 0.32 ? 0x342c30 : j % 2 ? 0xffbe3b : 0xff5527,
          10 + a * (50 + 6 * j),
        );
      }
    }
  for (let f of wreckage)
    puff(
      f.x,
      f.z,
      f.r * (f.smoke ? 1 + f.t : 1 - f.t * 0.65),
      f.col,
      f.smoke
        ? 13 + f.up * f.t
        : 3 + abs(f.t * (f.up - f.t * 223)) * (1 - f.t / f.life),
    );
}
function raceHud() {
  const pad = touch.offsetHeight ? touch.offsetLeft * 0.85 : 0,
    size = min(1, (w - pad * 2) / 760, h / 500),
    W = (w - pad * 2) / size,
    H = h / size;
  c.save();
  c.translate(pad, 0);
  c.scale(size, size);
  if (state == "replay") {
    rect(0, 0, W, 42, "#111620");
    rect(0, H - 52, W, 52, "#111620");
    label("▶  赛末回放　 /　 0.5 ×", W / 2, H - 20, 17, "#ffe151");
    c.restore();
    return;
  }
  const bg = "#0a101ee3",
    gold = "#ffce39",
    aqua = "#50e8fa";
  rect(16, 16, 260, 88, bg);
  rect(16, 16, 5, 88, gold);
  label(eventId == 2 ? "计时" : rank() + " / 4", 34, 54, 29, gold, "left");
  label(
    "第 " + clip(me.lap + 1, 1, 3) + " / 3 圈",
    252,
    51,
    17,
    "#fff",
    "right",
  );
  label(fmt(time), 34, 86, 19, "#fff", "left");
  label(kinds[eventId], 252, 85, 15, "#dbe3f3", "right");
  let hp = me.hp / me.maxHP;
  rect(16, 111, 192, 84, bg);
  for (let [i, l, v, col] of [
    [0, "耐久 " + Math.ceil(me.hp), hp, hp < 0.35 ? "#ff643e" : "#76eca5"],
    [
      1,
      me.charge == 1 ? "氮气就绪" : "氮气 " + floor(me.charge * 100) + "%",
      me.charge,
      aqua,
    ],
  ]) {
    let y = 133 + i * 36;
    label(l, 29, y, 14, col, "left");
    rect(29, y + 8, 164, 5, "#ffffff2c");
    rect(29, y + 8, 164 * v, 5, col);
  }
  if (eventId != 2) {
    rect(16, 202, 192, 35, bg);
    label("道具　" + items[me.item], 29, 225, 15, gold, "left");
  }
  let yy = eventId == 2 ? 223 : 264;
  if (me.air > 0.08 || driftScore || me.slide > 0.3) {
    rect(16, yy - 20, 171, 30, bg);
    label(
      me.air > 0.08
        ? "腾空 " + me.air.toFixed(1) + " s"
        : "漂移  " + driftScore + " 分",
      29,
      yy,
      15,
      gold,
      "left",
    );
  }
  c.save();
  c.translate(W - 180, 80);
  rect(0, 0, 164, 122, bg);
  c.translate(-17, -12);
  c.scale(0.066, 0.066);
  road(76, "#a7b2c9");
  road(38, "#4b5364");
  if (eventId != 2)
    for (let p of repairSpots)
      if (p.wait <= time) disk(p.x, p.z, 43, "#5cf5a2");
  for (let b of [...cars].reverse())
    if (!b.done) disk(b.x, b.y, b.i ? 52 : 85, b.color);
  c.translate(me.x, me.y);
  c.rotate(me.a);
  c.beginPath();
  c.moveTo(184, 0);
  c.lineTo(68, -69);
  c.lineTo(68, 69);
  c.fillStyle = "#fff";
  c.fill();
  c.restore();
  if (touch.offsetHeight) {
    rect(W - 180, 208, 164, 45, bg);
    label(Math.round(abs(me.v) * 0.54), W - 168, 242, 33, "white", "left");
    label("KM/H", W - 28, 237, 15, gold, "right");
    rect(W - 180, 253, 164 * min(1, me.rpm / 8000), 4, me.boost ? aqua : gold);
  } else {
    c.save();
    c.translate(W - 111, H - 107);
    disk(0, 0, 86, bg);
    for (let i = 0; i < 35; i++) {
      let a = PI * (0.76 + (i * 1.48) / 35);
      c.beginPath();
      c.arc(0, 0, 72, a, a + 0.094);
      c.lineWidth = 9;
      c.strokeStyle =
        i < me.rpm / 225
          ? i >= 28
            ? "#ff572f"
            : me.boost
              ? aqua
              : gold
          : "#ffffff25";
      c.stroke();
    }
    label(Math.round(abs(me.v) * 0.54), 0, 10, 43, "white");
    label("KM/H", 0, 28, 12, "#b8c4d4");
    label((me.v < -3 ? "R" : me.gear) + " 挡", 0, 58, 19, gold);
    label(Math.round(me.rpm) + " RPM", 0, -33, 12, "#fff");
    c.restore();
  }
  if (state == "count") {
    rect(W / 2 - 99, H * 0.22 - 31, 198, 62, bg);
    for (let j = 0; j < 3; j++) {
      disk(
        W / 2 - 59 + j * 59,
        H * 0.22,
        20,
        j <= 3 - Math.ceil(count)
          ? ["#ff3938", "#ff3f24", "#ffb424"][j]
          : "#3b414b",
      );
    }
  } else if (time < 0.75) label("GO!", W / 2, H * 0.28, 64, "#83ff94");
  else if (ttl > 0) {
    rect(W / 2 - 110, H * 0.73 - 23, 220, 36, bg);
    label(msg, W / 2, H * 0.73, 17, gold);
  }
  if (me.boost) {
    for (let i = 0; i < 34; i++) {
      let a = i * 2.39996,
        k = 0.35 + 0.3 * ((clock * 1.9 + i * 0.07) % 1);
      c.beginPath();
      c.moveTo(W * (0.5 + k * cos(a)), H * (0.5 + k * sin(a)));
      c.lineTo(
        W * (0.5 + (k + 0.09) * cos(a)),
        H * (0.5 + (k + 0.09) * sin(a)),
      );
      c.strokeStyle = "#9afcff67";
      c.lineWidth = 2;
      c.stroke();
    }
  }
  c.restore();
}

function draw() {
  motion();
  let replay = state == "replay",
    demo =
      replay && record.length
        ? sampleRun(record, max(0, time - 1.9 + slowTime * 0.5))
        : me;

  let menu = !veil.hidden,
    show = state == "menu" || state == "end",
    mix = show ? 1 : state == "count" ? max(0, (count - 1.8) / 1.2) : 0;
  mix = mix * mix * (3 - 2 * mix);
  if (ripple) ripple.position.set(sin(clock) * 2, 0, sin(clock * 0.6) * 7);
  for (let rotor of rotors) rotor.rotation.z = clock * 0.8;
  let k = weather(),
    x = demo.x,
    z = demo.y,
    y = ground(x, z),
    portrait = w < h;
  let r = rig,
    u = 1 - mix,
    zoom = r.speed * u;
  let dist = (552 + 178 * zoom) * max(1, (0.79 * h) / w);
  let tx = x + u * (r.x + r.leadX - x + shake * 0.5 * sin(clock * 117)),
    tz = z + u * (r.z + r.leadZ - z + shake * 0.5 * cos(clock * 83));
  let arc =
      modal == "garage" ? 0.6 + orbitAngle : 0.56 + 0.14 * sin(clock * 0.49),
    depth = portrait ? max(155, (86 * h) / w) : max(116, (157 * h) / w);
  if (modal == "garage" && !portrait) depth *= 1.14;
  let tilt = 0.44 + 0.13 * zoom,
    boom = dist * sin(tilt),
    yaw = angle(r.yaw) * u,
    th = y + u * (r.h - y);
  cam.fov = 44 + 5 * zoom;
  for (let o of scenery.children)
    if (o.name == "panel")
      o.visible = !(
        mix > 0.1 &&
        o.position.x < 500 &&
        abs(o.position.z - z) < 230
      );
  if (mix > 0.05) cam.near = clip(1 + mix * (depth - 94), 1, depth * 0.63);
  else cam.near = 1;
  cam.position.set(
    tx - u * boom * sin(yaw) - mix * depth * sin(arc),
    th + dist * cos(tilt) * u + mix * 57,
    tz + u * boom * cos(yaw) - mix * depth * cos(arc),
  );
  cam.lookAt(tx, th + mix * 9, tz);
  skid.material.opacity = 0.54 - 0.32 * frost;
  skid.count = tracks.length;
  tracks.forEach((t, i) => {
    dummy.position.set(t.x, ground(t.x, t.z) + 0.64, t.z);
    dummy.scale.set(3.7 * min(1, 4 - (time - t.t)), 0.16, t.len);
    dummy.rotation.set(
      -Math.atan(
        (ground(t.x + sin(t.a) * 3, t.z + cos(t.a) * 3) -
          ground(t.x - sin(t.a) * 3, t.z - cos(t.a) * 3)) /
          6,
      ),
      t.a,
      0,
      "YXZ",
    );
    dummy.updateMatrix();
    skid.setMatrixAt(i, dummy.matrix);
  });
  if (tracks.length) skid.instanceMatrix.needsUpdate = true;
  if (replay) {
    let phi = demo.a + 1.14 + slowTime * 0.36;
    cam.position.set(x + cos(phi) * 132, demo.height + 78, z + sin(phi) * 132);
    cam.lookAt(x, demo.height + 8, z);
  }
  cam.setViewOffset(
    w,
    h,
    portrait ? 0 : -w * (modal == "garage" ? 0.235 : 0.19) * mix,
    portrait ? h * 0.205 * mix : h * 0.015 * mix,
    w,
    h,
  );
  lightScene(x, y, z);
  for (let b of cars) {
    let m = vehicles[b.model],
      v = m.root;
    m.scratches.visible = b.hp < b.maxHP * 0.7;
    v.visible =
      (modal != "garage" || !b.i) &&
      (!b.done || !b.i) &&
      (!replay || !b.i) &&
      (!b.cloak || !b.i || floor(clock * 5) % 3 == 0);
    let pose = replay && !b.i ? demo : b;
    v.position.set(pose.x, pose.height + 0.45, pose.y);
    m.body.visible = !b.cloak || floor(clock * 8) % 3 != 1;
    v.rotation.set(0, -pose.a - PI / 2 - (b.spin * T) / 0.52, 0);
    m.body.rotation.set(Math.atan(b.nose), 0, Math.atan(b.roll), "ZXY");
    m.wheels.forEach((t, i) => {
      let w = b.springs[i];
      t.pivot.position.y =
        6 + t.pivot.position.x * b.roll - t.z * b.nose + w.travel;
      t.pivot.rotation.set(
        Math.atan(b.nose),
        t.z < 0 ? -b.steer * 0.38 : 0,
        Math.atan(b.roll),
        "ZXY",
      );
      t.wheel.rotation.x = -b.distance / 6;
    });
    for (let f of m.flames) {
      f.visible = b.boost > 0;
      f.scale.y = 0.85 + sin(clock * 45) * 0.25;
    }
    m.shield.visible = b.guard > 0 || b.cloak > 0;
  }
  beams.forEach((beam, i) => {
    beam.visible = true;
    let side = i ? 10 : -10,
      dx = cos(me.a),
      dz = sin(me.a);
    beam.position.set(
      x + dx * 32 - side * dz,
      me.height + 12,
      z + dz * 32 + side * dx,
    );
    beam.target.position.set(
      x + dx * 107 - side * dz,
      ground(x + dx * 107, z + dz * 107),
      z + dz * 107 + side * dx,
    );
  });
  marker.visible = arrow.visible = !menu && !replay && mix < 0.3;
  marker.position.set(x, me.height + 40 + 2 * sin(clock * 5), z);
  let q = pt(me.idx + 26),
    a = q.a;
  arrow.position.set(
    x + cos(a) * 79,
    ground(x + cos(a) * 79, z + sin(a) * 79) + 13,
    z + sin(a) * 79,
  );
  arrow.rotation.y = PI / 2 - a;
  pickups.forEach((o) => (o.visible = false));
  boxes.forEach((p, i) => {
    let o = (pickups[i] ??= block(scene, pickupMat, p.x, 0, p.y, 24, 24, 24));
    o.position.x = p.x;
    o.position.z = p.y;
    o.visible = p.wait <= 0;
    o.position.y = ground(p.x, p.y) + 19 + sin(clock * 3 + i) * 4;
    o.rotation.set(0.3, clock * 2, 0.3);
  });
  props.forEach((o) => (o.visible = false));
  shots.forEach((p, i) => {
    let o = props[i];
    if (!o) {
      o = props[i] = group(scene);
      mesh(o, cyl, black, 0, 4, 0, 15, 7, 15);
      mesh(o, cyl, tailLight, 0, 8, 0, 8, 2, 8);
      block(o, white, 0, 10, 0, 9, 9, 27);
      block(o, tailLight, 0, 10, -13, 8, 8, 8);
      block(o, boostMat, 0, 10, 17, 6, 6, 10);
    }
    o.visible = true;
    o.position.set(p.x, ground(p.x, p.y) + 1, p.y);
    o.rotation.y = -p.a - PI / 2;
    o.children.forEach((m, j) => (m.visible = j < 2 == (p.type == 5)));
  });
  let n = 0,
    col = new G.Color();
  pulse.visible = false;
  function puff(x, z, r, color, height) {
    if (n >= 512) return;
    dummy.position.set(x, ground(x, z) + height, z);
    dummy.scale.setScalar(r);
    dummy.updateMatrix();
    particles.setMatrixAt(n, dummy.matrix);
    particles.setColorAt(n++, col.set(color));
  }
  for (let f of fx)
    if (f.ring) {
      pulse.visible = true;
      pulse.position.set(f.x, ground(f.x, f.y) + 15, f.y);
      pulse.scale.setScalar(300 * (1 - f.t / 0.45));
    } else if (f.boost || wet + frost < 0.1)
      puff(
        f.x,
        f.y,
        (8 * f.t) / 0.42,
        f.boost ? 0x3acfff : k == 1 ? 0xe9faff : 0xbca690,
        4 + (0.42 - f.t) * 24,
      );
  for (let f of sparks)
    puff(f.x, f.y, f.r * (1 - f.t / f.life), f.color, 9 + f.t * 47);
  effectsDraw(puff);
  particles.count = n;
  particles.instanceMatrix.needsUpdate = true;
  if (n) particles.instanceColor.needsUpdate = true;
  mirrorRoad();
  renderer.render(scene, cam);
  c = overlay;
  c.clearRect(0, 0, w, h);
  if (!menu) raceHud();
}
if (document.querySelectorAll) mobileInit();
resize();
onresize = () => {
  resize();
  if (h > w && veil.hidden && navigator.maxTouchPoints) toggle();
};
choose(stage);
let then = null;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = then === null ? 0 : max(0, min(0.1, (now - then) / 1000));
  then = now;
  if (state != "pause") clock += dt;
  while (dt > 0) {
    let d = min(dt, 1 / 100);
    step(d);
    dt -= d;
  }
  mixRace();
  draw();
}
requestAnimationFrame(frame);
