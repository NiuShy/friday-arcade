const dialog = $("dialog"),
  btn = $("#switch"),
  bubble = $("#bubble");
let mode = "idle",
  phase = "away",
  fishTime = 0,
  elapsed = 0,
  deadline = 0,
  playing = true,
  hp = 3,
  last,
  inspections = 0,
  hit = false,
  notice = 0,
  best = 0,
  ac,
  sound = true;
try {
  best = Number(localStorage.slackRecord) || 0;
} catch {}
function beep(hz, len = 0.12) {
  if (!sound || !window.AudioContext) return;
  ac ??= new AudioContext();
  const tone = ac.createOscillator(),
    amp = ac.createGain();
  tone.type = "square";
  tone.frequency.value = hz;
  amp.gain.value = 0.04;
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + len);
  tone.connect(amp).connect(ac.destination);
  tone.start();
  tone.stop(ac.currentTime + len);
}
function hearts() {
  $("#hp").replaceChildren();
  for (let i = 0; i < 3; i++) {
    let e = document.createElement("canvas");
    $("#hp").append(e);
    heart(e, i < hp);
  }
  $("#hp").setAttribute("aria-label", "剩余机会 " + hp);
}
function screenUI() {
  $("#monitor").textContent = playing ? "带薪水族馆" : "项目周报 · 数据分析";
  btn.className = playing ? "" : "work";
  btn.textContent =
    mode === "idle" ? "▶　开始摸鱼" : playing ? "切回工作　⇄" : "继续摸鱼　⇄";
  $("#state").textContent =
    mode === "idle"
      ? "领导一回头，立刻切屏！"
      : playing
        ? "🐟 摸鱼中 · 时长累积"
        : "工作中 · 暂停计分";
  $("#hint").textContent =
    mode === "idle"
      ? "按空格或点画面切屏，摸够 20 秒再下班。"
      : "空格 / 点击画面切换　·　Esc 暂停";
  $("#pause").disabled = mode !== "play";
}
function status() {
  const n = Math.max(0, Math.ceil(45 - elapsed));
  $("#time").textContent = "00:" + String(n).padStart(2, "0");
  $("#points").textContent =
    (Math.floor(fishTime * 10) / 10).toFixed(1) +
    (fishTime >= 20 ? " 秒 ✓" : " / 20 秒");
  $("#track i").style.width = Math.min(100, fishTime * 5) + "%";
  if (elapsed >= notice) $("#feedback").textContent = "";
}
function notify(text, duration = 1) {
  $("#feedback").textContent = text;
  notice = elapsed + duration;
}
function stage(name) {
  phase = name;
  bubble.className =
    name === "watch" ? "danger" : name === "away" ? "" : "warn";
  if (name === "away") {
    deadline = elapsed + 2.2 + Math.random() * 2.6;
    bubble.textContent =
      mode === "idle"
        ? "认真工作啊…"
        : ["敲键盘中…", "这周报不错", "忙着呢…", "回邮件中…"][inspections % 4];
  } else if (name === "watch") {
    deadline = elapsed + 1.4 + Math.random() * 1.9;
    hit = false;
    inspections++;
    bubble.textContent = "盯着你看！";
    beep(230);
  } else {
    deadline = elapsed + (name === "fake" ? 0.65 : 1.08 - elapsed * 0.012);
    bubble.textContent = name === "fake" ? "伸个懒腰…" : "！领导回头了";
    beep(720);
  }
}
function start() {
  dialog.close();
  mode = "play";
  fishTime = elapsed = notice = inspections = 0;
  hp = 3;
  playing = true;
  hit = false;
  last = performance.now();
  hearts();
  stage("away");
  screenUI();
  status();
  beep(560);
}
function caught() {
  if (hit) {
    playing = false;
    screenUI();
    return;
  }
  hit = true;
  hp--;
  playing = false;
  hearts();
  screenUI();
  bubble.textContent = "你在养鱼？";
  beep(95, 0.4);
  notify("被抓！已切回工作　−1 ♥", 1.35);
  if (!hp) finish();
}
function update(now) {
  if (mode !== "play") return;
  const end = Math.min(45, elapsed + Math.max(0, now - last) / 1000);
  last = Math.max(now, last);
  while (elapsed < end) {
    const next = Math.min(end, deadline);
    if (playing) fishTime += next - elapsed;
    elapsed = next;
    if (elapsed >= 45) {
      finish();
      return;
    }
    if (elapsed >= deadline) {
      if (phase === "away")
        stage(inspections > 0 && Math.random() < 0.23 ? "fake" : "turn");
      else if (phase === "turn") {
        stage("watch");
        if (playing) caught();
        else notify("躲过一劫！", 0.72);
      } else stage("away");
      if (mode !== "play") return;
    }
  }
  status();
}
function toggle() {
  if (dialog.open) return;
  if (mode === "idle") {
    start();
    return;
  }
  if (mode !== "play") return;
  const before = hp;
  update(performance.now());
  if (mode !== "play" || hp !== before) return;
  if (phase === "watch" && hit) {
    notify("领导还在盯着你！");
    return;
  }
  playing = !playing;
  if (phase === "watch" && playing) {
    caught();
    return;
  }
  screenUI();
  beep(playing ? 530 : 395, 0.07);
}
function popup(title, copy, action, fn, again) {
  $("h2").textContent = title;
  $("#result").innerHTML = copy;
  $("#ok").textContent = action;
  $("#ok").onclick = fn;
  $("#again").hidden = !again;
  dialog.showModal();
}
function finish() {
  mode = "end";
  status();
  screenUI();
  let win = hp > 0 && fishTime >= 20;
  if (win && fishTime > best) {
    best = fishTime;
    try {
      localStorage.slackRecord = best;
    } catch {}
  }
  beep(win ? 960 : 138, 0.45);
  popup(
    !hp
      ? "被抓三次，留下加班！"
      : win
        ? "下班！摸鱼成功"
        : "太敬业了，摸鱼未达标",
    (!hp
      ? "领导让你写一份《工位养鱼可行性报告》。"
      : win
        ? "电梯门关上了。今天的鱼，明天再喂。"
        : "只顾着做表格了，下次记得多看看鱼。") +
      "<br><br>本局摸鱼 <b>" +
      fishTime.toFixed(1) +
      " 秒</b>　被抓 " +
      (3 - hp) +
      " 次<br>通关最佳 " +
      best.toFixed(1) +
      " 秒",
    "再来一局",
    start,
    false,
  );
}
function pause(help = false) {
  if (dialog.open) return;
  let running = mode === "play";
  if (running) {
    update(performance.now());
    if (mode !== "play") return;
    mode = "pause";
  }
  popup(
    help ? "摸鱼指南" : "暂停营业",
    help
      ? "保持至少一颗心，45 秒里摸鱼累计满 20 秒就能通关。<br><br>按空格、点击画面或底部按钮切换屏幕。鱼缸计时，表格安全。<br><br><b>黄框</b>提示领导有动作，伸懒腰不会检查。真回头要赶快切到工作，等他完全背过身再摸鱼。<br><br>红框期间摸鱼会被抓，自动切回工作。同一次检查最多扣一颗心。"
      : "时间已停止。继续后保持原来的屏幕和领导状态。",
    running ? "继续游戏" : "知道了",
    resume,
    running,
  );
}
function resume() {
  dialog.close();
  if (mode === "pause") {
    mode = "play";
    last = performance.now();
  }
}
dialog.oncancel = (e) => {
  e.preventDefault();
  if (mode !== "end") resume();
};
$("#help").onclick = () => pause(true);
$("#pause").onclick = () => pause();
$("#audio").onclick = () => {
  sound = !sound;
  $("#audio").textContent = "音效 " + (sound ? "开" : "关");
  beep(530);
};
$("#again").onclick = start;
btn.onclick = toggle;
$(".room").onclick = toggle;
document.addEventListener("keydown", (e) => {
  if (dialog.open || e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.code === "Space") {
    e.preventDefault();
    if (!e.repeat) toggle();
  }
  if (e.code === "Escape" && mode === "play") {
    e.preventDefault();
    pause();
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && mode === "play") pause();
});
window.addEventListener("blur", () => {
  if (mode === "play") pause();
});
function frame(t) {
  if (mode === "play" || mode === "idle") {
    update(t);
    drawScene(t, phase, playing);
    if (phase === "turn") {
      box(209, 24, 62, 7, ink);
      r(
        210,
        25,
        Math.round((60 * (deadline - elapsed)) / (1.08 - elapsed * 0.012)),
        5,
        gold,
      );
    }
  }
  requestAnimationFrame(frame);
}
hearts();
stage("away");
screenUI();
status();
drawScene(0, phase, playing);
if (window.top === window) requestAnimationFrame(frame);
