const { test } = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path"),
  net = require("node:net");
const { once } = require("node:events");
const { randomUUID } = require("node:crypto");
const { chromium } = require("playwright");
const { createPilot } = require("./server.cjs");
const { storage, DAY } = require("./store.cjs");
const { analyze, validate, evidence } = require("./ai.cjs");
const ai = {
  url: "https://test.invalid/v1/chat/completions",
  key: "FAKE_TEST_ONLY",
  model: "test-model",
};
const answer = {
  answer: "请核对记录与最新进展。",
  questions: ["是否有对应的结案材料？"],
  refs: ["E1"],
};
const response = () =>
  Response.json({
    choices: [{ message: { content: JSON.stringify(answer) } }],
  });
const admin = (dir, ...args) =>
  execFileSync(process.execPath, [path.join(__dirname, "admin.cjs"), ...args], {
    env: { ...process.env, BOKI_DATA: dir },
    encoding: "utf8",
  });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "boki-pilot-test-"));
  const codes = admin(dir, "issue", "100")
    .trim()
    .split("\n")
    .slice(1)
    .map((x) => x.split(",")[1]);
  const probe = net.createServer().listen(0, "127.0.0.1");
  await once(probe, "listening");
  const port = probe.address().port;
  await new Promise((r) => probe.close(r));
  const origin = "http://127.0.0.1:" + port;
  const messages = [];
  let srv;
  const start = async () => {
    srv = createPilot({
      dir,
      origin,
      ai,
      transport: async (url, options) => {
        messages.push(options.body);
        return response();
      },
    });
    srv.listen(port, "127.0.0.1");
    await once(srv, "listening");
  };
  const stop = async () => {
    srv.close();
    srv.closeAllConnections();
    await once(srv, "close");
  };
  await start();
  t.after(async () => {
    if (srv.listening) await stop();
    fs.rmSync(dir, { recursive: true, force: true });
  });
  const call = (url, cookie = "", method = "GET", body, headers = {}) =>
    fetch(origin + "/api/" + url, {
      method,
      body,
      headers: {
        Connection: "close",
        Origin: origin,
        Cookie: cookie,
        "X-Boki": "pilot",
        ...headers,
      },
    });
  const login = async (code) => {
    const r = await call("login", "", "POST", JSON.stringify({ code }));
    assert.equal(r.status, 200);
    const cookie = r.headers.get("set-cookie");
    assert.match(cookie, /HttpOnly/);
    return cookie.split(";")[0];
  };
  return { dir, codes, origin, call, login, stop, start, messages };
}
test("100 个邀请码、账号隔离、注销及停用、过期、重启恢复", async (t) => {
  const { dir, codes, call, login, stop, start } = await fixture(t);
  assert.equal(new Set(codes).size, 100);
  assert.equal((await call("jobs")).status, 401);
  const cookies = await Promise.all(codes.map(login));
  const lists = await Promise.all(
    cookies.map(async (c) => (await call("jobs", c)).json()),
  );
  assert.equal(new Set(lists.map((x) => x.owner)).size, 100);
  assert(lists.every((l) => l.jobs.length === 0));
  const [a, b] = cookies;
  assert.equal(
    (
      await call("jobs", a, "POST", null, {
        Origin: "https://different.invalid",
      })
    ).status,
    403,
  );
  const store = storage(dir),
    id = randomUUID();
  const put = (id, state, at) =>
    store.run(
      "INSERT INTO jobs (id,owner,at,state,mode,result,request) VALUES(?,1,?,?,?, ?,?)",
      id,
      at,
      state,
      "pdf",
      JSON.stringify({ name: "测" }),
      id,
    );
  put(id, "done", Date.now());
  put(randomUUID(), "done", Date.now() - DAY - 2);
  const interrupted = randomUUID();
  put(interrupted, "running", Date.now());
  store.db.close();
  await stop();
  await start();
  const after = await (await call("jobs", a)).json();
  assert.equal(after.jobs.length, 2);
  assert.equal(after.jobs.find((j) => j.id === interrupted).state, "failed");
  assert.equal((await (await call("jobs/" + id, a)).json()).data.name, "测");
  assert.equal((await (await call("jobs", b)).json()).jobs.length, 0);
  for (const [op, ext] of [
    ["GET", ""],
    ["DELETE", ""],
    ["POST", "/ai"],
  ])
    assert.equal((await call("jobs/" + id + ext, b, op)).status, 404);
  assert.equal((await call("jobs/" + id, a, "DELETE")).status, 200);
  assert.equal((await call("jobs/" + id, a)).status, 404);
  await call("logout", a, "POST");
  assert.equal((await call("jobs", a)).status, 401);
  admin(dir, "disable", "2");
  assert.equal((await call("jobs", b)).status, 401);
  assert.equal(
    (await call("login", "", "POST", JSON.stringify({ code: codes[1] })))
      .status,
    401,
  );
});
test("上传授权、限额、重复提交、无效输入与失败清理", async (t) => {
  const { dir, codes, login, call } = await fixture(t);
  const c = await login(codes[0]);
  const form = new FormData(),
    key = { "Idempotency-Key": randomUUID() };
  form.set("link", "https://example.invalid");
  const upload = () => call("jobs", c, "POST", form, key);
  assert.equal((await upload()).status, 400);
  form.set("auth", "yes");
  assert.equal((await upload()).status, 400);
  form.delete("link");
  form.set("file", new File(["invalid"], "test.pdf"));
  assert.equal((await upload()).status, 400);
  form.set("file", new File(["%PDF-not-a-document"], "test.pdf"));
  const j = await (await upload()).json();
  assert(j.id);
  assert.equal((await (await upload()).json()).id, j.id);
  let row;
  for (let i = 0; i < 100; i++) {
    row = await (await call("jobs/" + j.id, c)).json();
    if (row.state === "failed") break;
    await wait(100);
  }
  assert.equal(row.state, "failed");
  const store = storage(dir);
  assert.equal(store.get("SELECT pdf FROM jobs WHERE id=?", j.id).pdf, null);
  store.run("UPDATE usage SET count=15 WHERE kind='read'");
  store.db.close();
  key["Idempotency-Key"] = randomUUID();
  assert.equal((await upload()).status, 429);
});
test("DeepSeek 官方 指定模型使用 JSON 模式，不影响其他模型", async () => {
  const url = "https://api.deepseek.com/chat/completions";
  const model = "deepseek-flash";
  const data = { name: "测试公司", metrics: [], charts: [] };
  for (const config of [
    { ...ai, url, model },
    { ...ai, url },
    { ...ai, model },
  ]) {
    await analyze(config, data, "测试", async (_, options) => {
      const body = JSON.parse(options.body);
      const enabled = config.url === url && config.model === model;
      assert.equal(body.thinking?.type, enabled ? "disabled" : undefined);
      assert.equal(
        body.response_format?.type,
        enabled ? "json_object" : undefined,
      );
      return response();
    });
  }
});
test("DeepSeek 官方 引用错误只重试一次，仍然错误时拒绝输出", async () => {
  const config = {
    ...ai,
    url: "https://api.deepseek.com/chat/completions",
    model: "deepseek-flash",
  };
  const data = { name: "虚构企业", metrics: [], charts: [] };
  for (const recover of [true, false]) {
    let calls = 0;
    const result = analyze(config, data, "测试", async () => {
      if (++calls === 2 && recover) return response();
      const content = JSON.stringify({ ...answer, refs: ["E99"] });
      return Response.json({ choices: [{ message: { content } }] });
    });
    if (recover) assert.equal((await result).sources[0].id, "E1");
    else await assert.rejects(result, /invalid model output/);
    assert.equal(calls, 2);
  }
});
test("模型引用和数字核验，超时重试一次", async () => {
  const data = { name: "测试公司", metrics: [], charts: [] },
    facts = evidence(data);
  for (const changed of [
    { refs: ["E42"] },
    { questions: [] },
    { answer: "授信800万元" },
  ])
    assert.throws(() =>
      validate(JSON.stringify({ ...answer, ...changed }), facts),
    );
  let n = 0;
  await analyze(ai, data, "测试", async () => {
    if (!n++) throw new DOMException("timeout", "TimeoutError");
    return response();
  });
  assert.equal(n, 2);
});
test(
  "浏览器：登录、生成 PDF、刷新、AI 授权与调用、导出、删除、退出",
  { timeout: 60000 },
  async (t) => {
    const { dir, codes, origin, call, login, messages } = await fixture(t);
    const browser = await chromium.launch({ channel: "chrome" });
    t.after(() => browser.close());
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(9000);
    const errors = [];
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.log(e.message);
    });
    const click = async (a) =>
      p
        .locator(
          ((await p.locator("dialog[open]").count()) ? "dialog " : "") +
            '[data-a="' +
            a +
            '"]:visible',
        )
        .first()
        .click();
    fs.mkdirSync("shots", { recursive: true });
    await p.goto(origin);
    await p.screenshot({ path: "shots/pilot-login.png" });
    await p.fill("#code", codes[0]);
    await p.click("button[type=submit]");
    await p.waitForSelector("#query");
    await click("link");
    assert.match(await p.locator("dialog[open]").innerText(), /授权后，服务器会打开/);
    await click("close");
    const gen = await browser.newPage();
    await gen.setContent(
      '<meta charset="utf-8"><p>企查查</p><p>企业名称：青穗仪器制造有限公司</p><p>统一社会信用代码：91320500MA1234567A</p><p>行政处罚（0）</p><p>经营异常（5）</p><p>非公开详情甲</p><p>明细乙</p><p>明细丙</p><p>明细丁</p><p style="break-before:page">明细戊</p>',
    );
    const buffer = await gen.pdf({ format: "A4" });
    await p.setInputFiles("#pdf", {
      name: "青穗.pdf",
      mimeType: "application/pdf",
      buffer,
    });
    await p.waitForSelector('[data-a="drop:file"]');
    await p.fill("#query", "能贷到500万吗？用于采购，期限一年");
    await click("send");
    await p
      .getByText(/还款来源是什么/)
      .first()
      .waitFor();
    await click("close");
    await p.fill("#query", "");
    await click("send");
    await click("localScope");
    await click("use:report");
    await p.check("#authorized");
    await click("readDocs");
    const frame = p.frameLocator("#reference");
    await frame.locator("h1").waitFor();
    assert.match(await frame.locator("body").textContent(), /明细戊/);
    const id = p.url().split("/").at(-2);
    await p.reload();
    await frame.locator("h1").waitFor();
    assert.match(await frame.locator("body").textContent(), /青穗/);
    const store = storage(dir);
    const row = store.get("SELECT pdf,link FROM jobs WHERE id=?", id);
    store.db.close();
    assert.equal(row.pdf, null);
    assert.equal(row.link, null);
    const other = await login(codes[1]);
    assert.equal((await call("jobs/" + id, other)).status, 404);
    const own = await login(codes[0]);
    assert.equal(
      (
        await call(
          "jobs/" + id + "/ai",
          own,
          "POST",
          JSON.stringify({ question: "测试" }),
        )
      ).status,
      400,
    );
    await click("ask");
    assert(await p.isDisabled("[data-a=analyze]"));
    assert.equal(messages.length, 0);
    await p.check("#aiConsent");
    await click("analyze");
    await p.getByText(answer.answer).waitFor();
    assert.equal(messages.length, 1);
    assert(!/青穗|非公开|91320500|FAKE_TEST_ONLY/.test(messages[0]));
    await p.screenshot({ path: "shots/pilot-ai.png" });
    await click("close");
    await click("export");
    const [dl] = await Promise.all([p.waitForEvent("download"), click("html")]);
    assert.match(fs.readFileSync(await dl.path(), "utf8"), /明细戊/);
    await dl.delete();
    await click("back");
    await p.locator(".local-record").waitFor();
    await p.screenshot({ path: "shots/pilot-home.png" });
    await click("clearLocal:" + id);
    await click("eraseLocal:" + id);
    await p.locator(".local-record").waitFor({ state: "detached" });
    assert.equal((await call("jobs/" + id, own)).status, 404);
    await click("profile");
    await click("logout");
    await p.waitForSelector("#code");
    assert.deepEqual(errors, []);
  },
);
