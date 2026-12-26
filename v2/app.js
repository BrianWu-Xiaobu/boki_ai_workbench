let ready = false;
const $ = (s) => document.querySelector(s),
  main = $("#main"),
  dialog = $("#modal");
const escapeHTML = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const I = (n, size = 18) =>
  `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[n] || icons.info}</svg>`;
const stars = `<svg class="stars" width="34" height="34" viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="st" x1="0" x2=".86" y1="0" y2=".85"><stop stop-color="#84b5ff"/><stop offset=".62" stop-color="#7655ff"/><stop offset="1" stop-color="#b397ff"/></linearGradient></defs><path fill="url(#st)" d="M15 7Q18 19 28 21Q18 24 15 36Q12 24 2 21Q12 19 15 7M30 1Q31 8 37 9Q31 11 30 17Q28 11 23 9Q28 8 30 1"/></svg>`;
const btn = (a, label, cl = "btn", title = "") =>
  `<button type="button" class="${cl}" data-a="${a}" ${title ? 'aria-label="' + title + '" title="' + title + '"' : ""}>${label}</button>`;
const closeBtn = btn("close", I("x", 19), "icon", "关闭");
const act = {};
let active = null,
  screen = "home",
  attach = null,
  scope = "all",
  keyword = "",
  timer,
  toastTimer;
const status = (r) =>
  r.mode === "fail"
    ? '<span class="status warn"><i></i>待补充</span>'
    : '<span class="status"><i></i>已完成</span>';
function head(page) {
  screen = page;
  $("#top").innerHTML = `<div class="bar">
 ${btn("home", '<span class="logo"></span><b>BOKI AI</b><small>2.0</small>', "brand")}
 <nav>${[
   ["home", "layout-grid", "工作台"],
   ["history", "history", "预调记录"],
   ["interviews", "clipboard-list", "面谈准备"],
 ]
   .map(([a, i, t]) =>
     btn(
       a,
       I(i) + t,
       ((page === "report" ? "history" : page) === a ? "selected" : "") +
         " nav-link",
     ),
   )
   .join("")}</nav>
 <div class="right">${btn("about", pilot ? "<i></i>邀请内测" : "<i></i>本机处理", "mode")}${btn("help", I("circle-help", 20), "icon", "使用帮助")}<em></em>${btn("profile", pilot ? "我" : "林", "avatar", pilot ? "我的账号" : "林顾问 · 本地工作区")}</div></div>`;
  document.body.className = page;
  window.scrollTo(0, 0);
}
function modal(title, body, cl = "") {
  dialog.className = cl;
  dialog.innerHTML = `<div class="dialog-head"><h2 id="dialogTitle">${title}</h2>${closeBtn}</div><div class="dialog-body">${body}</div>`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector(".dialog-body").scrollTop = 0;
}
function close() {
  if (ready) cancelReading();
  clearTimeout(timer);
  dialog.close();
  dialog.replaceChildren();
}
function toast(t) {
  const el = $("#toast");
  clearTimeout(toastTimer);
  el.textContent = t;
  el.classList.add("show");
  toastTimer = setTimeout(() => el.classList.remove("show"), 2750);
}
function recordCard(r) {
  const c = companies[r.co],
    fail = r.mode === "fail";
  return `<article class="record theme${r.co}"><div class="picture"><img src="assets/scene${r.co}.svg" alt="">${status(r)}<div class="rec-city">${I("map-pin", 14)}${c.city} · 示例</div></div>
 <div class="rec-body"><h3>${c.name}</h3><p>${c.industry}</p>
 <div class="rec-foot"><span>${I("clock-3", 14)}${r.time}</span>${btn("record:" + r.id, (fail ? "继续预调" : "查看报告") + I("arrow-right", 16), "open-card")}</div></div></article>`;
}
function localRows(prep = false) {
  if (pilot) return pilotRows(prep);
  return [...localReports.values()]
    .reverse()
    .filter((r) => !keyword || r.data.name.includes(keyword))
    .map(
      (r) =>
        `<div class="record-row local-record"><div class="grow"><h3>${escapeHTML(r.data.name)}</h3><p>本机资料 · ${r.time} · ${sourceName(r)} · 刷新后清除</p></div><div class="actions">${!prep ? btn("prep:" + r.id, "面谈准备", "btn") : ""}${btn((prep ? "prep:" : "record:") + r.id, (prep ? "查看准备单" : "查看报告") + I("chevron-right", 15), "text")}${btn("clearLocal:" + r.id, I("trash-2", 17), "icon", "清除本机报告")}</div></div>`,
    )
    .join("");
}
function home() {
  if (ready) model = null;
  keyword = "";

  close();
  head("home");
  active = null;
  attach = null;
  if (ready) navigate("");
  main.innerHTML = `<div class="sky"><div class="flight"></div></div>
 <div class="wrap desk"><section class="welcome"><h1>${pilot ? "开始企业预调" : "下午好，林顾问"}${stars}</h1><p>${pilot ? "上传已授权资料，核对依据并准备面谈。" : "今天想了解哪家企业？"}</p></section>
 <section class="composer"><div class="compose-in">
 <textarea id="query" maxlength="600" rows="2" aria-label="企业名称或问题" placeholder="输入企业名称或直接提问，例如：帮我看看星汀精密"></textarea>
 <div id="attachment"></div><div class="controls">
 ${btn("file", I("paperclip", 17) + '<span><span class="wide">上传</span>企查查 PDF</span>', "attach")}
 ${btn("link", I("link-2", 18) + '<span>水母<span class="wide">报告</span>链接</span>', "attach")}
 ${btn("send", "开始预调" + I("arrow-up", 20), "primary send")}</div>
 </div></section>
 <div class="samples"><span>${pilot ? "虚构示例" : "试试这样问"}</span>
 ${[
   ["message-circle-more", "帮我看看星汀精密"],
   ["shield-check", "星汀精密有被执行记录吗？"],
   ["clipboard-list", pilot ? "星汀面谈准备" : "明天见老板，帮我准备面谈"],
 ]
   .map(([i, t], j) => btn("sample:" + j, I(i, 16) + t, "suggest"))
   .join("")}</div>
 <section class="recent"><div class="section-head"><h2>最近预调</h2>${btn("history", "全部记录" + I("chevron-right", 16), "muted")}</div>
 <div id="localRows">${localRows()}</div><div class="cards">${
   records
     .filter((r, i) => records.findIndex((x) => x.co === r.co) === i)
     .slice(0, 3)
     .map(recordCard)
     .join("") || empty()
 }</div></section>
 ${footer()}</div>`;
  const q = $("#query");
  if (innerWidth < 721) q.placeholder = "输入企业名称，或直接提问…";
  if (pilot) q.placeholder = "添加 PDF 或水母链接，也可以附上问题…";
  q.oninput = () => {
    $(".send").innerHTML =
      (q.value.trim()
        ? "发送"
        : attach?.file && attach?.link
          ? "合并预调"
          : attach
            ? "分析资料"
            : "开始预调") + I("arrow-up", 20);
  };
  q.onkeydown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      act.send();
    }
  };
  q.onpaste = (e) => {
    const v = e.clipboardData.getData("text").trim();
    if (/^https?:\/\/\S+$/.test(v)) {
      e.preventDefault();
      setLink(v);
    }
  };
  const box = $(".composer");
  box.ondragover = (e) => {
    e.preventDefault();
    box.classList.add("drag");
  };
  box.ondragleave = () => box.classList.remove("drag");
  box.ondrop = (e) => {
    e.preventDefault();
    box.classList.remove("drag");
    takeFile(e.dataTransfer.files[0]);
  };
}
function empty() {
  return `<div class="empty">暂无预调记录 ${btn("home", "新建预调", "text")}</div>`;
}
function footer() {
  if (pilot)
    return "<footer>邀请内测 · 资料在服务器处理 · 任务与报告最长保留 24 小时</footer>";
  return `<footer>${I("shield-check", 15)}资料在本机处理 · 仅访问授权水母链接 · 预置企业为示例</footer>`;
}
function historyPage(prep = false) {
  close();
  active = null;
  model = null;
  attach = null;
  navigate(prep ? "interviews" : "history");
  head(prep ? "interviews" : "history");
  scope = "all";
  keyword = "";
  main.innerHTML = `<section class="wrap library"><div class="section-head"><h1>${prep ? "面谈准备" : "预调记录"}</h1>${btn("home", I("plus") + "新建预调", "primary")}</div>
 <div class="tool-row"><div class="segments" id="filters"></div><label class="search">${I("search")}<input id="filter" type="search" placeholder="搜索企业名称或地区"></label></div>
 <section id="rows"></section>${footer()}</section>`;
  $("#filter").oninput = (e) => {
    keyword = e.target.value.trim();
    listRows();
  };
  listRows();
}
function listRows() {
  const prep = screen === "interviews",
    list = records.filter((r) => !prep || r.mode !== "fail");
  $("#filters").innerHTML = [
    ["all", "全部"],
    ["done", prep ? "有提纲" : "已完成"],
    ["fail", "待补充"],
  ]
    .slice(0, prep ? 1 : 3)
    .map(([v, n]) =>
      btn(
        "filter:" + v,
        n +
          " " +
          ((v === "fail" ? 0 : localReports.size) +
            list.filter(
              (r) => v === "all" || (v === "fail") === (r.mode === "fail"),
            ).length),
        scope === v ? "on" : "",
      ),
    )
    .join("");
  const filtered = list.filter(
    (r) =>
      (scope === "all" || (scope === "fail") === (r.mode === "fail")) &&
      Object.values(companies[r.co]).join("").includes(keyword),
  );
  $("#rows").innerHTML =
    (scope === "fail" ? "" : localRows(prep)) +
      filtered
        .map((r) => {
          const c = companies[r.co],
            fail = r.mode === "fail";
          return `<div class="record-row"><img alt="" class="theme${r.co}" src="assets/scene${r.co}.svg"><div class="grow"><h3>${c.name}</h3><p>示例 · ${c.city} · ${r.time} · ${sourceName(r)}</p></div>${status(r)}
 <div class="actions">${!fail && !prep ? btn("prep:" + r.id, "面谈准备", "btn") : ""}${btn((prep ? "prep:" : "record:") + r.id, (fail ? "继续预调" : prep ? "查看准备单" : "查看报告") + I("chevron-right", 15), "text")}${btn("remove:" + r.id, I("trash-2", 17), "icon", "清除记录")}</div></div>`;
        })
        .join("") ||
    (keyword || scope !== "all"
      ? '<div class="empty">没有找到匹配记录</div>'
      : empty());
}
Object.assign(act, {
  home,
  close,
  history: () => historyPage(),
  interviews: () => historyPage(true),
  filter: (v) => {
    scope = v;
    listRows();
  },
  about: () =>
    modal(
      "本机处理",
      "<p>企查查 PDF 只在本机解析。提交水母分享链接并授权后，通过本机 Chrome 读取指定报告。两份资料先核对企业主体。</p><p>真实报告仅保留于当前页面，刷新后清除，最长保留 24 小时。文字演示仅覆盖预置虚构企业，未接入付费平台或外部模型。</p>" +
        btn("close", "知道了", "primary"),
    ),
  help: () =>
    modal(
      "从企业线索到面谈",
      `<div class="guide"><b>01　先说你想查什么</b><p>上传企查查 PDF、添加水母分享链接，或两者一起提交。只支持 20 MB 内的文字版 PDF。单独输入企业名仅体验预置示例。</p><b>02　核对数字怎么来的</b><p>打开星汀的报告，点击 62.6% 回查三行来源与计算过程。</p><b>03　带着问题去见老板</b><p>在面谈准备单按对象复制提纲和材料，或打印随身带走。</p></div>${btn("record:0", "打开示例报告 " + I("arrow-right"), "primary")}`,
    ),
  profile: () =>
    modal(
      "林顾问 · 本地工作区",
      `<p>体验用虚构账号，文件、链接和原始问题不会写入预调记录。</p>${btn("reset", "恢复缺失的预置案例", "btn")}`,
    ),
  reset: () => {
    records.push(...seed().filter((s) => !records.some((r) => r.id === s.id)));
    save("tasks", records);
    home();
    toast("已恢复预置案例");
  },
  remove: (id) =>
    modal(
      "清除这份记录？",
      '<p>此浏览器内的对应报告与面谈准备单将同时移除。已下载的副本由你保管。</p><div class="actions">' +
        btn("close", "取消") +
        btn("erase:" + id, "确认清除", "primary") +
        "</div>",
    ),
  erase: (id) => {
    records = records.filter((r) => r.id !== id);
    save("tasks", records);
    close();
    listRows();
    toast("记录已清除");
  },
});
document.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-a]");
  if (!b || b.disabled) return;
  const [a, ...args] = b.dataset.a.split(":");
  if (act[a]) act[a](...args);
  else console.warn(a);
});
dialog.oncancel = (e) => {
  e.preventDefault();
  close();
};
dialog.onclick = (e) => {
  if (e.target === dialog) {
    let r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      close();
  }
};
if (!pilot) home();
