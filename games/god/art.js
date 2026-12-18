const studio = (() => {
  const colors = ["#68f5d2", "#ffb962", "#b9a0ff"],
    ink = "#171531";
  function bot(i) {
    const c = document.createElement("canvas");
    c.width = c.height = 24;
    const g = c.getContext("2d"),
      a = colors[i];
    function r(x, y, w, h, col = ink) {
      g.fillStyle = col;
      g.fillRect(x, y, w, h);
    }
    r(11, 2, 2, 5);
    r(10, 1, 4, 3, a);
    r(4, 6, 16, 13);
    r(2, 8, 20, 9);
    r(1, 10, 22, 5, a);
    r(4, 8, 16, 9, a);
    r(6, 6, 12, 12, a);
    r(6, 7, 11, 1, "#ffffff");
    r(5, 9, 14, 7);
    if (i === 1) {
      r(7, 10, 2, 4, a);
      r(8, 11, 2, 2, a);
      r(15, 10, 2, 4, a);
      r(14, 11, 2, 2, a);
    } else {
      for (let x of [8, 14]) {
        r(x, 10, 2, 4, a);
        if (i === 2) {
          r(x - 2, 10, 6, 5, a);
          r(x - 1, 11, 4, 3);
          r(x, 11, 2, 2, "white");
        }
      }
    }
    r(7, 18, 10, 5);
    r(8, 19, 8, 3, a);
    r(11, 19, 2, 2);
    r(4, 19, 2, 3, a);
    r(18, 19, 2, 3, a);
    return c;
  }
  const faces = colors.map((_, i) => bot(i)),
    g = document.querySelector(".banner canvas").getContext("2d");
  g.imageSmoothingEnabled = false;
  function r(x, y, w, h, col = ink) {
    g.fillStyle = col;
    g.fillRect(x, y, w, h);
  }
  for (let i = 0; i < 18; i++)
    r(
      0,
      i * 5,
      400,
      5,
      [
        "#493384",
        "#563a99",
        "#6545ae",
        "#784eb6",
        "#8d58bb",
        "#ad62bd",
        "#c76bba",
        "#e673af",
        "#f9839f",
        "#ff9498",
        "#ffa889",
        "#ffb97a",
        "#ffcc81",
        "#ffd592",
        "#ffdc90",
        "#ffa788",
        "#ed82ab",
        "#704590",
      ][i],
    );
  for (let x = 0; x < 55; x++)
    r((x * 67) % 400, (x * x * 23) % 34, 1, 1, "#ffdddf");
  for (let y = -23; y <= 23; y++) {
    let w = Math.round(Math.sqrt(529 - y * y));
    if (y < 6 || y % 4 !== 0) r(254 - w, 39 + y, w * 2, 1, "#ffedb0");
  }
  for (let i = 0; i < 15; i++) {
    let x = (i * 113) % 400,
      y = 14 + ((i * 57) % 40);
    r(x, y, 25, 2, "#f49cba");
    r(x + 9, y - 2, 10, 2, "#f49cba");
  }
  for (let i = 0; i < 34; i++) {
    let x = i * 12,
      y = 37 + ((i * i * 17) % 29);
    r(x, y, 13, 60, "#74539c");
    r(x + 3, y - 5, 6, 6, "#74539c");
    for (let j = 0; j < 12; j++)
      r(
        x + 2 + (j % 3) * 4,
        y + 4 + Math.floor(j / 3) * 5,
        2,
        2,
        j % 3 ? "#b988d4" : "#ffbc88",
      );
  }
  for (let i = 0; i < 25; i++) {
    let x = i * 17,
      y = 49 + ((i * 13) % 23);
    r(x, y, 18, 50, "#363562");
    r(x + 6, y - 7, 1, 9);
    r(x + 6, y - 8, 1, 1, "#ff5581");
    for (let j = 0; j < 20; j++)
      r(
        x + 2 + (j % 4) * 4,
        y + 4 + Math.floor(j / 4) * 4,
        2,
        2,
        j % 3 ? "#6b62ae" : "#ffd785",
      );
  }
  for (const x of [196, 278, 360, 396]) {
    r(x, 0, 4, 86);
    r(x, 0, 1, 85, "#755488");
  }
  r(0, 81, 400, 19);
  r(0, 83, 400, 6, "#805e97");
  r(0, 84, 400, 2, "#c58da5");
  function show(team) {
    for (let i = 0; i < 3; i++) {
      const x = 206 + i * 60;
      r(x, 47, 56, 34, "#242343");
      r(x + 2, 49, 52, 30, "#393760");
      g.drawImage(faces[i], x + 10, 46, 36, 36);
      r(x + 8, 72, 40, 16);
      r(x + 10, 73, 36, 13, "#605986");
      r(x + 12, 74, 32, 12, "#443f6e");
      r(x + 25, 77, 6, 5, team.includes(i) ? colors[i] : "#70688f");
      r(x + 6, 87, 44, 2, "#9d98d5");
      r(x + 6, 93, 42, 3, "#393559");
      if (team.includes(i)) r(x + 6, 93, 42, 3, colors[i]);
    }
  }
  return { faces, colors, show };
})();
