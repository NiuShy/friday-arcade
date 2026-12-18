const $ = (s) => document.querySelector(s),
  ink = "#19132f",
  white = "#fff3db",
  gold = "#ffce58",
  pink = "#ff6789",
  blue = "#65caff",
  mint = "#60efbc",
  colors = [gold, blue, "#d99aff", mint];
let c, seed;
function rand(n) {
  seed = (seed * 16807) % 2147483647;
  return Math.floor((seed / 2147483647) * n);
}
function r(x, y, w, h, f) {
  c.fillStyle = f;
  c.fillRect(Math.floor(x), Math.floor(y), w, h);
}
function box(x, y, w, h, f, b = ink) {
  r(x, y, w, h, b);
  r(x + 1, y + 1, w - 2, h - 2, f);
}
function disc(x, y, d, f) {
  for (let i = -d; i <= d; i++) {
    let a = Math.round(Math.sqrt(d * d - i * i));
    r(x - a, y + i, 2 * a + 1, 1, f);
  }
}
function sprite(x, y, s) {
  let p = {
    x: ink,
    w: white,
    g: gold,
    o: "#fc803e",
    p: pink,
    b: blue,
    v: "#8a81be",
    m: mint,
    d: "#47436c",
  };
  s.split("/").forEach((row, i) =>
    [...row].forEach((a, j) => {
      if (p[a]) r(x + j, y + i, 1, 1, p[a]);
    }),
  );
}
function icon(el, name) {
  el.width = el.height = 18;
  c = el.getContext("2d");
  let art = {
    rocket:
      "............xxxxxx/.........xxxwwwwwx/........xwwwwwvvvx/.......xwwwxxxwwwx/....xxxwwwxbbbxwvx/...xppxwwwxbmbxwvx/..xppxwwwwxbbbxvvx/.xppxwwwwwwxxxvvx/.xxxxvwwwwwwvvvx/...xppvwwwvvvxpx/....xppvvvvvxppx/..oo.xppvvvxppx/.oggoxxppxxxxx/ogwggo.xx.xpx/.gggo.....xx/oggo/oo",
    star: ".......gg/......gwwg/......gwwg/.....gwwwgg/.....gwgggg/gggggwwggggggggg/gwwwgggggggggggo/.gggggggggggggo/..gggggggggggo/...gggggggggo/...gggggggggo/...gggggggggo/..gggggooggggo/..ggggo..ogggo/..goo......ooo",
    flag: ".wwww/..vvgggg....ggg/..vvggggggggggg/..vvggggggggggg/..vvooooggggooo/..vvggggooooggg/..vvggggggggggg/..vvggggggggggg/..vv....gggg/..vv/..vv/..vv/..vv/..vv/.wwww",
    list: "...wwwwwwwww/...wgggggggw/.vvwgggggggwvv/.vwwwwwwwwwwwv/.vwddwwddddwwv/.vwddwwddddwwv/.vwwwwwwwwwwwv/.vwddwwddddwwv/.vwddwwddddwwv/.vwwwwwwwwwwwv/.vwddwwddddwwv/.vwddwwddddwwv/.vwwwwwwwwwwwv/.vvvvvvvvvvvvv",
    user: "....bbbbbbbb/..bbbbbbbbbbbb/.bbbbbwwwwbbbbb/.bbbbwwwwwwbbbb/bbbbbwwwwwwbbbbb/bbbbbwwwwwwbbbbb/bbbbbbwwwwbbbbbb/bbbbbbbbbbbbbbbb/bbbbbbwwwwbbbbbb/bbbbwwwwwwwwbbbb/.bbwwwwwwwwwwbb/.bbwwwwwwwwwwbb/..bwwwwwwwwwwb/....bbbbbbbb",
    cart: "ggg/..gg/..gggggggggggggg/...gwwgggggggggg/...gwwggggggggg/...gggggggggggg/....gggggggggg/....gggggggggg/....oo/....oooooooooo/.....gg....gg/....gwwg..gwwg/.....gg....gg",
    bell: "......gg/.....oggo/....gggggg/...ggwwgggg/..ggwggggggg/..ggwggggggg/..gggggggggg/..gggggggggg/.gggggggggggg/.gggggggggggg/gggggggggggggg/oooooooooooooo/.....gggg/......oo",
    sound:
      "......ww/.....www....w/....wwww.....w/...wwwww..w...w/wwwwwwww...w..w/wwwwwwww...w..w/wwwwwwww...w..w/wwwwwwww...w..w/...wwwww..w...w/....wwww.....w/.....www....w/......ww",
    mute: "......ww/.....www/....wwww/...wwwww..p...p/wwwwwwww...p.p/wwwwwwww....p/wwwwwwww...p.p/wwwwwwww..p...p/...wwwww/....wwww/.....www/......ww",
  };
  if (name === "time") {
    disc(8, 9, 8, pink);
    disc(8, 9, 6, white);
    r(8, 4, 2, 6, ink);
    r(9, 9, 4, 2, ink);
    r(6, 0, 5, 2, pink);
  } else
    sprite(
      1,
      name === "rocket" ? 0 : name === "sound" || name === "mute" ? 3 : 2,
      art[name],
    );
}
document
  .querySelectorAll("[data-icon]")
  .forEach((e) => icon(e, e.dataset.icon));
function backdrop() {
  let el = $("#sky");
  let w = (el.width = Math.ceil(innerWidth / 3)),
    h = (el.height = Math.ceil(innerHeight / 3));
  c = el.getContext("2d");
  seed = 44;
  let g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#10112a");
  g.addColorStop(1, "#302457");
  r(0, 0, w, h, g);
  for (let i = 0; i < (w * h) / 380; i++) {
    let x = rand(w),
      y = rand(h);
    r(x, y, 1, 1, "#827bb2");
    if (!rand(10)) {
      r(x - 1, y, 3, 1, "#6e63a2");
      r(x, y - 1, 1, 3, "#978ecd");
    }
  }
  for (let x = 0; x < w;) {
    let a = 9 + rand(24),
      y = h - 5 - rand(32);
    r(x, y, a, h, "#141431");
    r(x + 3, y - 3, 5, 4, "#141431");
    for (let i = x + 2; i < x + a - 2; i += 4)
      for (let j = y + 3; j < h; j += 5) if (rand(2)) r(i, j, 2, 2, "#342e60");
    x += a + 1;
  }
}
backdrop();
onresize = backdrop;
function plant(x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  for (let i of [-1, 1, 0]) {
    for (let j = 0; j < 14; j++) {
      let a = i * Math.floor(j * 0.65),
        b = -9 - j - (i ? 0 : 6);
      r(a - 2, b, 5, 2, "#245165");
      r(a - 1, b, 3, 1, i === 1 ? "#51b593" : "#73d99e");
      if (j > 4 && j < 11) r(a - 4, b, 4, 1, "#398c7e");
    }
  }
  box(-7, -10, 14, 11, "#d66d60");
  r(-5, -8, 5, 8, "#ffa56c");
  box(-8, -11, 16, 4, "#ffc17a");
  c.restore();
}
const bg = document.createElement("canvas");
bg.width = 432;
bg.height = 272;
c = bg.getContext("2d");
seed = 123;
function room() {
  r(0, 0, 432, 272, "#62507e");
  for (let y = 111; y < 272; y += 13) {
    r(0, y, 432, 12, ["#866486", "#916c89", "#856487"][rand(3)]);
    for (let x = -rand(52); x < 432; x += 54) {
      r(x, y, 1, 13, "#634d73");
      r(x + 1, y, 52, 1, "#ac7e93");
      for (let j = 0; j < 6; j++)
        r(x + rand(44), y + 2 + rand(9), rand(9) + 2, 1, "#79597666");
    }
  }
  for (let x = 0; x < 432; x += 18) {
    r(x, 0, 1, 107, "#534470");
    r(x + 1, 0, 1, 107, "#79608a");
  }
  r(0, 101, 432, 10, ink);
  r(0, 102, 432, 5, "#443258");
  box(67, 0, 298, 89, "#392b52");
  let g = c.createLinearGradient(0, 0, 0, 75);
  ["#7358bc", "#be69bd", "#ff8d96", "#ffbd73", "#ffe59a"].forEach((a, i) =>
    g.addColorStop(i / 4, a),
  );
  r(72, 4, 288, 76, g);
  disc(239, 44, 17, "#fff4ad");
  for (let j = 0; j < 25; j++) {
    let x = 73 + rand(249),
      y = 9 + rand(41);
    r(x, y, rand(22) + 10, 2, "#ffb2b784");
    r(x + 6, y - 2, rand(12) + 3, 2, "#ffc0c085");
  }
  for (let k = 0; k < 3; k++)
    for (let x = 72; x < 360;) {
      let w = 8 + rand(16),
        y = 47 + 10 * k - rand(20),
        f = ["#b66691", "#714d89", "#383460"][k];
      r(x, y, Math.min(360 - x, w), 80 - y, f);
      r(x + 2, y - 3, Math.min(360 - x, 5), 4, f);
      if (rand(3) == 1) r(x + 4, y - 11, 1, 11, f);
      for (let a = x + 2; a < Math.min(358, x + w - 2); a += 4)
        for (let b = y + 3; b < 78; b += 5)
          if (rand(2)) r(a, b, 2, 3, rand(2) ? "#ffba72" : "#dc8499");
      x += w + 1;
    }
  for (let x = 70; x < 364; x += 48) {
    r(x, 3, 5, 78, "#30284a");
    r(x + 4, 3, 1, 78, "#f29199");
  }
  r(70, 23, 292, 3, "#403059");
  r(64, 81, 304, 6, ink);
  r(64, 81, 304, 3, "#ffb38c");
  for (let x of [105, 290]) {
    r(x + 16, 0, 2, 10, ink);
    box(x, 9, 35, 7, "#786486");
    r(x + 2, 14, 31, 2, "#fff4b8");
  }
  box(0, 0, 432, 6, "#443557");
  box(7, 30, 54, 44, "#bd876f");
  box(9, 32, 50, 40, "#f3d7bc");
  for (let a = 0; a < 3; a++) {
    r(14 + a * 15, 38, 10, 2, "#776787");
    for (let b = 0; b < 3 - a; b++) {
      r(14 + a * 15, 43 + b * 9, 10, 7, colors[a]);
      r(16 + a * 15, 45 + b * 9, 6, 1, "#64556c");
    }
  }
  disc(34, 16, 11, ink);
  disc(34, 16, 9, white);
  r(33, 10, 2, 7, ink);
  r(34, 16, 5, 2, ink);
  box(373, 25, 54, 83, "#473151");
  for (let y of [47, 73, 100]) {
    for (let x = 377; x < 422; x += 5) {
      let h = 9 + rand(10);
      r(x, y - h, 4, h, [pink, blue, "#bd89dc", "#ed9666", mint][rand(5)]);
      r(x, y - h + 3, 4, 1, white);
    }
    box(373, y, 54, 5, "#b56b61");
  }
  plant(401, 24, 0.85);
  plant(16, 121, 1.55);
  plant(416, 122, 1.3);
  for (let x of [150, 282])
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 7; j++)
        r(x - 8 + i * 7 + Math.min(j, 6 - j), 151 + j * 2, 4, 2, "#ffdda7");
  for (let x of [84, 216, 348]) {
    r(x - 51, 174, 104, 8, "#523f68");
    box(x - 46, 158, 92, 21, "#72415a");
    r(x - 44, 165, 88, 4, "#522f4b");
    r(x - 29, 167, 58, 12, ink);
    box(x - 49, 143, 98, 21, "#c06e5d");
    r(x - 48, 144, 96, 14, "#ee9a69");
    r(x - 48, 158, 96, 2, "#ffd496");
    r(x - 48, 145, 96, 2, "#ffbc7d");
  }
  r(7, 256, 122, 6, "#503e64");
  box(10, 211, 83, 46, "#49366c");
  box(12, 208, 79, 30, "#8467aa");
  for (let x of [16, 52]) {
    box(x, 211, 35, 20, "#ad87cf");
    box(x, 230, 35, 16, "#9672c2");
    r(x + 2, 231, 31, 2, "#d396d2");
  }
  for (let x of [8, 85]) box(x, 224, 10, 29, "#795399");
  plant(112, 246, 1.3);
  box(138, 213, 146, 39, "#624870", "#513357");
  box(141, 216, 140, 33, "#624870", "#ae7894");
  for (let x of [147, 272]) for (let y of [221, 241]) r(x, y, 4, 4, "#ba839f");
  for (let x of [296, 305, 314])
    for (let j = 0; j < 7; j++)
      r(x + Math.min(j, 6 - j), 225 + j * 2, 4, 2, mint);
  r(327, 254, 91, 6, "#503e64");
  for (let x of [332, 366]) {
    box(x, 214, 32, 42, "#3e3c64");
    r(x + 2, 215, 28, 3, "#8984b6");
    for (let y = 220; y < 252; y += 8) {
      box(x + 3, y, 26, 7, "#292641");
      r(x + 6, y + 2, 11, 2, "#706789");
      r(x + 21, y + 2, 4, 2, mint);
    }
  }
  plant(414, 257, 1.15);
}
room();
function worker(x, k, t, busy) {
  let hair = ["#823e42", "#27223e", "#4b2a58"][k],
    light = ["#d56c48", "#534672", "#90519c"][k],
    skin = "#ffc194",
    a = colors[k];
  c.save();
  c.translate(x, 0);
  box(-16, 122, 32, 29, "#534061");
  box(-13, 138, 26, 14, a);
  r(-9, 146, 18, 6, a);
  c.save();
  c.translate(0, Math.round(Math.sin(t / (busy ? 85 : 420) + k)));
  if (k === 0) {
    disc(-11, 118, 8, ink);
    disc(-11, 118, 6, hair);
  }
  if (k === 2) {
    disc(10, 119, 8, ink);
    disc(10, 119, 6, hair);
    r(6, 119, 8, 3, pink);
  }
  box(-15, 119, 30, 20, hair);
  box(-12, 115, 24, 26, hair);
  r(-11, 117, 22, 17, hair);
  r(-8, 114, 15, 3, hair);
  r(-10, 124, 21, 14, skin);
  r(-8, 138, 16, 2, ink);
  r(-7, 137, 14, 2, skin);
  r(-11, 121, 22, 5, hair);
  r(-11, 124, 5, 6, hair);
  r(-6, 124, 4, 4, hair);
  r(8, 123, 4, 6, hair);
  r(-8, 118, 10, 2, light);
  r(-10, 120, 5, 2, light);
  r(5, 119, 3, 2, light);
  for (let i of [-1, 1]) {
    r(i * 6 - 1, 129, 3, t % 3500 < 140 ? 1 : 4, ink);
    r(i * 8 - 1, 134, 3, 1, "#f17d72");
  }
  r(-1, 135, 3, 1, "#8c4142");
  if (k === 1) {
    for (let u of [-10, 2]) {
      box(u, 128, 9, 7, skin);
      r(u + 3, 129, 2, 4, ink);
    }
    r(-2, 130, 5, 1, ink);
    r(-5, 113, 3, 5, hair);
    r(-7, 112, 3, 2, hair);
  }
  if (k === 2) {
    r(-16, 123, 3, 10, a);
    r(13, 123, 3, 10, a);
    r(-12, 116, 24, 2, a);
    r(-14, 118, 3, 6, a);
    r(11, 118, 3, 6, a);
  }
  c.restore();
  for (let i of [-1, 1])
    box(
      i * 11 - 3,
      147 + (busy ? Math.round(Math.sin(t / 60) * i) : 0),
      7,
      5,
      skin,
    );
  box(-11, 151, 23, 5, "#d4c3c4");
  for (let i = -9; i < 11; i += 3) r(i, 153, 2, 1, "#514562");
  box(16, 131, 27, 19, "#43375c");
  r(18, 133, 23, 14, "#181934");
  r(27, 150, 5, 4, ink);
  r(23, 153, 14, 2, ink);
  for (let i = 0; i < 4; i++)
    r(
      20 + (i % 2) * 3,
      135 + i * 3,
      5 + ((i * 7 + Math.floor(t / (busy ? 110 : 1900))) % 10),
      1,
      i % 2 ? a : white,
    );
  if (!k) plant(-35, 154, 0.7);
  else {
    box(-37, 143, 9, 10, a);
    box(-40, 145, 5, 6, a);
    r(-35, 144, 6, 2, "#773d43");
    r(-34, 138, 1, 3, white);
  }
  box(-18, 168, 36, 6, "#433253");
  r(-16, 170, 32, 2, a);
  c.restore();
}
function draw(t) {
  c = $("#office").getContext("2d");
  c.drawImage(bg, 0, 0);
  [84, 216, 348].forEach((x, i) => worker(x, i, t, active(i)));
  for (let i = 0; i < 8; i++)
    if (Math.sin(t / 300 + i * 7) > 0)
      r(353 + (i % 2) * 34, 222 + Math.floor(i / 2) * 8, 4, 2, gold);
  c.save();
  c.translate(191, 224);
  c.scale(2, 2);
  sprite(
    0,
    0,
    "...vv.....v..vv/..vv.....v....vv/.vv......v.....vv/vv......v.......vv/.vv....v.......vv/..vv...v......vv/...vv.v......vv",
  );
  c.restore();
  requestAnimationFrame(draw);
}
