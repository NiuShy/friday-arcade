const $ = (s) => document.querySelector(s),
  K = "#10152b",
  W = "#fff4d5",
  Y = "#ffce44",
  R = "#ff5158",
  B = "#64ddff",
  G = "#60f6ae";
let c,
  seed = 243;
function rand(n) {
  seed = (seed * 16807) % 2147483647;
  return Math.floor((seed / 2147483647) * n);
}
function r(x, y, w, h, f) {
  c.fillStyle = f;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}
function box(x, y, w, h, f, e = K, b = 1) {
  r(x, y, w, h, e);
  r(x + b, y + b, w - 2 * b, h - 2 * b, f);
}
function disc(x, y, d, f) {
  for (let i = -d; i <= d; i++) {
    let j = Math.round(Math.sqrt(d * d - i * i));
    r(x - j, y + i, 2 * j + 1, 1, f);
  }
}
function line(x, y, X, Z, f, s = 1) {
  let n = Math.max(1, Math.abs(x - X), Math.abs(y - Z));
  for (let i = 0; i <= n; i++)
    r(x + ((X - x) * i) / n, y + ((Z - y) * i) / n, s, s, f);
}
function sheet(x, y) {
  box(x, y, 10, 13, W);
  r(x + 2, y + 3, 6, 2, R);
  r(x + 2, y + 7, 5, 1, K);
  r(x + 2, y + 9, 4, 1, K);
}
function badge(x, y) {
  box(x - 9, y - 6, 19, 14, "#ffad36", K, 1);
  r(x - 8, y - 5, 17, 10, Y);
  r(x - 7, y - 4, 15, 8, "#fff5cd");
  box(x - 3, y - 9, 7, 5, "#8190ae");
  r(x - 5, y - 3, 4, 4, "#c27841");
  r(x - 6, y + 1, 6, 2, "#be6244");
  r(x + 2, y - 2, 5, 1, K);
  r(x + 2, y + 1, 4, 1, K);
}
function icon(el, k) {
  el.width = el.height = 22;
  c = el.getContext("2d");
  if (k === "badge") badge(10, 11);
  if (k === "clock") {
    disc(11, 11, 10, K);
    disc(11, 11, 9, "#92b9e9");
    disc(11, 11, 7, W);
    r(10, 5, 2, 7, K);
    r(11, 10, 5, 2, K);
  }
  if (k === "flag") {
    r(3, 2, 2, 19, W);
    r(2, 1, 4, 3, Y);
    for (let i = 0; i < 3; i++) {
      r(5 + i * 5, 3 + (i % 2) * 2, 5, 10, R);
      r(5 + i * 5, 3 + (i % 2) * 2, 5, 2, "#ff9981");
      r(5 + i * 5, 11 + (i % 2) * 2, 5, 2, "#ae374a");
    }
    r(1, 20, 7, 2, "#8292b5");
  }
  if (k === "heart" || k === "empty") {
    for (let i = 0; i < 2; i++) {
      disc(6 + i * 9, 7, 5, K);
      disc(6 + i * 9, 7, 4, k === "heart" ? R : "#394665");
    }
    for (let i = 0; i < 11; i++) {
      r(i, 9 + i, 22 - i * 2, 1, K);
      r(
        i + 2,
        9 + i,
        Math.max(0, 18 - i * 2),
        1,
        k === "heart" ? (i > 4 ? "#cd3052" : R) : "#394665",
      );
    }
    if (k === "heart") {
      r(4, 5, 4, 2, W);
      r(3, 7, 2, 2, W);
    }
  }
  if (k === "off" || k === "on") {
    r(2, 8, 5, 7, W);
    for (let i = 0; i < 6; i++) r(5 + i, 8 - i, 1, 7 + i * 2, W);
    if (k === "off") {
      line(14, 8, 19, 13, R, 2);
      line(14, 13, 19, 8, R, 2);
    } else
      for (let x of [13, 17]) {
        r(x + 1, 8, 2, 7, W);
        r(x, 6, 2, 2, W);
        r(x, 15, 2, 2, W);
      }
  }
}
document
  .querySelectorAll("[data-kind]")
  .forEach((e) => icon(e, e.dataset.kind));
function human(x, y, k, face, step) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(face, 1);
  let hair = ["#29243c", "#923641", "#493558", "#38304b", "#65385c"][k],
    shirt = [Y, "#fa6764", "#b693ff", "#617596", "#56dcc2"][k];
  for (let i of [-1, 1]) {
    let a = i * (step ? 6 : 4) + i * step * 2;
    box(a - 3, -7, 7, 8, "#38416a");
    box(a - 3, -3, 8, 4, K);
    r(a - 2, -1, 6, 1, W);
  }
  c.translate(0, step ? -1 : 0);
  box(-8, -14, 17, 10, shirt, K, 2);
  r(-5, -11, 9, 4, shirt);
  r(-1, -11, 4, 6, W);
  r(0, -11, 2, 5, k === 0 ? R : K);
  box(-11 + step * 2, -11, 6, 6, "#ffb585");
  box(7 - step * 2, -11, 6, 6, "#ffb585");
  if (k === 0) {
    box(-16, -10, 9, 8, "#ad6135");
    r(-14, -7, 5, 1, Y);
  }
  if (k === 1 || k === 2) sheet(5, -13);
  if (k === 1 || k === 4) {
    disc(-8, -28, 6, K);
    disc(-8, -28, 4, hair);
  }
  box(-11, -27, 23, 16, hair, K, 2);
  box(-8, -30, 17, 20, hair, K, 2);
  r(-9, -25, 19, 11, hair);
  r(-5, -22, 15, 9, "#ffc193");
  r(-3, -14, 11, 3, "#ffac79");
  r(-7, -18, 3, 4, "#ffa470");
  r(-7, -24, 15, 4, hair);
  r(-4, -21, 4, 3, hair);
  r(6, -21, 2, 2, hair);
  r(-6, -27, 12, 2, "#ffffff30");
  for (let a of [0, 7]) {
    if (k === 2 || k === 3) box(a - 2, -20, 6, 6, "#ffe0b1");
    r(a, -18, 2, 3, K);
  }
  r(3, -13, 3, 1, K);
  if (!k) {
    r(-10, -24, 20, 3, Y);
    r(-16, -24, 8, 3, Y);
    r(-20, -26, 7, 2, "#f49228");
    r(-14, -21, 5, 2, "#ff943a");
    r(-18, -20, 5, 2, Y);
    r(-4, -30, 4, 3, K);
    r(-6, -32, 3, 3, K);
  }
  if (k === 2) {
    r(-11, -23, 4, 8, B);
    r(-8, -29, 16, 2, B);
  }
  if (k === 3) {
    r(-7, -29, 13, 2, "#9e96a2");
    r(-9, -24, 3, 7, "#bebac8");
    r(-1, -20, 4, 1, K);
    r(4, -19, 2, 1, K);
  }
  c.restore();
}
$("#logo").width = 42;
$("#logo").height = 36;
c = $("#logo").getContext("2d");
for (let i = 0; i < 3; i++) r(i * 3, 17 + i * 6, 9, 2, [W, Y, R][i]);
human(26, 34, 0, 1, 1);
const desks = [
    [105, 116],
    [352, 116],
    [105, 223],
    [352, 223],
  ],
  bg = document.createElement("canvas");
bg.width = 576;
bg.height = 300;
c = bg.getContext("2d");
function plant(x, y) {
  box(x - 7, y - 10, 15, 11, "#bf6646");
  r(x - 5, y - 9, 5, 8, "#f79c56");
  box(x - 9, y - 13, 19, 5, "#ffc074");
  for (let j of [-1, 1, 0])
    for (let i = 0; i < 15; i++) {
      let a = x + j * i * 0.75,
        b = y - 13 - i - (j ? 0 : 7);
      r(a - 3, b, 6, 2, "#15515b");
      r(a - 2, b, 4, 1, j === 1 ? "#29b497" : "#69d68d");
      if (i > 2 && i < 11) r(a - 4, b, 3, 1, "#258674");
    }
}
function desk(x, y) {
  r(x - 3, y + 6, 118, 36, "#1f243feb");
  box(x, y, 112, 33, "#8f4941", K, 2);
  r(x + 3, y + 24, 106, 5, "#633747");
  r(x + 4, y + 28, 104, 3, "#aa6453");
  box(x - 2, y - 2, 116, 26, "#ec9855", K, 2);
  r(x, y, 112, 19, "#ffc47b");
  r(x, y + 19, 112, 2, "#ffe4ac");
  for (let j = 0; j < 35; j++)
    r(x + rand(103), y + rand(19), rand(10), 1, "#f0a669");
  for (let a of [x + 12, x + 70]) {
    box(a + 10, y + 4, 10, 6, "#556280");
    box(a + 6, y + 8, 18, 3, "#2e344d");
    box(a, y - 11, 30, 19, "#182242", K, 2);
    r(a + 2, y - 9, 26, 1, "#6092ad");
    for (let j = 0; j < 5; j++)
      r(
        a + 4 + (j % 2) * 3,
        y - 7 + j * 2,
        4 + rand(13),
        1,
        [B, G, "#f59695"][rand(3)],
      );
    box(a + 4, y + 12, 21, 6, "#7585a1");
    for (let i = 0; i < 6; i++) r(a + 6 + i * 3, y + 14, 2, 2, "#323a5a");
    box(a + 27, y + 13, 4, 5, "#6478aa");
    box(a + 2, y + 27, 26, 14, "#37476a", K, 2);
    box(a + 4, y + 31, 22, 11, "#596796", K, 2);
    r(a + 6, y + 33, 18, 2, "#8192b8");
  }
  sheet(x + 48, y + 5);
  box(x + 59, y + 3, 7, 10, W);
  r(x + 60, y + 4, 5, 3, "#703b41");
}
function office() {
  r(0, 0, 576, 300, "#273454");
  for (let y = 67; y < 300; y += 20)
    for (let x = 0; x < 576; x += 24) {
      r(x, y, 23, 19, ["#394967", "#40516d", "#394969", "#384864"][rand(4)]);
      r(x, y, 23, 1, "#51617b");
      for (let j = 0; j < 3; j++)
        r(x + rand(19), y + rand(16), 3, 1, "#ffffff09");
    }
  for (let [x, y] of desks) {
    box(x - 10, y - 8, 132, 58, "#34425e", "#63718b");
    box(x - 8, y - 6, 128, 54, "#2a3957", "#46577b");
  }
  for (let x of [87, 475])
    for (let y = 79; y < 300; y += 13) r(x, y, 2, 7, "#8698a883");
  for (let y of [172, 203])
    for (let x = 100; x < 470; x += 14) r(x, y, 8, 2, "#7786a383");
  for (let x of [65, 249, 459])
    for (let j = 0; j < 3; j++)
      for (let a = -6; a <= 6; a++)
        r(x + j * 8 - Math.abs(a), 188 + a, 4, 1, "#a2b2cd80");
  r(0, 0, 576, 68, "#18223d");
  let g = c.createLinearGradient(0, 0, 0, 56);
  g.addColorStop(0, "#453c8e");
  g.addColorStop(0.65, "#e16b9a");
  g.addColorStop(1, "#ffb057");
  r(5, 3, 476, 54, g);
  disc(310, 33, 14, "#ffdd86");
  for (let j = 0; j < 30; j++)
    r(rand(458), rand(28) + 6, rand(18) + 5, 1, "#ffab9777");
  for (let j = 0; j < 2; j++)
    for (let x = 6; x < 480;) {
      let y = 29 + 13 * j + rand(12),
        w = 8 + rand(16),
        f = j ? "#232847" : "#664782";
      r(x, y, w, 58 - y, f);
      if (rand(2)) r(x + 3, y - 7, 2, 8, f);
      for (let a = x + 2; a < x + w - 1; a += 4)
        for (let b = y + 3; b < 56; b += 4)
          if (rand(2)) r(a, b, 2, 2, rand(2) ? "#ffa974" : "#a48cd6");
      x += w + 2;
    }
  for (let x = 0; x < 490; x += 40) {
    r(x, 0, 6, 59, K);
    r(x + 4, 0, 2, 57, "#536483");
  }
  r(0, 15, 480, 3, "#222443");
  r(0, 57, 490, 9, K);
  r(0, 57, 490, 3, "#778aaa");
  for (let x of [98, 340]) {
    box(x, 1, 123, 10, "#56658b");
    r(x + 5, 6, 113, 4, W);
  }
  for (let x of [10, 445]) {
    box(x, 18, 33, 54, "#415378", K, 2);
    for (let y = 22; y < 65; y += 11) {
      box(x + 3, y, 27, 10, "#16213b");
      r(x + 6, y + 2, 13, 2, "#526384");
      r(x + 23, y + 3, 4, 3, G);
    }
  }
  for (let x of [60, 239, 424, 488, 569]) plant(x, 71);
  for (let a of desks) desk(...a);
  for (let x of [0, 550]) {
    box(x, 114, 26, 52, "#455172", K, 2);
    box(x + 2, 110, 22, 13, "#8b9cb2");
    box(x + 5, 113, 16, 5, K);
    r(x + 6, 115, 13, 6, W);
    r(x + 5, 128, 16, 4, B);
    for (let j = 0; j < 3; j++) box(x + 4, 135 + j * 9, 18, 8, "#617396");
  }
  for (let x of [12, 564, 231, 341]) plant(x, 300);
  for (let x = 498; x < 557; x += 8) line(x, 75, x + 5, 70, "#efbb41", 3);
}
office();
function elevator(open) {
  box(496, 0, 64, 69, "#647894", K, 2);
  box(500, 5, 56, 62, "#13283d", K, 2);
  if (open) {
    r(504, 8, 48, 57, "#195454");
    r(506, 10, 44, 53, "#368d79");
    r(511, 12, 34, 50, "#76eeb4");
    r(525, 30, 6, 19, W);
    for (let i = 0; i < 10; i++) r(528 - i, 23 + i, 1 + i * 2, 1, W);
  } else
    for (let x of [503, 529]) {
      box(x, 9, 25, 57, "#627392");
      r(x + 2, 10, 6, 55, "#8597ad");
      r(x + 20, 10, 3, 55, "#485877");
      r(x + 3, 35, 18, 2, "#455273");
    }
  r(499, 3, 58, 3, G);
  r(499, 5, 3, 61, G);
  r(554, 5, 3, 61, G);
  r(500, 65, 56, 3, "#96ffcc");
}
