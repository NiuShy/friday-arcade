const $ = (s) => document.querySelector(s),
  K = "#161729",
  W = "#fff3cd",
  R = "#ff5448",
  Y = "#ffc557",
  B = "#6ecae0",
  G = "#64e6ae";
let ctx,
  seed = 236;
function rand(n) {
  seed = (seed * 16807) % 2147483647;
  return Math.floor((seed / 2147483647) * n);
}
function rect(x, y, w, h, f) {
  ctx.fillStyle = f;
  ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
}
function box(x, y, w, h, f, b = K, s = 1) {
  rect(x, y, w, h, b);
  rect(x + s, y + s, w - s * 2, h - s * 2, f);
}
function disc(x, y, d, f) {
  for (let a = -d; a <= d; a++) {
    let z = Math.round(Math.sqrt(d * d - a * a));
    rect(x - z, y + a, 2 * z + 1, 1, f);
  }
}
function line(x, y, X, Y, f, w = 1) {
  let n = Math.max(1, Math.abs(X - x), Math.abs(Y - y));
  for (let i = 0; i <= n; i++)
    rect(x + ((X - x) * i) / n, y + ((Y - y) * i) / n, w, w, f);
}
function icon(el, kind) {
  ctx = el.getContext("2d");
  el.width = el.height = 32;
  if (kind === "lens") {
    line(16, 16, 25, 25, K, 6);
    line(18, 18, 26, 26, "#ab532e", 3);
    disc(12, 12, 11, K);
    disc(12, 12, 9, Y);
    disc(12, 12, 7, K);
    disc(12, 12, 6, "#aee1df");
    line(8, 11, 11, 8, "#fff", 2);
    rect(15, 12, 2, 4, "#67a6b4");
  } else if (kind === 0) {
    box(2, 4, 28, 24, "#32445a", K, 2);
    rect(4, 6, 24, 4, "#6b8494");
    for (let i = 0; i < 3; i++) rect(6 + i * 4, 7, 2, 2, [R, Y, G][i]);
    line(7, 13, 11, 17, G, 2);
    line(11, 17, 7, 21, G, 2);
    rect(15, 21, 8, 2, W);
  } else if (kind === 1) {
    box(3, 3, 24, 18, "#83cfe1", K, 2);
    rect(7, 20, 6, 5, K);
    rect(9, 19, 3, 4, "#83cfe1");
    box(12, 13, 19, 13, Y, K, 2);
    rect(23, 24, 5, 5, K);
    rect(25, 23, 2, 4, Y);
    for (let x = 7; x < 22; x += 5) rect(x, 8, 3, 2, K);
    rect(16, 18, 10, 2, K);
  } else if (kind === 2) {
    box(5, 3, 22, 27, "#d28c53", K, 2);
    box(8, 7, 16, 20, W);
    box(11, 1, 10, 7, "#9aabb5", K, 2);
    for (let y = 11; y < 25; y += 5) {
      rect(10, y, 2, 2, R);
      rect(14, y, 7, 2, K);
    }
  } else {
    for (let y of [3, 12, 21]) {
      box(3, y, 26, 9, "#718498", K, 2);
      rect(6, y + 2, 20, 1, "#b5cad0");
      rect(7, y + 4, 9, 2, K);
      rect(21, y + 4, 4, 2, y === 21 ? R : G);
    }
  }
}
icon($("h1 canvas"), "lens");
const room = $("#room"),
  base = document.createElement("canvas");
base.width = 384;
base.height = 212;
ctx = base.getContext("2d");
function background() {
  rect(0, 0, 384, 212, "#25324b");
  let grad = ctx.createLinearGradient(0, 0, 0, 106);
  grad.addColorStop(0, "#0e1634");
  grad.addColorStop(0.6, "#274877");
  grad.addColorStop(1, "#d66881");
  rect(0, 0, 384, 106, grad);
  for (let i = 0; i < 95; i++) rect(rand(384), rand(60), 1, 1, "#72b0e6");
  for (let k = 0; k < 3; k++)
    for (let x = 0; x < 384;) {
      let w = 10 + rand(21),
        y = 31 + 17 * k + rand(27),
        f = ["#344d7b", "#233756", "#16263c"][k];
      rect(x, y, w, 110 - y, f);
      rect(x + 3, y - 4, w - 7, 4, f);
      if (rand(2)) {
        rect(x + 5, y - 14, 1, 12, f);
        rect(x + 5, y - 14, 2, 2, R);
      }
      for (let i = x + 2; i < x + w - 3; i += 5)
        for (let j = y + 3; j < 107; j += 5)
          if (rand(3))
            rect(
              i,
              j,
              3,
              2,
              ["#639ac6", "#39648a", "#ffbb75", "#d37987", "#75b8cb"][rand(5)],
            );
      x += w + 2;
    }
  for (let x = 0; x < 385; x += 48) {
    rect(x, 0, 6, 114, K);
    rect(x + 5, 0, 1, 114, "#465472");
  }
  rect(0, 28, 384, 4, K);
  rect(0, 99, 384, 8, K);
  rect(0, 100, 384, 2, "#647183");
  for (let y = 110; y < 212; y += 9) {
    rect(0, y, 384, 1, K);
    for (let x = rand(30); x < 384; x += 34) rect(x, y, 1, 9, K);
  }
  box(137, -4, 110, 105, "#445168", K, 3);
  for (let y = 3; y < 99; y += 6) rect(140, y, 104, 2, "#313b51");
  box(145, 12, 94, 54, "#8293a1", K, 2);
  box(148, 15, 88, 48, "#331f32", K, 2);
  for (let y = 18; y < 60; y += 3) rect(150, y, 84, 1, "#492231");
  for (let i = 0; i < 20; i++)
    rect(168 - i * 0.6, 24 + i, 1 + 2 * Math.floor(i * 0.6), 1, R);
  rect(167, 30, 3, 7, K);
  rect(167, 39, 3, 3, K);
  [
    "111101111000000",
    "100101001000000",
    "100101001000000",
    "111101001000000",
    "100001001000000",
    "100001001000000",
    "100001111000000",
  ].forEach((s, y) =>
    [...s].forEach((a, x) => {
      if (a === "1") rect(193 + x * 3, 23 + y * 3, 3, 3, "#ff6957");
    }),
  );
  let pts = [0, 2, 1, 3, 2, 0, 4, 2, 3, 0, 2, 9, 9, 9, 9, 9, 9, 9];
  for (let i = 1; i < pts.length; i++)
    line(154 + (i - 1) * 4, 48 + pts[i - 1], 154 + i * 4, 48 + pts[i], R);
  for (let x of [83, 300]) {
    rect(x, 0, 2, 13, K);
    box(x - 9, 10, 20, 6, "#455673");
    box(x - 16, 15, 34, 7, "#252a3b");
    rect(x - 14, 20, 30, 3, "#ffce7d");
    rect(x - 10, 21, 22, 2, W);
    for (let a = 0; a < 65; a++)
      rect(
        x - 14 - a * 0.52,
        23 + a,
        29 + a,
        1,
        "rgba(255,210,120," + (0.21 - a * 0.003) + ")",
      );
  }
  for (let x of [9, 374]) {
    for (let i = 0; i < 10; i++) {
      let j = rand(32) - 16;
      line(x, 127, x + j, 90 + rand(26), "#224955", 6);
      line(x, 122, x + j, 90 + rand(26), "#428680", 3);
    }
    box(x - 9, 123, 20, 23, "#a3604a", K, 2);
  }
  for (let y = 104; y < 212; y++) {
    let x = Math.max(0, 94 - (y - 104) * 1.23);
    rect(x - 4, y, 392 - x * 2, 1, K);
    rect(
      x,
      y,
      384 - x * 2,
      1,
      y % 12 === 0 ? "#703d3a" : y % 12 === 1 ? "#d8915f" : "#b96c49",
    );
    for (let j = 0; j < 7; j++)
      rect(
        x + rand(365 - 2 * x),
        y,
        rand(17) + 2,
        1,
        rand(2) ? "#ae5c42" : "#c67b51",
      );
  }
}
function cup(x, y) {
  box(x + 7, y + 3, 7, 7, W);
  box(x, y, 11, 13, "#f1ce9d");
  rect(x + 1, y + 2, 9, 3, "#643341");
  rect(x + 2, y + 6, 4, 5, W);
}
function pages(x, y) {
  box(x + 3, y - 2, 24, 17, "#eec591");
  box(x, y, 23, 17, W);
  for (let i = 3; i < 15; i += 3)
    rect(x + 4, y + i, rand(10) + 6, 1, "#997677");
  rect(x + 13, y + 11, 7, 3, R);
}
background();
pages(110, 158);
pages(232, 178);
pages(66, 193);
cup(146, 176);
cup(268, 154);
cup(304, 194);
box(167, 158, 50, 22, "#354154", K, 2);
box(170, 160, 44, 15, "#1d2332");
rect(176, 176, 32, 2, "#647887");
for (let x = 174; x < 210; x += 4)
  for (let y = 163; y < 173; y += 3) rect(x, y, 2, 1, "#536072");
box(182, 183, 20, 30, "#66798f", K, 2);
box(185, 186, 14, 24, "#19324b");
rect(188, 190, 8, 2, R);
rect(188, 195, 6, 1, W);
const seats = [
  [44, 153],
  [113, 107],
  [192, 118],
  [271, 107],
  [340, 153],
];
function person(i, t) {
  let [x, y] = seats[i],
    hair = ["#802f35", "#23243a", "#53314b", "#46345e", "#402932"][i],
    shine = ["#cf593e", "#495170", "#9b5160", "#8663ac", "#95543e"][i],
    shirt = ["#ed9a40", "#548fda", "#f1dfba", "#ab79cb", "#49ada3"][i],
    skin = "#ffc699";
  ctx.save();
  ctx.translate(x, y);
  box(-23, -28, 46, 45, "#39435b", K, 3);
  rect(-20, -25, 40, 3, "#677187");
  box(-17, -10, 34, 24, shirt, K, 2);
  box(-7, -12, 14, 9, skin, K, 2);
  rect(-5, -4, 10, 3, W);
  if (i === 2) {
    rect(-2, -4, 4, 14, "#c83c39");
    rect(-5, -2, 2, 10, W);
  } else for (let s of [-1, 1]) rect(s * 5, -4, 2, 8, W);
  ctx.save();
  ctx.translate(0, Math.round(Math.sin(t / 440 + i * 2)));
  if (i === 0 || i === 3) {
    disc(11, -40, 10, K);
    disc(11, -40, 8, hair);
    rect(8, -41, 7, 2, shine);
    rect(10, -36, 9, 4, i === 0 ? Y : R);
  }
  box(-18, -37, 36, 27, hair, K, 2);
  box(-14, -42, 28, 32, hair, K, 2);
  rect(-16, -35, 32, 23, hair);
  box(-13, -31, 26, 24, skin, K, 2);
  rect(-12, -29, 24, 18, skin);
  rect(-10, -11, 20, 3, skin);
  rect(-14, -36, 28, 10, hair);
  rect(-12, -27, 4, 5, hair);
  rect(-8, -27, 5, 3, hair);
  rect(9, -27, 5, 6, hair);
  rect(-8, -38, 12, 3, shine);
  rect(-12, -36, 5, 3, shine);
  rect(7, -35, 3, 2, shine);
  if (i === 1) {
    rect(-4, -46, 4, 8, K);
    rect(-7, -45, 4, 3, K);
    rect(3, -44, 3, 5, K);
  }
  if (i === 4) {
    box(-18, -41, 36, 13, "#246169", K, 2);
    box(-22, -32, 37, 6, "#368b89", K, 2);
    rect(-5, -38, 8, 4, W);
  }
  if (i === 3) {
    rect(-18, -31, 3, 16, Y);
    rect(15, -31, 3, 16, Y);
    rect(-13, -40, 26, 2, Y);
    rect(-16, -37, 3, 7, Y);
    rect(13, -37, 3, 7, Y);
  }
  for (let s of [-1, 1]) {
    let j = s * 6;
    if (i === 1 || i === 2)
      box(j - 5, -23, 11, 9, i === 2 ? "#ffdfad" : "#ffe8bb", K, 1);
    rect(j - 1, -21, 3, (t + i * 520) % 3900 < 130 ? 1 : 5, K);
    rect(j - 4, -14, 6, 2, "#f78c77");
    if (i === 4 || i === 0) line(j - 2, -24, j + 2, -24 + s * 2, K, 2);
  }
  rect(-2, -13, 5, i === 0 ? 3 : 2, K);
  if (i === 2 || i === 1) rect(-2, -21, 4, 2, K);
  if (i === 4) rect(12, -22, 2, 5, B);
  ctx.restore();
  for (let s of [-1, 1]) box(s * 13 - 4, 6, 9, 7, skin, K, 2);
  if (i !== 2) {
    box(-14, -3, 28, 17, "#6c8099", K, 2);
    rect(-12, -1, 24, 2, "#a1b1bd");
    box(-16, 12, 32, 4, "#aec0d0");
    rect(-2, 4, 5, 4, W);
  } else {
    box(-10, 4, 20, 13, W);
    rect(-7, 7, 13, 1, K);
    rect(-7, 10, 10, 1, K);
  }
  ctx.restore();
}
function draw(t) {
  ctx = room.getContext("2d");
  ctx.drawImage(base, 0, 0);
  for (let i = 0; i < 90; i++) {
    let y = (i * 37 + t * 0.044) % 97,
      x = (i * 137 - y / 3 + 384) % 384;
    if (x < 130 || x > 249) line(x, y, x - 1, y + 3, "#bdeeff50");
  }
  for (let i = 0; i < 5; i++) person(i, t);
  rect(229, 63, 4, 1, t % 1200 < 600 ? R : K);
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
