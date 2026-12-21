const $ = (s) => document.querySelector(s);
const root = document.documentElement;
$("#theme").onclick = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try {
    localStorage.jutsuTheme = root.dataset.theme;
  } catch {}
};
function copy(button, value) {
  button.onclick = async () => {
    if (button.textContent === "Copied") return;
    const label = button.textContent;
    try {
      await navigator.clipboard.writeText(value);
      button.textContent = "Copied";
    } catch {
      window.prompt("Copy this text", value);
      return;
    }
    setTimeout(() => (button.textContent = label), 1500);
  };
}
if ($("#side")) {
  document.querySelectorAll("pre").forEach((el) => {
    const button = document.createElement("button");
    button.textContent = el.querySelector(".language-text") ? "Copy prompt" : "Copy";
    copy(button, el.textContent.trim());
    el.append(button);
  });
  copy(
    $("#ask"),
    "Read " +
      $("link[rel=canonical]").href +
      " and explain how to use this part of Jutsu in my project. Ask about my stack before suggesting changes.",
  );
  const side = $("#side"),
    toggle = $("#toggle"),
    dialog = $("dialog"),
    input = $("input"),
    results = $("#results");
  function drawer(open) {
    side.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open);
    $(".frame main").inert = open;
  }
  toggle.onclick = () => drawer(!side.classList.contains("open"));
  const current = side.querySelector("[aria-current]");
  if (current.offsetTop > side.clientHeight - 70) side.scrollTop = current.offsetTop - 130;
  matchMedia("(max-width:760px)").onchange = () => drawer(false);
  let pages, loading;
  function list() {
    const q = input.value.toLowerCase().trim();
    const rank = (x) =>
      x.name.toLowerCase().includes(q)
        ? 0
        : x.group.toLowerCase().includes(q)
          ? 1
          : x.terms.includes(q)
            ? 2
            : 3;
    const matches = pages.filter((x) => rank(x) < 3).sort((a, b) => rank(a) - rank(b));
    results.replaceChildren();
    for (const page of matches) {
      const a = document.createElement("a"),
        small = document.createElement("small");
      a.href = page.href;
      a.textContent = page.name;
      small.textContent = page.group;
      a.append(small);
      results.append(a);
    }
    if (!matches.length) results.textContent = "No matching pages";
    results.scrollTop = 0;
  }
  async function search() {
    drawer(false);
    dialog.showModal();
    input.value = "";
    input.focus();
    try {
      loading ??= fetch("/search.json").then((response) => response.json());
      pages = await loading;
      list();
    } catch {
      loading = null;
      results.textContent = "Search unavailable. Browse the documentation menu.";
    }
  }
  input.oninput = () => {
    if (pages) list();
  };
  input.onkeydown = async (e) => {
    if (["Enter", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      if (!pages) await loading?.catch(() => {});
      if (!dialog.open) return;
      const a = results.querySelector("a");
      if (a) e.key === "Enter" ? a.click() : a.focus();
    }
  };
  results.onkeydown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      e.target.nextElementSibling?.focus();
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      (e.target.previousElementSibling || input).focus();
    }
  };
  document.querySelectorAll(".find").forEach((b) => (b.onclick = search));
  if (!navigator.platform.includes("Mac")) $("kbd").textContent = "Ctrl K";
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || dialog.open) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      search();
    }
    if (e.key === "Escape" && side.classList.contains("open")) {
      drawer(false);
      toggle.focus();
    }
  });
  const links = [...document.querySelectorAll("aside a")];
  function track() {
    const last = window.innerHeight + scrollY >= document.body.scrollHeight - 2;
    const active = last
      ? links.at(-1)
      : links.findLast((a) => document.getElementById(a.hash.slice(1)).getBoundingClientRect().top <= 135) ||
        links[0];
    links.forEach((a) => a.classList.toggle("active", a === active));
  }
  addEventListener("scroll", track, { passive: true });
  track();
}
