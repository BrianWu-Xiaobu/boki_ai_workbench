const http = require("node:http"),
  fs = require("node:fs"),
  path = require("node:path");
const {
  pdf,
  water,
  InputError,
  fail,
  validateLink,
} = require("./lib/sources.cjs");
const { build } = require("./lib/report.cjs");
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
};
function createServer(readWater = water) {
  let running = 0;
  return http.createServer(async (req, res) => {
    const host = req.headers.host,
      port = req.socket.localPort;
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'self'",
    );
    const stop = (status, error) => {
      res.writeHead(status, {
        "Content-Type": "application/json; charset=utf-8",
      });
      res.end(JSON.stringify({ error }));
    };
    if (!["127.0.0.1:" + port, "localhost:" + port].includes(host))
      return stop(403, "只允许本机访问");
    if (req.url === "/api/read" && req.method === "POST") {
      if (
        req.headers.origin !== "http://" + host ||
        req.headers["x-boki"] !== "local" ||
        !/^multipart\/form-data;/.test(req.headers["content-type"] || "")
      )
        return stop(403, "仅允许本机工作台提交");
      if (running >= 2) return stop(429, "已有两个任务正在分析，请稍后再试。");
      const abort = new AbortController();
      res.on("close", () => abort.abort());
      running++;
      let fallback = false;
      try {
        let chunks = [],
          n = 0;
        for await (const buf of req) {
          n += buf.length;
          if (n > 21 * 1024 * 1024) return stop(413, "请提交 20 MB 内的文件。");
          chunks.push(buf);
        }
        const form = await new Response(Buffer.concat(chunks), {
          headers: { "Content-Type": req.headers["content-type"] },
        }).formData();
        if (form.get("auth") !== "yes") fail("请先确认企业授权。");
        const file = form.get("file"),
          link = String(form.get("link") || "").trim();
        if (!file && !link) fail("请先提交企查查 PDF 或水母报告链接。");
        if (link) validateLink(link);
        res.writeHead(200, {
          "Content-Type": "application/x-ndjson; charset=utf-8",
        });
        const emit = (x) => {
          if (!abort.signal.aborted) res.write(JSON.stringify(x) + "\n");
        };
        const progress = (percent, message) => emit({ percent, message });
        const input = { only: !link };
        if (file) {
          progress(8, "逐页读取企查查 PDF");
          input.pdf = await pdf(file, progress, abort.signal);
        }
        if (abort.signal.aborted) return;
        if (link) {
          progress(16, "打开已授权的水母报告");
          fallback = !!input.pdf;
          input.tabs = await readWater(link, progress, abort.signal);
          fallback = false;
        }
        if (abort.signal.aborted) return;
        progress(86, "核对企业名称、信用代码及原始字段");
        const data = build(input);
        emit({ data });
        res.end();
      } catch (e) {
        if (abort.signal.aborted) return;
        const error =
          e instanceof InputError
            ? e.message
            : "资料读取失败，请检查文件和本机 Chrome。";
        if (!res.headersSent) stop(400, error);
        else res.end(JSON.stringify({ error, fallback }) + "\n");
      } finally {
        running--;
      }
      return;
    }
    let file;
    try {
      file =
        new URL(req.url, "http://localhost").pathname.slice(1) || "index.html";
    } catch {
      return stop(400, "请求无效");
    }
    if (
      !/^(?:assets\/|shots\/)?[a-zA-Z0-9_.-]+$/.test(file) ||
      !types[path.extname(file)] ||
      !["GET", "HEAD"].includes(req.method)
    )
      return stop(404, "未找到资源");
    fs.readFile(path.join(__dirname, file), (e, b) => {
      if (e) return stop(404, "未找到资源");
      res.writeHead(200, {
        "Content-Type": types[path.extname(file)],
        "Cache-Control": file.endsWith("woff2") ? "max-age=3600" : "no-store",
      });
      res.end(b);
    });
  });
}
module.exports = { createServer };
if (require.main === module)
  createServer().listen(
    Number(process.env.PORT) || 4173,
    "127.0.0.1",
    function () {
      console.log("BOKI at http://127.0.0.1:" + this.address().port);
    },
  );
