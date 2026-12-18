const cast = ["小满", "阿泽", "老周", "可可", "大熊"],
  jobs = ["产品", "前端", "后端", "测试", "运维"],
  files = ["运行日志", "群聊记录", "变更单", "监控快照"];
const cases = [
  {
    title: "消失的购物车",
    intro:
      "大促前五分钟，购物车集体清空。订单还在，用户却连一件商品都加不进去。",
    timeline: ["前端发布新版购物车", "活动预热开始", "购物车读写全部失败"],
    who: 2,
    proof: [0, 2],
    files: [
      "17:56:12　购物车读取正常，命中 cart:v1。|18:01:02　读写前缀切换为 cart:v2。|18:01:03　拒绝访问。当前服务账号只允许操作 cart:v1。|18:01:05　接口返回空列表，写入失败。",
      "小满　新购物车的图标好小。|阿泽　我改大了，刚发出去。|老周　我那边只是准备一下，今天不迁数据。|大熊　权限明天才开，今晚别碰 v2。",
      "变更 A17 · 阿泽 · 17:48|仅替换购物车图标，未修改接口。|变更 C02 · 老周 · 18:01:02|生产配置 cart 前缀 v1 → v2，手动生效。原计划明早执行。",
      "17:48　新版页面加载正常。|17:58　活动流量增加 12%。|18:01　购物车成功率降至 0%。|同期订单接口正常，缓存集群负载 23%。",
    ],
    talk: [
      [
        "图标是我让改的。总不能让用户拿放大镜购物吧？",
        "活动只换了入口图，预热后还能正常加购。",
      ],
      [
        "我确实刚上线，产品还嫌图标小。",
        "客户端没动过接口。你看变更单，发布内容写得很清楚。",
      ],
      [
        "数据一条都没迁，我保证。",
        "我点了一下配置中心。那个按钮昨天还叫「保存草稿」……",
      ],
      [
        "我拿两个账号测了，都是空的。",
        "连旧客户端也坏了。建议看看服务有没有读到原来的数据。",
      ],
      [
        "我还没给新空间开权限。",
        "申请单上写的是明早九点。我在群里特意提醒了。",
      ],
    ],
    why: "老周提前启用了 v2 前缀。运行日志显示服务只有 v1 权限，变更单记录了配置生效的时间和操作人。旧数据仍在，恢复 v1 即可。",
  },
  {
    title: "停不下来的刷新",
    intro:
      "首页越刷越慢，最后所有人都被挡在登录页。客服说，连放在桌上没动的手机也在发烫。",
    timeline: ["发布活动倒计时", "测试开始压测", "网关触发全站限流"],
    who: 1,
    proof: [2, 3],
    files: [
      "17:58　演练集群开始接收模拟流量。|18:00　生产网关连接数激增。|18:01　首页接口触发限流，登录请求排队。|18:03　数据库响应稳定在 8ms。",
      "可可　开始压测啦，别紧张。|大熊　看清环境了吗？|可可　演练区，地址我核对了三遍！|阿泽　倒计时只是个小组件，应该没影响吧。",
      "前端包 H7 · 阿泽 · 17:48|倒计时组件通过接口轮询校准时间。轮询间隔由 5000 改为 5，单位为毫秒。|压测单 T8 · 可可 · 17:58|目标为独立演练集群，与生产网络隔离。",
      "生产网关按版本采样|旧版每台设备 5 秒请求 1 次。|H7 每台设备 1 秒请求约 200 次，全部指向校时接口。|停用倒计时后，流量恢复正常。",
    ],
    talk: [
      [
        "我要求倒计时精确到秒。",
        "设计稿写的是五秒校准一次，我可没要求实时联网。",
      ],
      [
        "我就把时间调成了 5。",
        "封装里用的是什么单位？我记得文档里有个 s，前面好像还有个字母。",
      ],
      [
        "数据库空闲得能下班。",
        "请求没进业务层就被网关拦了。你得看请求从哪儿来。",
      ],
      [
        "压测是我发起的，时间也对得上。",
        "我只打了演练环境，生产网关看不到我的流量。",
      ],
      [
        "我开了保护，登录也受影响了。",
        "保护是在流量暴涨之后才生效的。看看哪个版本一直在请求。",
      ],
    ],
    why: "阿泽把 5 秒写成了 5 毫秒。变更单记录了 H7 的参数和作者，监控显示只有 H7 每秒发出约 200 次校时请求，拖垮了网关。",
  },
  {
    title: "全员九折变零元",
    intro:
      "结算页突然出现大量零元订单，风控紧急关闭支付。大家都说自己没改过价格。",
    timeline: ["优惠活动审核通过", "内部体验群开始试用", "支付通道紧急关闭"],
    who: 0,
    proof: [0, 1],
    files: [
      "17:58　正式折扣 N9 范围为全部会员，实付比例 90%。|18:00:51　体验券 FREE 覆盖范围从内部组变为全体用户。|18:00:52　普通账号使用 FREE，实付为 0。|18:01　风控自动关停支付。",
      "可可　内部体验券只给了测试组吧？|小满　刚才有人说领不到，我用自己的运营账号把 FREE 改成「全部」了。|老周　全部什么？|小满　全部体验成员啊……那个下拉框还有别的意思？",
      "审核单 N9 · 小满 · 17:48|全体会员九折，不与其他优惠叠加。|结算服务 · 老周|最近一次上线在三天前。今天无代码更新。|体验券通过独立运营后台管理。",
      "17:58　内测订单中出现 3 笔零元订单。|18:00:52　普通账号零元订单突增。|18:01　支付关闭，首页与商品详情正常。",
    ],
    talk: [
      [
        "我只改过能领券的人，没动过金额。",
        "群里有人领不到，我就把范围选大了一点。",
      ],
      [
        "页面展示的是接口返回的金额。",
        "用户截图里有个 FREE 标签。九折券好像叫 N9。",
      ],
      [
        "我三天没发版了。",
        "优惠券按最优价选一张。零元和九折同时可用，系统当然选零元。",
      ],
      [
        "我确实下过三笔零元订单。",
        "用的是内部体验券。当时普通账号还看不到它。",
      ],
      ["支付是风控自动关的。", "把零元券收回再恢复支付，别急着把风控关掉。"],
    ],
    why: "小满误把体验券开放给了所有用户。群聊确认了谁修改 FREE，运行日志证明范围变更后普通账号立即用它免单。正式九折券始终正常。",
  },
];
const privateClues = [
  [
    "我看见老周打开了生产配置中心，但没看清他做了什么。",
    "图标发布后，我和可可都成功加购了。",
    "你按下了 C02 的生效按钮。",
    "我在工单里看到 C02 的负责人是后端。",
    "今晚只有我和老周有生产配置权限。",
  ],
  [
    "阿泽说校时只用填一个数字，提交前还给我看了数字 5。",
    "你设置了 H7 的轮询间隔。",
    "我只负责提供时间接口，调用频率由客户端控制。",
    "我看到前端包 H7 的签名是阿泽。",
    "压测流量从未进入生产网关。",
  ],
  [
    "你改了 FREE 的范围。",
    "我在茶水间听小满说，刚把领券范围选成了全部。",
    "我查过权限，只有产品和测试能改领券范围。",
    "我的运营账号 17:59 就退出了。",
    "FREE 的操作来自产品组的电脑。",
  ],
];
function evidence(i) {
  let txt = C.files[i];
  if (!party) return txt;
  if (id === 0 && i === 2) return txt.replace("老周", "操作人未显示");
  if (id === 1 && i === 2) return txt.replace("阿泽", "操作人未显示");
  if (id === 2 && i === 1)
    return "可可　内部体验券只给了测试组吧？|系统　一条消息已被撤回。|老周　全部什么？|系统　一条消息已被撤回。";
  return txt;
}
let id = 0,
  C,
  party = false,
  view,
  seen,
  asked,
  chosen,
  proof,
  votes,
  roles,
  turn,
  cleared = [];
try {
  cleared = JSON.parse(localStorage.incidentWins || "[]");
} catch {}
const paper = $("#paper"),
  dialog = $("dialog");
function btn(parent, label, fn, cl = "") {
  let b = document.createElement("button");
  b.textContent = label;
  b.className = cl;
  b.onclick = fn;
  parent.append(b);
  return b;
}
function load(n, multi = false) {
  id = n;
  C = cases[n];
  party = multi;
  seen = new Set();
  asked = new Set();
  dialog.close();
  show(-1);
}
function show(v) {
  view = v;
  $("#party").textContent = party ? "结束聚会" : "同屏聚会";
  if (v >= 0) seen.add(v);
  $("#people").replaceChildren();
  $("#files").replaceChildren();
  cast.forEach((name, i) => {
    let b = btn(
      $("#people"),
      "",
      () => openItem(i),
      "person " + (v === i ? "chosen " : "") + (seen.has(i) ? "seen" : ""),
    );
    b.innerHTML = "<span>" + name + "<small>" + jobs[i] + "</small></span>";
    b.style.left = (seats[i][0] / 384) * 100 + "%";
    b.style.bottom = ((212 - seats[i][1] - 31) / 212) * 100 + "%";
  });
  files.forEach((name, i) => {
    let b = btn(
      $("#files"),
      name,
      () => openItem(i + 5),
      (v === i + 5 ? "selected " : "") + (seen.has(i + 5) ? "seen" : ""),
    );
    let art = document.createElement("canvas");
    b.prepend(art);
    icon(art, i);
  });
  let count = files.filter((_, i) => seen.has(i + 5)).length;
  $("#read").textContent = count + " / 4 已查阅";
  $("#mode").textContent = party
    ? "五人聚会 · 自由讨论"
    : "单人调查 · 已破案 " + cleared.length + " / 3";
  $("#tip").textContent = party
    ? "轮流发言，隐藏责任人可以说谎。查阅线索后匿名投票。"
    : "点击会议室里的同事询问，或打开下方线索查证。";
  $("#top").innerHTML =
    "<span>" +
    (v < 0 ? "事故简报" : v < 5 ? "询问记录" : "线索详情") +
    "</span>";
  if (v < 0) {
    $("#top").innerHTML += '<span class="tag">CASE / 0' + (id + 1) + "</span>";
    paper.innerHTML =
      '<div class="row"><span class="sub">周五 · 18:01</span><span class="stamp">P0 事故</span></div><h3>' +
      C.title +
      "</h3>" +
      C.intro +
      "<hr><b>事发时间线</b>" +
      C.timeline
        .map(
          (a, i) =>
            '<div class="entry"><b>' +
            ["17:48", "17:58", "18:01"][i] +
            "</b>" +
            a +
            "</div>",
        )
        .join("");
  } else {
    btn($("#top"), "← 事故简报", () => show(-1));
    if (v < 5) {
      paper.innerHTML =
        '<div class="sub">' +
        jobs[v] +
        " · 会议发言</div><h3>" +
        cast[v] +
        '</h3><b>刚才发生了什么？</b><div class="quote">' +
        C.talk[v][0] +
        "</div>";
      if (party)
        paper.innerHTML +=
          "<p>请当面向这位玩家追问，留意口供与公开记录是否一致。</p>";
      else if (asked.has(v))
        paper.innerHTML +=
          '<p><b>还有什么没说的？</b></p><div class="quote">' +
          C.talk[v][1] +
          "</div>";
      else
        btn(paper, "继续追问 →", () => {
          asked.add(v);
          show(v);
        });
    } else {
      paper.innerHTML =
        '<span class="sub">证据 0' +
        (v - 4) +
        " / 04</span><h3>" +
        files[v - 5] +
        "</h3>" +
        evidence(v - 5)
          .split("|")
          .map((a) => "<p>" + a + "</p>")
          .join("");
      btn(paper, "下一份线索 →", () => show(5 + ((v - 4) % 4)), "flat");
    }
  }
  $("#bottom").innerHTML =
    "<div><span>已询问 " +
    (seen.size - count) +
    " / 5 人</span><span>已查阅 " +
    count +
    " / 4 份</span></div>";
  btn(
    $("#bottom"),
    party ? "发起匿名投票 →" : "指认责任人 →",
    party ? beginVote : accuse,
    "primary",
  );
}
function openItem(v) {
  show(v);
  if (matchMedia("(max-width:800px) and (orientation:portrait)").matches)
    $(".note").scrollIntoView({ behavior: "smooth", block: "nearest" });
}
function modal(title, txt = "", locked = false) {
  dialog.innerHTML =
    "<h2>" + title + "</h2>" + (txt ? "<p>" + txt + "</p>" : "");
  dialog.oncancel = (e) => {
    if (locked) e.preventDefault();
  };
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function closeButton(label = "返回调查") {
  btn(dialog, label, () => dialog.close(), "flat");
}
function list(options, fn, selected = []) {
  let g = document.createElement("div");
  g.className = "options";
  dialog.append(g);
  options.forEach((o, i) =>
    btn(g, o, () => fn(i), selected.includes(i) ? "selected" : ""),
  );
}
function accuse() {
  if (files.filter((_, i) => seen.has(i + 5)).length < 2) {
    modal(
      "还缺少证据",
      "请先查阅至少两份线索。结案时要找出一份能确认操作人的记录，以及一份能证明故障原因的记录。",
    );
    closeButton();
    return;
  }
  chosen = -1;
  proof = [];
  ballot();
}
function ballot() {
  modal(
    "谁触发了这次事故？",
    "选一位同事，再选两份能证明操作人和故障原因的线索。",
  );
  list(
    cast.map((s, i) => s + " · " + jobs[i]),
    (i) => {
      chosen = i;
      ballot();
    },
    [chosen],
  );
  dialog.insertAdjacentHTML(
    "beforeend",
    "<hr><p>关键证据（" + proof.length + " / 2）</p>",
  );
  list(
    files.map((s, i) => (seen.has(i + 5) ? s : s + " · 未读")),
    (i) => {
      if (!seen.has(i + 5)) return;
      if (proof.includes(i)) proof = proof.filter((a) => a !== i);
      else if (proof.length < 2) proof.push(i);
      ballot();
    },
    proof,
  );
  btn(
    dialog,
    "提交结论",
    () => result(chosen === C.who && proof.every((i) => C.proof.includes(i))),
    "primary",
  ).disabled = chosen < 0 || proof.length !== 2;
  closeButton();
}
function result(win) {
  if (win && !party && !cleared.includes(id)) {
    cleared.push(id);
    try {
      localStorage.incidentWins = JSON.stringify(cleared);
    } catch {}
  }
  modal(
    party
      ? win
        ? "团队找到了责任人！"
        : "责任人成功过关！"
      : win
        ? "破案了！"
        : "这次推理有误",
    party
      ? cast.map((n, i) => n + " " + votes[i] + " 票").join("　")
      : (chosen === C.who
          ? "你找对了责任人。"
          : "你指认了" + cast[chosen] + "，实际操作人是" + cast[C.who] + "。") +
          (win
            ? "证据吻合。"
            : "关键证据是" + C.proof.map((i) => files[i]).join("和") + "。"),
    true,
  );
  dialog.insertAdjacentHTML(
    "beforeend",
    "<hr><b>事故复盘</b><p>" + C.why + "</p>",
  );
  btn(
    dialog,
    "下一起事故 →",
    () => (party ? setup((id + 1) % 3) : load((id + 1) % 3)),
    "primary",
  );
  btn(dialog, "重新调查", () => load(id));
}
function setup(n) {
  modal(
    "五人同屏聚会",
    "五人轮流传递设备，随机分配角色。每人单独查看自己的身份与口供。责任人要隐藏身份，其他人要找出责任人。<br><br>讨论后每人匿名投一票。责任人独得最高票时团队获胜，平票则责任人逃脱。<br><br>将开启「" +
      cases[n].title +
      "」，当前调查会重置。",
  );
  btn(
    dialog,
    "开始分配身份",
    () => {
      load(n, true);
      turn = 0;
      roles = [0, 1, 2, 3, 4];
      for (let j = 4; j > 0; j--) {
        let k = Math.floor(Math.random() * (j + 1));
        [roles[k], roles[j]] = [roles[j], roles[k]];
      }
      pass(false);
    },
    "primary",
  );
  closeButton("取消");
}
function pass(voting) {
  let i = roles[turn];
  modal("请交给玩家 " + (turn + 1), "确认其他人看不到屏幕后再继续。", true);
  btn(
    dialog,
    voting ? "准备投票" : "查看身份",
    () => {
      modal(
        "你是" + jobs[i] + " · " + cast[i],
        voting
          ? "选出你认为的责任人，点击即投票。"
          : (i === C.who
              ? "你是事故责任人。" + C.why + " 设法说服别人相信你。"
              : "你没有触发事故，请找出责任人。") +
              "<hr>你的口供<br>" +
              C.talk[i][0] +
              "<hr>私人线索<br>" +
              privateClues[id][i],
        true,
      );
      if (voting)
        list(
          cast.map((s, j) => s + " · " + jobs[j]),
          (j) => {
            votes[j]++;
            if (++turn < 5) pass(true);
            else {
              modal("投票结束", "现在可以把设备放回桌面。", true);
              btn(
                dialog,
                "公布结果",
                () =>
                  result(
                    votes.every((a, j) => j === C.who || a < votes[C.who]),
                  ),
                "primary",
              );
            }
          },
        );
      else
        btn(
          dialog,
          "已记住，隐藏身份",
          () => {
            if (++turn < 5) pass(false);
            else dialog.close();
          },
          "primary",
        );
    },
    "primary",
  );
}
function beginVote() {
  modal(
    "结束讨论？",
    "投票开始后不能再查看线索。请按领取身份时的顺序依次投票。",
  );
  btn(
    dialog,
    "开始投票",
    () => {
      turn = 0;
      votes = cast.map(() => 0);
      pass(true);
    },
    "primary",
  );
  closeButton();
}
$("#party").onclick = () => {
  if (party) {
    modal("结束聚会？", "返回单人模式将重置本案。");
    btn(dialog, "返回单人模式", () => load(id));
    closeButton();
  } else setup(id);
};
$("#cases").onclick = () => {
  modal("切换案件", "选择案件将开始新的单人调查。");
  cases.forEach((a, i) =>
    btn(
      dialog,
      "0" + (i + 1) + "　" + a.title + (cleared.includes(i) ? " ✓" : ""),
      () => load(i),
    ),
  );
  closeButton();
};
$("#help").onclick = () => {
  modal(
    "玩法说明",
    "你是事故调查员。找出直接触发故障的操作人，别被时间巧合误导。<br><br>点击同事获取口供，可以继续追问。打开线索，对照时间、操作人与故障原因。指认时提交一位责任人和两份关键证据。<br><br>五人聚会时轮流查看身份，按口供展开讨论，再传递设备匿名投票。每案真相固定，建议选择大家都没玩过的案件。",
  );
  closeButton();
};
load(0);
