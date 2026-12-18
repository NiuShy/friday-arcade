const $ = (s) => document.querySelector(s),
  ink = "#192944",
  cream = "#fff0cf",
  red = "#f25350",
  gold = "#ffc650",
  teal = "#49c4a4";
let c,
  seed = 51;
function rand(n) {
  seed = (seed * 16807) % 2147483647;
  return Math.floor((seed / 2147483647) * n);
}
function r(x, y, w, h, f) {
  c.fillStyle = f;
  c.fillRect(Math.floor(x), Math.floor(y), w, h);
}
function box(x, y, w, h, f, b = ink, s = 1) {
  r(x, y, w, h, b);
  r(x + s, y + s, w - 2 * s, h - 2 * s, f);
}
function ball(x, y, d, f) {
  for (let i = -d; i <= d; i++) {
    let a = Math.round(Math.sqrt(d * d - i * i));
    r(x - a, y + i, 2 * a + 1, 1, f);
  }
}
function line(x, y, X, Y, f, k = 1) {
  let n = Math.max(1, Math.abs(X - x), Math.abs(Y - y));
  for (let i = 0; i <= n; i++)
    r(x + ((X - x) * i) / n, y + ((Y - y) * i) / n, k, k, f);
}
function grad(y, h, a, b) {
  let g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  return g;
}
const sprites = new Map();
function fish(x, y, s, flip, palette, t) {
  const key = palette * 3 + Math.round(Math.sin(t / 100));
  if (!sprites.has(key)) {
    const old = c,
      tile = document.createElement("canvas");
    tile.width = 32;
    tile.height = 22;
    c = tile.getContext("2d");
    paintFish(16, 11, 1, 1, palette, t);
    c = old;
    sprites.set(key, tile);
  }
  c.save();
  c.imageSmoothingEnabled = false;
  c.translate(Math.round(x), Math.round(y));
  c.scale(flip, 1);
  c.drawImage(
    sprites.get(key),
    -Math.round(16 * s),
    -Math.round(11 * s),
    Math.round(32 * s),
    Math.round(22 * s),
  );
  c.restore();
}
function paintFish(x, y, s, flip, palette, t) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(s * flip, s);
  let [body, light, fin] = [
    ["#ff853f", "#ffcd64", "#de5136"],
    ["#ff6888", "#ffd0bc", "#d8366b"],
    ["#56e9be", "#beffcf", "#199ea1"],
  ][palette];
  let tail = Math.round(Math.sin(t / 100));
  for (let i = 0; i < 7; i++) {
    let h = 6 - Math.floor(i * 0.65);
    r(-15 + i, tail - h, 1, 2 * h + 1, ink);
    if (i) r(-15 + i, tail - h + 1, 1, 2 * h - 1, fin);
  }
  box(-7, -9, 10, 6, fin);
  box(-4, 4, 8, 5, fin);
  for (let i = -6; i <= 6; i++) {
    let w = 11 - Math.max(0, Math.abs(i) - 2) ** 2 * 0.4;
    w = Math.floor(w);
    r(-w, i, 2 * w + 1, 1, ink);
    if (Math.abs(i) < 6) {
      r(-w + 1, i, 2 * w - 1, 1, i > 3 ? light : body);
      r(-6, i, 3, 1, cream);
      r(1, i, 2, 1, cream);
    }
  }
  r(-1, -5, 6, 1, light);
  box(5, -3, 5, 6, cream);
  r(7, -2, 2, 4, ink);
  r(6, 3, 3, 1, ink);
  r(-2, 1, 4, 3, fin);
  c.restore();
}
c = $("#logo").getContext("2d");
fish(16, 11, 1, 1, 0, 0);
ball(31, 4, 2, "#80e4ee");
r(28, 8, 2, 2, cream);
function heart(el, active) {
  el.width = 18;
  el.height = 16;
  c = el.getContext("2d");
  let a = active ? "#ff586a" : "#51607b";
  for (let x of [5, 12]) {
    ball(x, 5, 4, a);
    if (active) r(x - 2, 3, 3, 2, cream);
  }
  for (let i = 0; i < 9; i++)
    r(1 + i, 6 + i, 16 - i * 2, 1, i > 4 && active ? "#bc324f" : a);
}
const bg = document.createElement("canvas");
bg.width = 480;
bg.height = 270;
c = bg.getContext("2d");
function plant(x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  for (let j of [-1, 1, 0, -0.6, 0.6]) {
    let h = j === 0 ? 32 : Math.abs(j) === 1 ? 18 : 25;
    for (let i = 0; i < h; i++) {
      let a = j * i * 0.92,
        b = -10 - i,
        w = 1 + Math.round(Math.sin((i / h) * Math.PI) * 5);
      r(a - w, b, w * 2, 1, ink);
      r(a - w + 1, b, w * 2 - 2, 1, j > 0 ? "#329b73" : "#198479");
      r(a - w + 1, b, w, 1, j > 0 ? "#81d974" : "#48c58c");
      r(a, b, 1, 1, "#227660");
    }
  }
  box(-11, -13, 22, 14, "#ce6347");
  box(-13, -16, 26, 6, "#ffb16d");
  r(-9, -9, 7, 8, "#f68b55");
  r(-11, -15, 16, 2, cream);
  c.restore();
}
function screen(x, y) {
  box(x - 7, y - 6, 15, 6, "#50617a");
  box(x - 2, y - 13, 6, 10, "#8291a0");
  box(x - 25, y - 37, 50, 29, "#304968", ink, 2);
  r(x - 22, y - 34, 44, 4, "#6692ac");
  for (let i = 0; i < 6; i++)
    r(
      x - 20 + (i % 2) * 3,
      y - 28 + i * 3,
      rand(21) + 9,
      1,
      [gold, teal, "#b1f2ea"][i % 3],
    );
}
function office() {
  r(0, 0, 480, 270, "#e7be89");
  for (let x = 0; x < 480; x += 12) r(x, 0, 1, 110, "#d9af83");
  box(65, -3, 352, 89, "#294462", ink, 3);
  r(70, 0, 342, 80, grad(0, 76, "#55bbdc", "#ffecae"));
  ball(344, 23, 16, "#fff1ae");
  for (let x of [91, 165, 271, 320, 390]) {
    let y = rand(26) + 7;
    for (let i = 0; i < 3; i++) ball(x + i * 6, y + 2, rand(4) + 4, "#fff4da");
    r(x - 11, y + 3, 32, 3, "#fff4da");
  }
  for (let j = 0; j < 3; j++)
    for (let x = 70; x < 411;) {
      let w = Math.min(412 - x, rand(24) + 10),
        y = 30 + rand(24) + 12 * j,
        f = ["#8eb9c5", "#6591af", "#416488"][j];
      r(x, y, w, 81 - y, f);
      if (w > 8) {
        r(x + 2, y - 3, w - 6, 4, f);
        if (!rand(3)) r(x + 5, y - 10, 1, 10, f);
      }
      for (let i = x + 2; i < x + w - 2; i += 5)
        for (let a = y + 4; a < 78; a += 6)
          r(i, a, 3, 3, rand(3) ? "#b0dddf77" : "#ffe3a0");
      x += w + 1;
    }
  for (let x = 68; x < 415; x += 57) {
    r(x, 0, 5, 82, "#2c425f");
    r(x + 5, 0, 2, 82, "#9cb5c5");
  }
  r(67, 18, 348, 3, "#41526b");
  box(61, 80, 359, 8, "#ac795d");
  r(63, 81, 355, 2, "#ffe2ac");
  for (let x of [95, 332]) {
    box(x, 0, 61, 7, "#78849a");
    r(x + 3, 4, 55, 3, cream);
  }
  // Notice board and filing shelves
  box(4, 10, 55, 61, "#bc825f", ink, 2);
  box(8, 14, 47, 53, "#e0ad73", "#966458");
  for (let j = 0; j < 5; j++) {
    let x = 12 + (j % 2) * 20,
      y = 18 + Math.floor(j / 2) * 15;
    r(x, y, 16, 13, [cream, gold, "#77d8ca", "#ff966a", cream][j]);
    r(x + 6, y, 3, 2, red);
    r(x + 2, y + 6, 11, 1, "#ae7867");
    r(x + 2, y + 9, 7, 1, "#ae7867");
  }
  box(424, 6, 57, 97, "#83584e", ink, 2);
  for (let y of [37, 68, 98]) {
    for (let x = 429; x < 477; x += 6) {
      let h = rand(11) + 14;
      r(x, y - h, 5, h, [gold, red, teal, "#74a0ce", cream][rand(5)]);
      r(x + 1, y - h + 3, 3, 2, cream);
    }
    box(424, y, 56, 5, "#e7a36b");
  }
  ball(191, 26, 19, ink);
  ball(191, 26, 17, "#e07541");
  ball(191, 26, 14, cream);
  for (let j = 0; j < 12; j++)
    r(
      190 + Math.sin((j * Math.PI) / 6) * 11,
      25 + Math.cos((j * Math.PI) / 6) * 11,
      2,
      2,
      ink,
    );
  line(190, 25, 195, 32, ink, 2);
  line(190, 25, 189, 15, ink, 2);
  r(0, 112, 480, 65, "#6ca09e");
  for (let i = 0; i < 6; i++) r(0, 116 + i * 12, 480, 1, "#518384");
  for (let x of [0, 168, 347]) {
    let w = x === 168 ? 144 : 133;
    box(x, 97, w, 50, "#996247", ink, 2);
    box(x, 94, w, 19, "#ffcc83", ink, 2);
    r(x + 2, 111, w - 4, 3, "#d58757");
    box(x + 8, 116, w - 16, 30, "#427076");
    screen(x + 45, 107);
    screen(x + w - 33, 107);
  }
  plant(15, 104, 0.94);
  plant(148, 146, 1.48);
  plant(328, 148, 1.26);
  plant(467, 104, 0.85);
  for (let x of [0, 385]) {
    box(x, 122, 95, 45, "#3b777a", ink, 2);
    r(x + 2, 124, 91, 4, "#9ce0c9");
    box(x + 29, 134, 26, 19, cream);
    r(x + 38, 132, 8, 4, gold);
    r(x + 32, 141, 19, 2, "#7d93a0");
    r(x + 32, 146, 12, 2, "#7d93a0");
  }
  box(-2, 160, 484, 114, "#e78c54", ink, 3);
  for (let y = 164; y < 270; y += 13) {
    r(0, y, 480, 12, "#f2a863");
    r(0, y, 480, 2, "#ffc278");
    for (let i = 0; i < 28; i++)
      r(rand(480), y + rand(10) + 1, rand(25), 1, "#d9834c88");
  }
  box(93, 217, 290, 75, "#315169", ink, 2);
  box(96, 220, 284, 72, "#385874", "#78a4a8");
  box(181, 234, 118, 13, "#445475", ink, 2);
  box(215, 222, 50, 21, "#6c8198", ink, 2);
  box(156, 250, 153, 35, "#8499ab", ink, 2);
  r(159, 252, 147, 16, "#cde0dc");
  for (let i = 0; i < 14; i++)
    for (let j = 0; j < 2; j++)
      box(161 + i * 10, 254 + j * 9, 9, 8, !i && j ? gold : cream, "#50637b");
  box(330, 239, 22, 27, "#c5dfe6", ink, 2);
  r(340, 240, 2, 11, ink);
  r(330, 251, 21, 1, ink);
  plant(44, 215, 1.5);
  box(60, 231, 51, 42, "#bb6550", ink, 2);
  box(64, 228, 49, 40, cream);
  r(69, 230, 2, 38, "#ff9690");
  for (let i = 0; i < 6; i++) r(73, 234 + i * 6, 35, 1, "#b8ced7");
  line(81, 259, 110, 231, ink, 5);
  line(82, 259, 111, 231, gold, 3);
  // Milk tea
  box(396, 191, 42, 60, "#eca662", ink, 2);
  r(399, 195, 36, 37, "#ffda9a");
  r(401, 195, 5, 41, cream);
  for (let i = 0; i < 15; i++)
    ball(401 + rand(33), 232 + rand(14), 2, "#502f3c");
  line(412, 195, 427, 159, ink, 6);
  line(413, 194, 428, 160, "#ef6867", 4);
  box(392, 189, 50, 9, "#77dccc", ink, 2);
  box(407, 207, 21, 16, cream);
  fish(418, 215, 0.6, 1, 0, 0);
  box(130, 125, 220, 109, "#405071", ink, 3);
  r(134, 128, 212, 3, "#8595aa");
  r(135, 225, 210, 6, "#233650");
  r(331, 227, 6, 2, teal);
  box(137, 132, 206, 93, "#203755", ink, 2);
}
office();
function boss(phase, age) {
  c.save();
  c.translate(240, Math.round(Math.sin(age * 3)));
  let looking = phase === "watch",
    turn = phase === "turn" || phase === "fake";
  let x = turn ? 6 : 0;
  box(-37, 76, 74, 56, "#2e4158", ink, 3);
  box(-32, 72, 64, 53, "#4a5974", ink, 2);
  box(-29, 86, 58, 44, "#435683", ink, 3);
  box(-13, 79, 26, 17, "#f0a576", ink, 2);
  if (looking) {
    for (let i = 0; i < 28; i++) r(-14 + i / 2, 94 + i, 28 - i, 1, cream);
    box(-4, 95, 8, 23, red);
  } else {
    box(-34, 94, 68, 38, "#263751", ink, 3);
    r(-30, 98, 60, 3, "#647592");
    for (let i = 0; i < 6; i++) r(-26, 104 + i * 3, 52, 1, "#384e67");
  }
  c.translate(x, turn ? -4 : 0);
  for (let s of [-1, 1]) {
    ball(25 * s, 70, 7, ink);
    ball(25 * s, 70, 4, "#e79769");
  }
  box(-26, 48, 52, 38, "#37344a", ink, 3);
  box(-21, 41, 42, 50, "#37344a", ink, 3);
  r(-23, 51, 46, 32, "#37344a");
  r(-16, 39, 32, 6, ink);
  r(-14, 42, 28, 5, "#37344a");
  r(-16, 46, 25, 3, "#574d63");
  r(-20, 49, 11, 3, "#574d63");
  if (looking || turn) {
    let left = looking ? -20 : 8;
    r(left, 56, 21 - left, 28, "#ffbd83");
    r(left + 3, 83, 16 - left, 5, "#f7a277");
    for (let a of looking ? [-19, 2] : [10]) {
      let w = looking ? 18 : 13;
      box(a, 65, w, 13, cream, ink, 2);
      r(a + 5, 68, 5, 7, ink);
      line(a, 59 + (a < 0 ? 0 : 4), a + w - 3, 59 + (a < 0 ? 4 : 0), ink, 3);
    }
    if (looking) {
      r(-2, 68, 5, 3, ink);
      box(-7, 81, 14, 5, ink);
      r(-5, 82, 10, 1, cream);
    } else {
      r(-10, 73, 19, 3, ink);
      r(13, 81, 7, 2, ink);
    }
  } else {
    for (let i of [-1, 1]) {
      r(i * 19 - 3, 68, 6, 10, "#787282");
      r(i * 16 - 3, 76, 6, 5, "#787282");
    }
    r(-17, 81, 34, 4, "#28283e");
  }
  c.restore();
}
function drawScene(t, phase, playing) {
  c = $("#scene").getContext("2d");
  c.drawImage(bg, 0, 0);
  boss(phase, t / 1000);
  c.save();
  c.beginPath();
  c.rect(139, 134, 202, 89);
  c.clip();
  if (playing) {
    r(139, 134, 202, 89, grad(134, 89, "#29d4dc", "#1760b2"));
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 85; i++)
        r(155 + j * 58 - i * 0.46, 135 + i, 20, 1, "#b6ffea20");
    for (let i = 0; i < 28; i++) {
      let x = 141 + i * 7.6,
        y = 217 + Math.sin(i * 0.5) * 3;
      ball(x, y + 5, 6, "#ffcb79");
      if (i % 4 === 0) {
        let k = i % 3 ? teal : "#ff8581";
        for (let j = 0; j < 3; j++)
          line(x, y, x + j * 6 - 7, y - 10 - j * 3, k, 4);
      }
    }
    for (let i = 0; i < 22; i++) {
      let x = 144 + ((i * 37) % 199),
        y = 218 - ((i * 39 + t / 63) % 80);
      ball(x, y, (i % 2) + 1, "#b4fffe99");
      r(x, y, 1, 1, cream);
    }
    for (let i = 0; i < 6; i++) {
      let a = t / (1250 + i * 200) + i * 8,
        x = 240 + Math.sin(a) * (i ? 84 : 57);
      fish(
        x,
        181 + (i ? (i % 2 ? 1 : -1) * (11 + i * 3) : 0) + Math.sin(a * 4) * 4,
        i ? 0.76 : 1.52,
        Math.sign(Math.cos(a)),
        i % 3,
        t,
      );
    }
  } else {
    r(139, 134, 202, 89, "#eff7ef");
    r(139, 134, 202, 13, "#14755b");
    for (let i = 0; i < 9; i++) r(139 + 23 * i, 148, 1, 80, "#b2cddb");
    for (let i = 0; i < 10; i++) {
      r(139, 148 + i * 8, 202, 1, "#b2cddb");
      for (let j = 0; j < 4; j++)
        r(144 + 23 * j, 151 + i * 8, 8 + ((i + j) % 6), 2, "#708697");
    }
    box(237, 153, 99, 62, cream, "#76a9be");
    for (let i = 0; i < 9; i++) {
      let h = 10 + Math.round((i * 19 + t / 1000) % 18) + i * 2;
      r(242 + i * 10, 210 - h, 6, h, i % 2 ? "#52ac93" : "#4387be");
    }
    box(
      162,
      156 + (Math.floor(t / 600) % 6) * 8,
      24,
      9,
      "#97eace",
      "#128568",
      2,
    );
  }
  c.restore();
  if (phase === "watch" || phase === "turn") {
    c.strokeStyle = phase === "watch" ? red : gold;
    c.lineWidth = 6;
    c.strokeRect(0, 0, 480, 270);
  }
}
