// Loaded only by the authenticated server. Demo mode keeps its original, offline flow.
async function api(url, method = "GET", payload, extra = {}, signal) {
  const headers = { "X-Boki": "pilot", ...extra };
  let body = payload;
  if (payload && !(payload instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(payload);
  }
  const res = await fetch("/api/" + url, {
    method,
    body,
    headers,
    signal,
    cache: "no-store",
  });
  if (res.status === 401) {
    location.replace("/");
    throw Error("请重新登录。");
  }
  const data = await res
    .json()
    .catch(() => ({ error: "网络异常，请稍后重试。" }));
  if (!res.ok) throw Error(data.error || "服务暂不可用。");
  return data;
}
function pilotRows(prep) {
  return [...localReports.values()]
    .filter(
      (r) =>
        (!prep || r.state === "done") &&
        (!keyword || r.title.includes(keyword)),
    )
    .map((r) => {
      const done = r.state === "done";
      const label = done
        ? "已完成"
        : r.state === "failed"
          ? "未完成"
          : r.percent + "%";
      return (
        '<div class="record-row local-record"><div class="grow"><h3>' +
        escapeHTML(r.title) +
        "</h3><p>" +
        r.time +
        " · " +
        sourceName(r) +
        " · " +
        label +
        " · " +
        (done ? "24 小时内可回看" : escapeHTML(r.message)) +
        '</p></div><div class="actions">' +
        (done
          ? (prep ? "" : btn("prep:" + r.id, "面谈准备")) +
            btn(
              (prep ? "prep:" : "record:") + r.id,
              prep ? "查看准备单" : "查看报告",
              "text",
            )
          : "") +
        btn("clearLocal:" + r.id, I("trash-2", 17), "icon", "删除任务") +
        "</div></div>"
      );
    })
    .join("");
}
function pilotRecord(j) {
  return {
    ...j,
    real: true,
    time: new Date(j.at).toLocaleString("zh-CN", {
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}
let syncing = false,
  firstSync = true,
  lastJobs = "";
async function syncJobs() {
  if (syncing) return;
  syncing = true;
  try {
    const res = await api("jobs");
    if (pilotUser && pilotUser !== res.owner) {
      location.replace("/");
      return;
    }
    pilotUser = res.owner;
    pilotModel = res.ai;
    const signature = JSON.stringify(res.jobs);
    if (!firstSync && signature === lastJobs) return;
    lastJobs = signature;
    const current = new Map(localReports);
    localReports.clear();
    for (const j of res.jobs) {
      const r = pilotRecord(j);
      if (current.get(j.id)?.data) r.data = current.get(j.id).data;
      localReports.set(j.id, r);
    }
    if (firstSync) {
      firstSync = false;
      if (location.hash) restore();
      else home();
    } else if (active?.real && !localReports.has(active.id)) {
      home();
      toast("任务已清除或已过期");
    } else refreshRows();
  } catch {
    if (firstSync)
      main.innerHTML =
        '<div class="empty">无法加载任务。' +
        btn("loadJobs", "重新连接") +
        "</div>";
  } finally {
    syncing = false;
  }
}
function refreshRows() {
  if (active) return;
  if ($("#localRows")) $("#localRows").innerHTML = localRows();
  else if ($("#rows")) listRows();
}
async function pilotOpen(id, t) {
  const entry = localReports.get(id);
  if (!entry || entry.state !== "done") return;
  try {
    const job = await api("jobs/" + id);
    if (!job.data || !localReports.has(id)) throw Error("报告已失效。");
    localReports.get(id).data = job.data;
    openRecord(id, t);
  } catch (e) {
    toast(e.message);
    if (!main.innerHTML) home();
    syncJobs();
  }
}
function pilotInput() {
  modal(
    "添加企业资料",
    "<p>本次内测仅根据你提供的资料分析。暂未开放输入名称后实时查询企业。</p>" +
      btn("file", "添加企查查 PDF", "primary full") +
      btn("link", "添加水母链接", "btn full") +
      btn("history", "查看已生成的报告", "text full"),
  );
}
async function pilotRead(onlyPDF, kind) {
  const form = new FormData(),
    ctl = (reading = new AbortController());
  form.set("auth", "yes");
  if (attach.file) form.set("file", attach.file);
  if (attach.link && !onlyPDF) form.set("link", attach.link);
  const question = $("#query")?.value.trim() || "";
  modal(
    "正在核对资料",
    '<div class="progress"><div class="track"><div id="percent" style="width:3%"></div></div><p id="readStep">正在提交授权资料</p></div><p>任务受理后可在预调记录查看进度。</p>' +
      btn("close", "返回工作台", "btn full"),
  );
  try {
    let j = await api(
      "jobs",
      "POST",
      form,
      { "Idempotency-Key": crypto.randomUUID() },
      ctl.signal,
    );
    while (j.state === "queued" || j.state === "running") {
      if (ctl.signal.aborted) return;
      $("#readStep").textContent = j.message;
      $("#percent").style.width = Math.max(3, j.percent) + "%";
      await new Promise((r) => setTimeout(r, 1050));
      j = await api("jobs/" + j.id, "GET", null, {}, ctl.signal);
    }
    if (ctl.signal.aborted) return;
    if (j.state !== "done" || !j.data) {
      modal(
        "本次未生成报告",
        "<p>" +
          escapeHTML(j.message) +
          "</p>" +
          (j.fallback
            ? btn("pdfOnly", "仅用已提交的 PDF 继续", "btn full")
            : "") +
          btn("close", "返回修改", "primary full"),
      );
      return;
    }
    const rec = pilotRecord(j);
    localReports.set(rec.id, rec);
    attach = null;
    reading = null;
    openRecord(rec.id, kind === "meet" ? "prep" : "summary");
    if (kind !== "report" && kind !== "meet") {
      if (pilotModel) pilotAsk(question);
      else localAnswer(rec, kind, model);
    }
  } catch (e) {
    if (!ctl.signal.aborted)
      modal(
        "暂未完成",
        "<p>" +
          escapeHTML(e.message) +
          "</p>" +
          btn("history", "查看预调记录", "primary full"),
      );
  } finally {
    if (reading === ctl) reading = null;
    syncJobs();
  }
}
function pilotAsk(q = "") {
  modal(
    "AI 研判与追问",
    "<p>" +
      model.c.name +
      ' · 仅根据本次资料</p><textarea maxlength="600" aria-label="分析问题" id="aiQuestion"></textarea><label><input type="checkbox" id="aiConsent"><span>同意把问题、汇总指标和 PDF 栏目线索发送给 ' +
      escapeHTML(pilotModel) +
      "。不发送原文件和水母链接。请勿在问题中填写姓名、证件号等敏感信息。</span></label>" +
      btn("analyze", "开始 AI 分析", "primary full") +
      btn("tab:sources", "先核对原始依据", "text full"),
    "pilot-ai",
  );
  $("#aiQuestion").value =
    q || "面谈时优先核实什么？请根据现有材料列出追问和需要补充的证据。";
  const submit = dialog.querySelector("[data-a=analyze]");
  submit.disabled = true;
  $("#aiConsent").onchange = () => (submit.disabled = !$("#aiConsent").checked);
}
Object.assign(act, {
  loadJobs: syncJobs,
  profile: () =>
    modal(
      "内测账号 " + String(pilotUser).padStart(3, "0"),
      "<p>请保管好个人邀请码。退出后需重新输入邀请码登录。</p>" +
        btn("logout", "退出登录", "primary full"),
    ),
  logout: async () => {
    try {
      await api("logout", "POST");
      location.replace("/");
    } catch {
      toast("退出失败，请重试");
    }
  },
  about: () =>
    modal(
      "邀请内测",
      "<p>获得授权后再提交企业资料。服务器临时保存排队中的原文件与链接，解析结束后清除。提取内容与报告保留至提交后 24 小时，可提前删除。已下载的副本由你自行管理。</p><p>数字按规则核算，AI 追问需另行授权。结果仅供面谈准备，请回查原件。</p>",
    ),
  help: () =>
    modal(
      "如何使用",
      "<p>上传不超过 20 MB 的文字版企查查 PDF 或填写水母分享链接。选择目的，确认授权后等待报告。任务排队时可以离开页面。</p><p>报告内点击「追问」可选择 AI 分析。工作台示例均为虚构，不会查询真实企业。</p>",
    ),
  clearLocal: (id) =>
    modal(
      "删除这份任务？",
      "<p>停止处理，并清除服务器中的资料和报告。下载副本不受影响。</p>" +
        btn("eraseLocal:" + id, "确认删除", "primary full"),
    ),
  eraseLocal: async (id) => {
    try {
      await api("jobs/" + id, "DELETE");
      localReports.delete(id);
      close();
      refreshRows();
      toast("任务已删除");
      syncJobs();
    } catch (e) {
      close();
      toast(e.message);
      syncJobs();
    }
  },
  analyze: async () => {
    const question = $("#aiQuestion").value.trim(),
      id = active.id;
    if (!question || !$("#aiConsent").checked)
      return toast("请输入问题并确认授权");
    const ctl = (reading = new AbortController());
    modal("AI 正在核对依据", "<p>正在整理可核实的事实和面谈问题…</p>");
    try {
      const out = await api(
        "jobs/" + id + "/ai",
        "POST",
        { question, consent: true },
        {},
        ctl.signal,
      );
      if (ctl.signal.aborted || active?.id !== id) return;
      modal(
        "AI 面谈建议",
        "<p>" +
          escapeHTML(out.answer) +
          '</p><div class="sources">' +
          out.sources
            .map(
              (x) =>
                "<p>" +
                escapeHTML(x.source) +
                " · " +
                escapeHTML(x.text) +
                "</p>",
            )
            .join("") +
          "</div><h3>建议追问</h3>" +
          out.questions.map((x) => "<p>" + escapeHTML(x) + "</p>").join("") +
          '<p class="fine">AI 建议仅供面谈准备，不代表实时查询或授信结论。</p>' +
          btn("ask", "继续提问", "btn full") +
          btn("tab:sources", "核对依据", "primary full"),
        "pilot-ai",
      );
    } catch (e) {
      if (!ctl.signal.aborted)
        modal(
          "未能生成分析",
          "<p>" +
            escapeHTML(e.message) +
            "</p>" +
            btn("ask", "返回追问", "btn full"),
        );
    } finally {
      if (reading === ctl) reading = null;
    }
  },
});
for (const name of ["copy", "html", "print", "export"]) {
  const original = act[name];
  act[name] = async (...args) => {
    if (!active?.real) return original(...args);
    const id = active.id;
    try {
      await api("jobs/" + id);
      if (active?.id === id) original(...args);
    } catch (e) {
      home();
      toast(e.message);
      syncJobs();
    }
  };
}
syncJobs();
setInterval(() => {
  if (!document.hidden) syncJobs();
}, 7000);
window.addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) syncJobs();
});
