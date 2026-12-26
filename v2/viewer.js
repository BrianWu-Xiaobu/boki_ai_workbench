// The reference renderer owns its own document, including its responsive and print CSS.
function sampleReport(r, m) {
  const input = structuredClone(sampleInput);
  const { c, water, pdf, stake, shares, evidence } = m;
  const [basic, tax, invoice, parties] = input.tabs;
  const name = c.name + "（虚构）";
  basic.fields[1][1] = name;
  if (!water) input.tabs = [];
  else if (r.co !== 0) {
    basic.fields = [
      ["企业名称", name],
      ["报告创建时间", c.date],
      ["行业分类", c.industry],
    ];
    basic.tables = [
      [
        ["股东名称", "参股比例"],
        ["示例股东甲", stake + "%"],
        ["示例股东乙", 100 - stake + "%"],
      ],
    ];
    tax.tables = [];
    invoice.tables = [];
    tax.fields = [
      [
        "资产金额（去年年报）(元)",
        evidence.C02.rows[0][1].replace(/[^0-9.]/g, ""),
      ],
      ["负债率（去年年报）", evidence.C02.rows[1][1]],
      ["纳税信用等级", "A"],
      ...evidence.F07.rows.map((row) => ["营业净利率（去年年报）", row[1]]),
    ];
    invoice.fields = [
      ["近12个月开票金额(元)", evidence.F05.rows[0][1].replace(/[^0-9.]/g, "")],
      ["近12月开票环比增长率", evidence.F05.rows[1][1]],
      ["近12个月红冲金额占比", evidence.F04.rows[0][1]],
    ];
    parties.tables = [
      [
        ["排名", "供应商名称", "金额占比(%)"],
        ["1", "示例供应商 A", evidence.F06.rows[0][1]],
      ],
      [
        ["排名", "客户名称", "销售额(元)", "金额占比(%)"],
        ...evidence.C01.rows.map((row) => row.map(String)),
      ],
    ];
  }
  if (pdf)
    input.pdf = {
      name,
      namePage: 1,
      count: 12,
      date: "2026-11-20",
      extracts: [
        {
          page: 6,
          topic: "股权与治理",
          text:
            "股东信息　示例股东甲 " +
            stake +
            "%，示例股东乙 " +
            (100 - stake) +
            "%",
        },
        {
          page: 12,
          topic: "司法与执行",
          text: "被执行人（1）　旧报告记录，最新进展待核对。",
        },
      ],
    };
  const d = originalBuild(input);
  d.questions = m.questions.map((q) => ({
    theme: q.title,
    target: roles[q.role],
    q: q.ask,
    basis: q.fact,
  }));
  return d;
}
function reportHTML(d, kind = "offline") {
  const content = renderReport(d, kind);
  return (
    '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>企业预调报告' +
    (d.sample ? " · 虚构示例" : "") +
    "</title><style>" +
    originalCSS +
    "</style><body><main>" +
    content +
    "</main></body></html>"
  );
}
function renderOriginal() {
  const d = model.original;
  document.body.classList.add("reference");
  main.innerHTML = `<iframe title="企业预调报告" id="reference"></iframe><div class="reference-actions">
 ${btn("back", I("arrow-left", 15) + "返回")}${btn("ask", I("message-circle-more", 15) + (pilot && active.real && pilotModel ? "AI 追问" : "追问"))}
 ${btn("tab:prep", "面谈准备单")}${btn("export", I("download", 15) + "导出")}</div>`;
  const frame = $("#reference");
  frame.onload = () => {
    const doc = frame.contentDocument;
    if (!doc?.querySelector(".lx")) return;
    doc.querySelectorAll(".links a").forEach(
      (a) =>
        (a.onclick = (e) => {
          e.preventDefault();
          doc.querySelector(a.hash)?.scrollIntoView({ behavior: "smooth" });
        }),
    );
    const cp = doc.querySelector("#copy");
    if (cp)
      cp.onclick = () => {
        role = "all";
        sheet = "outline";
        copy("current");
      };
    const cards = doc.querySelectorAll("#findings .card");
    const ids = ["F05", "C01", "F06", "C02", "F07", "J01", "F04"];
    cards.forEach((card, i) => {
      const id = ids[i];
      if (!model.evidence[id]) return;
      const hit = card.querySelector(".big,.claim");
      if (!hit) return;
      hit.setAttribute("role", "button");
      hit.setAttribute("tabindex", "0");
      hit.style.cursor = "pointer";
      hit.title = "查看原始依据";
      hit.onclick = () => showEvidence(id);
      hit.onkeydown = (e) => {
        if (["Enter", " "].includes(e.key)) {
          e.preventDefault();
          hit.click();
        }
      };
    });
    if (model.sum !== null) {
      const badge = [...doc.querySelectorAll(".verdict span")].find((s) =>
        s.textContent.includes("前三大客户"),
      );
      if (badge) {
        badge.style.cursor = "pointer";
        badge.title = "查看原始依据";
        badge.onclick = () => showEvidence("C01");
      }
    }
  };
  frame.srcdoc = reportHTML(d, false);
}
function printOriginal() {
  const f = $("#reference");
  if (!f) return;
  const doc = f.contentDocument;
  const closed = Array.from(doc.querySelectorAll("details:not([open])"));
  closed.forEach((e) => (e.open = true));
  f.contentWindow.onafterprint = () => closed.forEach((e) => (e.open = false));
  f.contentWindow.print();
}
