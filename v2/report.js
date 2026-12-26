let model,
  tab = "summary",
  role = "all",
  sheet = "outline",
  back = "home";
const num = (n) => String(n).padStart(2, "0");
const evButton = (id, label = "查看依据") =>
  btn(
    "evidence:" + id,
    I("file-search", 16) + label + I("chevron-right", 15),
    "text ev-btn",
  );
const sourceTag = (id) =>
  btn("evidence:" + id, I("file-text", 14) + id, "ref", "查看依据 " + id);
const note = "资料尚未经企业访谈核实，仅用于面谈准备，不构成授信建议或承诺。";
function getRecord(id) {
  return localReports.get(id) || records.find((r) => r.id === id);
}
function openRecord(id, t = "summary") {
  let r = getRecord(id);
  if (pilot && r?.real && !r.data) return pilotOpen(id, t);
  if (!r) {
    close();
    toast("记录已清除，可在个人菜单恢复示例");
    return;
  }
  if (r.mode === "fail") return retryCard(id);
  if (["home", "history", "interviews"].includes(screen) && !active)
    back = screen;
  active = r;
  model = r.real ? prepareLocal(r.data) : build(r);
  if (!r.real) model.original = sampleReport(r, model);
  model.original.requests = model.materials.map((m) => [
    "M" + num(m.id),
    roles[m.role],
    m.title + " · " + m.period,
    m.why,
    m.refs.map((n) => "Q" + n).join("、"),
  ]);

  role = "all";
  sheet = "outline";
  showTab(t);
}
function showTab(t) {
  close();
  navigate("record/" + active.id + "/" + t);
  tab = t;
  head(t === "prep" ? "interviews" : "report");
  document.body.classList.add("detail");
  if (t === "summary") return renderOriginal();
  if (active.real) document.body.classList.add("real");
  const { c, name } = model;
  main.innerHTML = `<div class="wrap workspace">
 <div class="crumb">${btn("back", I("arrow-left", 16) + (back === "history" ? "预调记录" : back === "interviews" ? "面谈准备" : "工作台"), "muted")}<span>/</span>${t === "prep" ? "面谈准备单" : t === "sources" ? "原始依据" : "企业预调报告"}<span class="grow"></span>${btn("reanalyze", I("refresh-cw", 15) + "重新分析", "muted")}</div>
 <div class="company"><img alt="" class="thumb theme${active.co}" src="assets/scene${active.co ?? 0}.svg"><div class="grow"><h1>${c.name} <small>虚构</small></h1><p>${c.city}<span>·</span>${c.industry}<span>·</span>${name}</p></div>
 <div class="actions">${btn("ask", I("message-circle-more", 17) + "追问 BOKI", "btn")}${btn("export", I("download", 17) + "导出" + I("chevron-down", 14), "btn")}</div></div>
 <div class="tabs">${[
   ["summary", "预调报告"],
   ["prep", "面谈准备单"],
   ["sources", "原始依据"],
 ]
   .map(([id, title]) => btn("tab:" + id, title, t === id ? "on" : ""))
   .join("")}</div>
 <div id="page" class="fade">${t === "prep" ? prepView() : sourcesView()}</div>
 <footer>${I("shield-check", 15)}${active.real ? (pilot ? "授权资料" : "本机资料") : "虚构示例"} · ${note}</footer>
 </div>`;
}
function coverage() {
  return `<section class="panel coverage"><h3>资料范围</h3>${model.ranges.map((s) => `<p>${I(s.startsWith("未") ? "circle-alert" : "file-check-2", 16)}${s}</p>`).join("")}${btn("tab:sources", "查看原始依据" + I("chevron-right", 15), "text")}</section>`;
}
function gapList() {
  return `<div class="gap-list"><b>冲突与时点差异</b><p>${model.issues.join(" ") || "当前可见字段未见同口径冲突。"}</p><b>主要缺口</b><ul>${model.gaps.map((x) => "<li>" + x + "</li>").join("")}</ul></div>`;
}
function evidenceTable(e) {
  return `<table><thead><tr>${(e.id === "C01" ? ["排名", "客户名称", "销售额（元）", "金额占比"] : ["原始字段", "原值"]).map((x) => "<th>" + x + "</th>").join("")}</tr></thead><tbody>${e.rows.map((row) => "<tr>" + row.map((v) => "<td>" + v + "</td>").join("") + "</tr>").join("")}</tbody></table>`;
}
function evidenceBody(e) {
  return `<div class="source-line">${I("file-text", 16)}${e.src}　·　${e.dt}</div><p class="path">${e.path}</p>${evidenceTable(e)}
 ${e.formula ? `<div class="formula"><b>${I("calculator", 16)}计算过程</b><strong>${e.formula}</strong></div>` : ""}
 <p class="explain">${e.note}</p>`;
}
function showEvidence(id) {
  const e = model.evidence[id],
    q = model.questions.find((q) => q.ev === id);
  modal(
    I("file-search", 21) + ' 原始依据 <span class="ref">' + id + "</span>",
    `<div class="drawer-content"><small>${model.c.name} · ${model.original.sample ? "虚构示例" : "提交资料"}</small>
 <h1>${e.title}</h1>${evidenceBody(e)}
 ${
   q
     ? `<div class="linked"><h3>面谈时怎么问？</h3><div class="question"><div class="q-top"><span>Q${q.n} · ${roles[q.role]}</span><b>${q.title}</b></div><p>${q.ask}</p>${matLinks(q)}</div>
 ${btn("jump:" + q.n, "在面谈准备单中查看 Q" + q.n + I("arrow-right", 17), "primary full")}</div>`
     : btn("tab:sources", "查看全部依据 " + I("arrow-right", 16), "btn full")
 }</div>`,
    "drawer",
  );
  if (id === "C01" && model.sum !== null) connectRows();
}
function sourcesView() {
  return `<div class="layout"><section class="column"><div class="panel"><h2>原始依据</h2><p>已收录 ${Object.keys(model.evidence).length} 组可回查字段 · 点击查看原始行与口径</p>${Object.values(
    model.evidence,
  )
    .map((e) =>
      btn(
        "evidence:" + e.id,
        `<span class="ref">${e.id}</span><span class="grow"><b>${e.title}</b><small>${e.src} · ${e.path}</small></span>${I("chevron-right", 16)}`,
        "source-item",
      ),
    )
    .join(
      "",
    )}</div><div class="panel"><h2>待核实事项</h2>${gapList()}</div></section><aside>${coverage()}</aside></div>`;
}
function matLinks(q) {
  return `<div class="mat-links">${q.m
    .map((id) => {
      const m = model.materials.find((x) => x.id === id);
      return btn(
        "material:" + id,
        I("paperclip", 14) + "M" + num(id) + "　" + m.title,
        "mat-link",
      );
    })
    .join("")}</div>`;
}
const byRole = (item) => role === "all" || item.role === Number(role);
function prepView() {
  const { questions, materials } = model,
    qs = questions.filter(byRole),
    ms = materials.filter(byRole),
    out = sheet === "outline";
  return `<div class="layout prep"><section class="column">
 <div class="panel prep-panel"><div class="section-head"><div class="sheet-tabs">${btn("sheet:outline", "访谈提纲 <small>" + qs.length + "</small>", out ? "on" : "")}${btn("sheet:list", "补件清单 <small>" + ms.length + "</small>", !out ? "on" : "")}</div>${btn("copy:current", I("copy", 16) + "复制" + (out ? "提纲" : "补件"), "text")}</div>
 <div class="segments">${[
   ["all", "全部对象"],
   ["0", "实控人"],
   ["1", "财务负责人"],
 ]
   .map(([k, v]) => btn("role:" + k, v, k === role ? "on" : ""))
   .join("")}</div>
 ${out ? qs.map((q) => `<article class="question" id="q${q.n}"><div class="q-top"><span>Q${q.n}</span><h3>${q.title}</h3><small class="person r${q.role}">${roles[q.role]}</small><div class="grow"></div>${sourceTag(q.ev)}</div><p class="fact">${q.fact}</p><p class="ask">${q.ask}</p>${matLinks(q)}</article>`).join("") : ms.map((m) => `<article class="material" id="m${m.id}"><div class="q-top"><span>M${num(m.id)}</span><small class="person r${m.role}">${roles[m.role]}</small></div><h3>${m.title}</h3><p>${m.period} · ${m.why}</p><div class="actions">${m.refs.map((n) => btn("jump:" + n, "关联 Q" + n + I("arrow-up-right", 14), "text")).join("")}</div></article>`).join("") || "<p>该对象暂无需补件。</p>"}
 </div></section>
 <aside class="column">
 <div class="panel pack"><h2>${stars}面谈准备单</h2><p>按提供人整理，复制后可直接转发。</p>
 ${roles.map((name, i) => `<div class="contact"><div class="q-top"><div class="person-icon r${i}">${I(i ? "calculator" : "user-round", 20)}</div><div><b>${name}</b><small>${questions.filter((q) => q.role === i).length} 个问题 · ${materials.filter((m) => m.role === i).length} 项补件</small></div></div><div class="actions">${btn("preview:" + i, I("eye", 16) + "预览", "btn")}${btn("copy:" + i, I("copy", 16) + "复制整份", "btn")}</div></div>`).join("")}
 ${btn("print", I("printer", 17) + "打印面谈准备单", "primary full")}</div>
 <div class="panel"><h3>开场建议</h3><p>${model.sum !== null ? "“我们先聊聊主要客户平时怎么结账，再看未来三个月，哪些款要收、哪些钱要付。”" : "“先聊聊公司的日常决策和股权安排，再看看需要补齐哪些资料。”"}</p></div></aside></div>`;
}
function refreshPrep() {
  close();
  if (tab !== "prep") showTab("prep");
  else $("#page").innerHTML = prepView();
}
function scrollItem(id) {
  const el = $("#" + id);
  if (el) {
    if (
      el.getBoundingClientRect().bottom > innerHeight - 10 ||
      el.getBoundingClientRect().top < 0
    )
      el.scrollIntoView({ block: "center" });
    el.classList.add("focus-item");
    setTimeout(() => el.classList.remove("focus-item"), 3100);
  }
}
function copyText(who) {
  const pack = who !== "current",
    which = pack ? who : role,
    accept = (x) => which === "all" || x.role === +which;
  const qs = model.questions.filter(accept),
    ms = model.materials.filter(accept);
  return [
    (model.rawName || model.c.name + "（虚构）") +
      " · " +
      (roles[which] || "全部对象") +
      "面谈准备",
    model.name +
      " · " +
      [
        model.water && model.c.date,
        model.pdf && (model.original.pdf?.date || "PDF 日期未识别"),
        model.live && "2026-12-23",
      ]
        .filter(Boolean)
        .join(" / ") +
      " · 仅供核实",
    ...(pack || sheet === "outline"
      ? [
          "",
          "想和您核实以下问题",
          ...qs.map(
            (q) =>
              "Q" +
              q.n +
              "　" +
              (which === "all" ? roles[q.role] + " · " : "") +
              q.fact +
              q.ask,
          ),
        ]
      : []),
    ...(pack || sheet === "list"
      ? [
          "",
          "烦请准备以下材料（只需与本次核对相关的部分）",
          ...ms.map(
            (m) =>
              "M" +
              num(m.id) +
              "　" +
              (which === "all" ? roles[m.role] + " · " : "") +
              m.title +
              "（" +
              m.period +
              "，" +
              m.why +
              "，关联 " +
              m.refs.map((n) => "Q" + n).join("、") +
              "）",
          ),
        ]
      : []),
    ...(which === "all" ? model.issues : []),
  ].join("\n");
}
async function copy(who) {
  const value = copyText(who);
  try {
    await navigator.clipboard.writeText(value);
    close();
    toast(
      "已复制" +
        (who === "current"
          ? sheet === "outline"
            ? "访谈提纲"
            : "补件清单"
          : roles[who] + "提纲和补件"),
    );
  } catch {
    modal(
      "请选中并复制",
      `<textarea class="copy-fallback" readonly>${escapeHTML(value)}</textarea>`,
    );
    $(".copy-fallback").select();
  }
}
function exportDocument(prep) {
  const {
    c,
    name,
    ranges,
    questions,
    materials,
    evidence,
    issues,
    gaps,
    findings,
    headline,
    summary,
    stake,
  } = model;
  return `<div class="paper"><div class="kicker">BOKI AI　/　${prep ? "面谈准备单" : "企业预调报告"}　/　${active.real ? "提交资料" : "虚构示例"}</div><h1>${c.name}</h1>
 <p>${name} · ${c.city} · ${c.industry}</p>${ranges.map((x) => "<p>" + x + "</p>").join("")}
 <h2>${headline}</h2><p>${summary}</p>
 ${prep ? "" : `<h2>关键发现</h2><table>${findings.map(([n, , v, d, id]) => "<tr><td>" + n + "</td><td>" + v + "</td><td>" + d + "</td><td>" + (evidence[id] ? id : "缺少依据") + "</td></tr>").join("")}</table><h2>股权与治理</h2><p>示例股东甲持股 ${stake}%，示例股东乙持股 ${100 - stake}%。${evidence.G01.note}</p><h2>融资影响</h2><p>待核对实际回款、在手现金与未来三个月的还款安排，现有依据无法确认偿债能力。</p>`}
 <h2>优先核实</h2><p>${questions
   .slice(0, 3)
   .map((q) => "Q" + q.n + " " + q.title + "（" + roles[q.role] + "）")
   .join(" → ")}</p>
 ${roles
   .map(
     (name, i) => `<h2>${name} · 访谈提纲</h2>${questions
       .filter((q) => q.role === i)
       .map(
         (q) =>
           `<section><b>Q${q.n} · ${q.topic} / ${q.title}　[${q.ev}]</b><p>${q.fact}${q.ask}</p><small>所需材料　${q.m.map((id) => "M" + num(id) + " " + materials.find((m) => m.id === id).title).join("、")}</small></section>`,
       )
       .join("")}
 <h2>${name} · 补件清单</h2>${materials
   .filter((m) => m.role === i)
   .map(
     (m) =>
       `<section>M${num(m.id)}　${m.title} / ${m.period} / ${m.why} / ${m.refs.map((n) => "Q" + n).join("、")}</section>`,
   )
   .join("")}`,
   )
   .join("")}
 <h2>待核实事项</h2>${gapList()}<h2>原始依据</h2>${Object.values(evidence)
   .map(
     (e) =>
       `<section><h3>${e.id} · ${e.title}</h3>${evidenceBody(e)}</section>`,
   )
   .join("")}<p>${note}</p></div>`;
}
const paperCSS = `.paper{margin:auto;max-width:860px;color:#22233a;font:14px/1.75 'PingFang SC',sans-serif;padding:16px}.paper h1{font-size:26px}.paper h2,.paper .kicker{color:#5843cc;margin:22px 0 6px}.paper h2{font-size:18px;break-after:avoid}.paper h3{font-size:16px}.paper p{margin:5px 0}.paper section{padding:10px 0;border-bottom:1px solid #ddd;break-inside:avoid}.paper table{width:100%;border-collapse:collapse}.paper th,.paper td{border:1px solid #ddd;text-align:left;font-size:13px;padding:6px}.paper svg{display:none}.paper strong{display:block;white-space:pre-line}.paper .formula{color:#513bce;padding:6px}.paper small{font-size:12px;color:#60627b}@page{size:A4;margin:15mm}@media print{.paper{font-size:12px;padding:0}}`;
function exportOptions() {
  modal(
    tab === "prep" ? "导出面谈准备单" : "导出企业预调报告",
    `<p>包含全部对象的提纲、补件及原始依据。导出文件含企业资料，请妥善保管本机副本。</p>${btn("html", I("download") + "下载独立 HTML", "btn full")}${btn("print", I("printer") + "打印 / 另存为 PDF", "primary")}`,
  );
}
Object.assign(act, {
  back: () => {
    active = null;
    act[back]();
  },
  record: (id) => openRecord(id),
  prep: (id) => openRecord(id, "prep"),
  tab: (t) => {
    role = "all";
    sheet = "outline";
    showTab(t);
  },
  gap: () =>
    modal("资料缺口", gapList() + btn("reanalyze", "重新分析", "primary")),
  evidence: showEvidence,
  jump: (n) => {
    role = "all";
    sheet = "outline";
    refreshPrep();
    scrollItem("q" + n);
  },
  material: (id) => {
    role = "all";
    sheet = "list";
    refreshPrep();
    scrollItem("m" + id);
  },
  role: (x) => {
    role = x;
    refreshPrep();
  },
  sheet: (x) => {
    sheet = x;
    refreshPrep();
  },
  copy,
  preview: (i) =>
    modal(
      roles[i] + " · 面谈准备",
      `<div class="preview">${escapeHTML(copyText(i))}</div>${btn("copy:" + i, I("copy") + "复制提纲和补件", "primary")}`,
    ),
  export: exportOptions,
  html: () => {
    let title =
      model.c.short + (tab === "prep" ? "面谈准备单" : "企业预调报告");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob(
        [
          tab !== "prep"
            ? reportHTML(model.original)
            : `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>${paperCSS}</style>${exportDocument(tab === "prep")}</html>`,
        ],
        { type: "text/html;charset=utf-8" },
      ),
    );
    link.download = title + ".html";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    close();
    toast("已生成独立 HTML 报告");
  },
  print: () => {
    close();
    if (tab !== "prep") {
      if (!$("#reference")) showTab("summary");
      if ($("#reference").contentDocument?.querySelector(".lx"))
        printOriginal();
      else
        $("#reference").addEventListener("load", printOriginal, { once: true });
      return;
    }
    const el = document.createElement("div");
    el.id = "printing";
    el.innerHTML =
      "<style>" + paperCSS + "</style>" + exportDocument(tab === "prep");
    document.body.append(el);
    window.onafterprint = () => el.remove();
    window.print();
  },
});

// The raw rows, the equation and the chart all refer to the same three indices.
function connectRows() {
  const colors = ["#e2412d", "#df7974", "#d8a4a6", "#d2d2d7"],
    table = dialog.querySelector("table"),
    body = table.tBodies[0];
  const { shares, sum } = model,
    ring = $("#reference")?.contentDocument?.querySelector(
      "#findings .card:nth-child(2) .stack",
    ),
    equation = dialog.querySelector(".formula strong");
  table.insertAdjacentHTML(
    "beforebegin",
    '<div class="splitbar">' +
      [...shares, 100 - sum]
        .map(
          (n, i) =>
            `<span data-seg="${i}" style="width:${n}%;background:${colors[i]}"></span>`,
        )
        .join("") +
      "</div>",
  );
  equation.innerHTML =
    shares
      .map(
        (v, i) =>
          `<button class="clause" data-seg="${i}" aria-label="定位第 ${i + 1} 行">${v}%</button>`,
      )
      .join(" + ") +
    " = " +
    sum +
    "%";
  body.className = "interactive";
  let pinned = -1;
  function highlight(index) {
    const on = index >= 0;
    dialog.querySelector(".splitbar")?.classList.toggle("selected", on);
    document
      .querySelectorAll("[data-seg]")
      .forEach((el) =>
        el.classList.toggle("chosen", Number(el.dataset.seg) === index),
      );
    [...body.rows].forEach((r, i) =>
      r.toggleAttribute("data-active", i === index),
    );
    if (ring) {
      Array.from(ring.children).forEach(
        (v, i) => (v.style.opacity = on && index !== i ? 0.3 : 1),
      );
    }
  }
  [...body.rows].forEach((r, i) => {
    r.tabIndex = 0;
    r.title = "与图表和算式对照";
    r.cells[1].insertAdjacentHTML(
      "afterbegin",
      '<i style="color:' + colors[i] + '"></i>',
    );
    r.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        r.click();
      }
    };
    for (const item of [r, equation.children[i]]) {
      item.onclick = () => {
        pinned = pinned === i ? -1 : i;
        highlight(pinned);
      };
      item.onpointerenter = () => highlight(i);
      item.onpointerleave = () => highlight(pinned);
      item.onfocus = () => highlight(i);
      item.onblur = () => highlight(pinned);
    }
  });
  dialog.addEventListener("close", () => highlight(-1), { once: true });
}

let restoring = false;
function navigate(fragment) {
  if (
    restoring ||
    !ready ||
    location.hash.slice(1) === fragment ||
    location.protocol === "file:"
  )
    return;
  history.pushState(
    null,
    "",
    location.pathname + (fragment ? "#" + fragment : ""),
  );
}
function restore() {
  if (pilot && !pilotUser) return;
  restoring = true;
  close();
  const [view, id, t, ev] = location.hash.slice(1).split("/");
  if (
    view === "record" &&
    getRecord(id) &&
    ["prep", "sources", "summary"].includes(t)
  ) {
    openRecord(id, t);
    if (model?.evidence[ev] && Object.hasOwn(model.evidence, ev))
      showEvidence(ev);
  } else if (view === "history" || view === "interviews")
    historyPage(view === "interviews");
  else home();
  restoring = false;
}
ready = true;
if (!pilot && location.hash) restore();
window.addEventListener("popstate", restore);
