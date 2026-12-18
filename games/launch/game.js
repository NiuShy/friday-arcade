const roles = ["产品", "开发", "测试", "上线"],
  names = [
    "登录页面",
    "购物车",
    "消息通知",
    "个人中心",
    "订单结算",
    "到货提醒",
  ],
  icons = ["user", "cart", "bell"];
const dialog = $("dialog"),
  action = $("#action");
const skills = ["快速定稿", "结对编程", "自动回归"];
let cooldown,
  state,
  items,
  done,
  score,
  left,
  issued,
  elapsed,
  last,
  audio,
  sound = true,
  notice,
  nextEvent;
function beep(hz) {
  if (!sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  let o = audio.createOscillator(),
    g = audio.createGain();
  o.type = "square";
  o.frequency.value = hz;
  g.gain.value = 0.035;
  g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.16);
  o.connect(g).connect(audio.destination);
  o.start();
  o.stop(audio.currentTime + 0.17);
}
function speaker() {
  $("#sound").innerHTML = "<canvas></canvas>";
  icon($("#sound canvas"), sound ? "sound" : "mute");
  $("#sound").setAttribute("aria-pressed", sound);
}
speaker();
$("#sound").onclick = () => {
  sound = !sound;
  speaker();
  beep(640);
};
function toast(msg) {
  $("#toast").textContent = msg;
  notice = elapsed + 2.5;
}
function issue() {
  let id = issued++;
  items.push({
    id,
    stage: 0,
    work: 0,
    bug: false,
    fail: id === 0 || id === 3 || Math.random() < 0.24,
  });
}
function reset() {
  cooldown = [0, 0, 0];
  items = [];
  done = score = elapsed = issued = 0;
  left = 120;
  nextEvent = 22;
  state = "idle";
  $("#toast").textContent = "";
  for (let i = 0; i < 3; i++) issue();
  render();
}
function start() {
  state = "play";
  last = performance.now();
  beep(550);
  toast("三个工位可以同时工作！");
  render();
}
function active(k) {
  return items.find((a) => a.stage === k && a.work > 0);
}
function pending(k) {
  return items.find((a) => a.stage === k && !a.work);
}
function boost(k) {
  let a = active(k);
  if (!a || state !== "play") return;
  if (cooldown[k] > elapsed) return toast(skills[k] + " 冷却中");
  cooldown[k] = elapsed + 25;
  beep(780);
  a.work -= 4;
  toast(skills[k] + "！工作提速 4 秒");
  if (a.work <= 0) complete(a);
  render();
}
function dispatch(k, a = pending(k)) {
  if (state === "idle") start();
  if (state !== "play") return;
  if (active(k)) return toast(roles[k] + "正在忙，请稍等");
  if (!a)
    return toast(
      [
        "暂无待写需求",
        "等待产品写完需求",
        "等待开发提交代码",
        "测试通过后才能上线",
      ][k],
    );
  if (k === 3) {
    items.splice(items.indexOf(a), 1);
    done++;
    score += 100;
    beep(990);
    toast(names[a.id] + " 已上线！ +100");
    if (issued < 6) issue();
    if (done === 6) return finish(true);
  } else {
    a.work = a.duration = a.bug && k === 1 ? 4 : [5, 8, 5][k];
    beep(340 + k * 90);
  }
  render();
}
const stations = roles.map((name, k) => {
  let b = document.createElement("button");
  b.className = "station";
  b.style.setProperty("--c", colors[k]);
  if (k < 3) b.style.left = [19.44, 50, 80.56][k] + "%";
  b.onclick = () => (active(k) ? boost(k) : dispatch(k));
  $("#stations").append(b);
  return b;
});
function status(a) {
  return a.work
    ? a.bug && a.stage === 1
      ? "修复中"
      : ["撰写中", "开发中", "测试中"][a.stage]
    : a.stage === 1 && a.bug
      ? "Bug 待修复"
      : ["待写需求", "待开发", "待测试", "待上线"][a.stage];
}
function render() {
  $("#count").textContent = done + " / 6";
  $("#bars").innerHTML = Array.from(
    { length: 6 },
    (_, i) => '<i class="' + (i < done ? "on" : "") + '"></i>',
  ).join("");
  $("#score").textContent = String(score).padStart(4, "0");
  $("#num").textContent = items.length + " / 3";
  $("#pause").disabled = state !== "play";
  stations.forEach((b, k) => {
    let a = active(k);
    b.classList.toggle("ready", state === "play" && !!pending(k) && !a);
    b.innerHTML =
      "<span>" +
      (a ? status(a) : roles[k] + (k === 3 ? "区" : "")) +
      "<i></i></span>" +
      (a ? "<small></small>" : "");
  });
  $("#cards").replaceChildren();
  items.forEach((a) => {
    let b = document.createElement("button");
    b.className = "card";
    b.style.setProperty("--c", a.bug && a.stage === 1 ? pink : colors[a.stage]);
    b.innerHTML =
      "<canvas></canvas><div>" +
      names[a.id] +
      "<span>" +
      status(a) +
      "</span></div><i></i>";
    icon(b.firstChild, icons[a.id % 3]);
    b.onclick = () => (a.work ? boost(a.stage) : dispatch(a.stage, a));
    $("#cards").append(b);
  });
  let k = [3, 2, 1, 0].find((k) => pending(k) && !active(k));
  action.disabled = k === undefined;
  action.textContent =
    state === "idle"
      ? "▶  开始游戏"
      : k === undefined
        ? "工作进行中…"
        : k === 3
          ? "▲  立即上线"
          : "▶  " +
            ["写需求", pending(1)?.bug ? "修复 Bug" : "开发", "测试"][k];
  action.onclick = () => {
    if (state === "idle") {
      start();
      dispatch(0);
    } else if (k !== undefined) dispatch(k);
  };
  progress();
}
function progress() {
  let n = Math.ceil(left);
  $("#time").textContent =
    String(Math.floor(n / 60)).padStart(2, "0") +
    ":" +
    String(n % 60).padStart(2, "0");
  $("#time").style.color = n <= 20 ? pink : gold;
  items.forEach((a, i) => {
    if (a.work) {
      let k = a.stage,
        cd = Math.ceil(cooldown[k] - elapsed);
      let hint = stations[k].querySelector("small");
      hint.textContent =
        cd > 0 ? "冷却 " + cd + "s" : "⚡ " + "QWE"[k] + " " + skills[k];
      hint.style.opacity = cd > 0 ? 0.7 : 1;
      let width = 100 - (100 * a.work) / a.duration + "%";
      $("#cards").children[i].lastChild.style.width = stations[
        a.stage
      ].querySelector("i").style.width = width;
      $("#cards").children[i].querySelector("span").textContent =
        status(a) + " " + Math.ceil(a.work) + "s";
    }
  });
}
function complete(a) {
  a.work = 0;
  if (a.stage === 2 && a.fail) {
    a.fail = false;
    a.bug = true;
    a.stage = 1;
    toast("发现 Bug！「" + names[a.id] + "」打回开发");
    beep(145);
  } else {
    a.stage++;
    if (a.stage === 2) a.bug = false;
    beep(450 + a.stage * 90);
    if (a.stage === 3) toast(names[a.id] + " 测试通过，可以上线啦！");
  }
  render();
}
function tick(t) {
  requestAnimationFrame(tick);
  if (state !== "play") return;
  let dt = Math.max(0, (t - last) / 1000);
  last = t;
  elapsed += dt;
  left = Math.max(0, 120 - elapsed);
  if (!left) return finish(false);
  if (elapsed >= notice) $("#toast").textContent = "";
  for (let a of items) if (a.work && (a.work -= dt) <= 0) complete(a);
  if (elapsed >= nextEvent) {
    nextEvent += 24;
    let busy = items.filter((a) => a.work > 0);
    if (busy.length) {
      let a = busy[Math.floor(Math.random() * busy.length)];
      if (Math.random() < 0.5) {
        a.work += 3;
        a.duration += 3;
        toast(
          ["老板改需求", "合并冲突", "测试环境掉线"][a.stage] +
            "！" +
            roles[a.stage] +
            "耗时 +3 秒",
        );
      } else {
        a.work = Math.max(0.2, a.work - 3);
        toast("咖啡送达！" + roles[a.stage] + "加速 3 秒");
      }
    }
  }
  progress();
}
function modal(title, body, label, callback, retry = false) {
  $("#heading").textContent = title;
  $("#copy").innerHTML = body;
  $("#ok").textContent = label;
  $("#ok").onclick = () => {
    dialog.close();
    callback();
  };
  $("#restart").hidden = !retry;
  $("#restart").style.display = retry ? "flex" : "none";
  dialog.showModal();
}
function retry() {
  reset();
  start();
  dispatch(0);
}
$("#restart").onclick = () => {
  dialog.close();
  retry();
};
function finish(win) {
  state = "end";
  if (win) score += Math.ceil(left) * 5;
  render();
  beep(win ? 1140 : 110);
  modal(
    win ? "全部上线，准时下班！" : "时间到，今晚加班！",
    "已上线 " +
      done +
      " / 6 个需求<br>团队得分 " +
      score +
      " 分" +
      (win
        ? "，含剩余时间奖励 " + Math.ceil(left) * 5 + " 分"
        : "<br>多个工位可同时工作，别忘了修复 Bug。"),
    "再来一局",
    retry,
    true,
  );
  $("#restart").textContent = "返回首页";
  $("#restart").onclick = () => {
    dialog.close();
    reset();
  };
}
function pause(help = false) {
  let running = state === "play";
  if (running) state = "paused";
  modal(
    help ? "玩法说明" : "已暂停",
    help
      ? "120 秒内上线 6 个需求，每单 100 分，全部完成后每剩 1 秒再得 5 分。<br><br>① 产品写需求 → ② 开发写代码 → ③ 测试验收 → 空格上线。发现 Bug 后交回开发修复，再测试一次。<br><br>点击工位会接手第一件待办，也可以直接点需求卡。各工位能同时工作。黄色按钮会推荐下一步。<br><br>同屏合作时，三人分管 1、2、3 键，谁都可以按空格上线。随机事件会改变工作耗时。<br><br>按 Q、W、E 或点击忙碌的工位，能让对应任务缩短 4 秒。每个技能单独冷却 25 秒。"
      : "已上线 " + done + " / 6 个需求，剩余 " + Math.ceil(left) + " 秒。",
    running ? "继续游戏" : "知道了",
    () => {
      if (running) {
        last = performance.now();
        state = "play";
      }
    },
    running,
  );
  $("#restart").textContent = "重新开始";
  $("#restart").onclick = () => {
    dialog.close();
    retry();
  };
}
$("#help").onclick = () => pause(true);
$("#pause").onclick = () => pause();
dialog.oncancel = (e) => {
  e.preventDefault();
  if (state !== "end") $("#ok").click();
  else $("#restart").click();
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden && state === "play") pause();
});
onkeydown = (e) => {
  if (dialog.open || e.metaKey || e.ctrlKey || e.altKey) return;
  if ("qwe".includes(e.key.toLowerCase()) && !e.repeat)
    return boost("qwe".indexOf(e.key.toLowerCase()));
  if (["1", "2", "3", " ", "Escape"].includes(e.key)) {
    e.preventDefault();
    if (e.repeat) return;
    if (e.key === "Escape") {
      if (state === "play") pause();
    } else if (state === "idle" && e.key === " ") action.click();
    else dispatch(e.key === " " ? 3 : Number(e.key) - 1);
  }
};
reset();
requestAnimationFrame(tick);
requestAnimationFrame(draw);
