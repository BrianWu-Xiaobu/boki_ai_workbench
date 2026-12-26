document.querySelector("#signin").onsubmit = async (event) => {
  event.preventDefault();
  const submit = event.target.querySelector("button"),
    error = document.querySelector("#error");
  submit.disabled = true;
  error.textContent = "";
  try {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Boki": "pilot" },
      body: JSON.stringify({ code: document.querySelector("#code").value }),
    });
    if (res.ok) location.replace("/");
    else error.textContent = (await res.json()).error;
  } catch {
    error.textContent = "连接失败，请稍后再试。";
  } finally {
    submit.disabled = false;
  }
};
