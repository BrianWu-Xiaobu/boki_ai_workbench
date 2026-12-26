const { fork } = require("node:child_process");
const { DAY } = require("./store.cjs");
const path = require("node:path");
function queue(store, parallel = 2) {
  const { get, run } = store;
  const active = new Map();
  let closed = false;
  // Replaying a remote link after an interruption requires fresh user consent.
  run(
    "UPDATE jobs SET state='failed',message='服务重启中断了本次分析，请重新提交。',pdf=NULL,link=NULL WHERE state='running'",
  );
  function pump() {
    if (closed) return;
    while (active.size < parallel) {
      const job = get(
        "SELECT id,pdf,link FROM jobs WHERE state='queued' AND at>? ORDER BY at LIMIT 1",
        Date.now() - DAY,
      );
      if (!job) break;
      const id = job.id;
      run("UPDATE jobs SET state='running',message='开始读取' WHERE id=?", id);
      const env = {};
      for (const key of [
        "PATH",
        "LANG",
        "HOME",
        "TMPDIR",
        "PLAYWRIGHT_BROWSERS_PATH",
        "TZ",
      ])
        if (process.env[key]) env[key] = process.env[key];
      const child = fork(path.join(__dirname, "parse.cjs"), [], {
        env,
        serialization: "advanced",
        detached: true,
        stdio: ["ignore", "ignore", "ignore", "ipc"],
        execArgv: ["--max-old-space-size=512"],
      });
      const timer = setTimeout(
        () =>
          finish({
            error: "读取超时，请重试或仅用 PDF。",
            fallback: !!(job.pdf && job.link),
          }),
        140000,
      );
      function finish({
        error = "读取中断，请重新提交。",
        data,
        fallback = false,
      } = {}) {
        if (!active.delete(id)) return;
        clearTimeout(timer);
        if (child.pid) {
          try {
            process.kill(-child.pid, "SIGKILL");
          } catch {}
        }
        if (!closed) {
          run(
            "UPDATE jobs SET pdf=NULL,link=NULL,result=?,state=?,message=?,percent=?,title=?,fallback=? WHERE id=? AND state='running'",
            data ? JSON.stringify(data) : null,
            data ? "done" : "failed",
            data ? "已完成" : error,
            data ? 100 : 0,
            data?.name || "资料分析失败",
            Number(fallback),
            id,
          );
          setImmediate(pump);
        }
      }
      active.set(id, finish);
      child.on("error", () => finish());
      child.on("exit", () => finish());
      child.on("message", (m) => {
        if (!active.has(id)) return;
        if (m.data || m.error) finish(m);
        else
          run(
            "UPDATE jobs SET percent=max(percent,?),message=? WHERE id=?",
            m.percent,
            m.message,
            id,
          );
      });
      child.send({ bytes: job.pdf, link: job.link }, (err) => {
        if (err) finish();
      });
    }
  }
  pump();
  return {
    pump,
    cancel: (id) => active.get(id)?.(),
    close() {
      closed = true;
      for (const stop of active.values()) stop();
    },
  };
}
module.exports = { queue };
