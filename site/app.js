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
    if (button.dataset.copied) return;
    const label = button.textContent;
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      window.prompt("Copy this text", value);
      return;
    }
    function feedback(done) {
      if (button.children.length) {
        button.firstElementChild.hidden = done;
        button.lastElementChild.hidden = !done;
      } else button.textContent = done ? "Copied" : label;
    }
    button.dataset.copied = "true";
    feedback(true);
    setTimeout(() => {
      feedback(false);
      delete button.dataset.copied;
    }, 1500);
  };
}
document
  .querySelectorAll(".copy")
  .forEach((button) => copy(button, button.closest(".snippet,.command").querySelector("code").textContent));
const agents = document.querySelectorAll("[data-agent]");
agents.forEach(
  (button) =>
    (button.onclick = () => {
      $(".installer").classList.add("changed");
      for (const item of agents) {
        item.setAttribute("aria-pressed", String(item === button));
        document.getElementById(item.dataset.agent).hidden = item !== button;
      }
    }),
);
if ($("#side")) {
  copy(
    $("#ask"),
    "Read " +
      $("link[rel=canonical]").href +
      " and explain how to use this part of Jutsu in my project. Ask about my stack before suggesting changes.",
  );
  const side = $("#side"),
    toggle = $("#toggle"),
    dialog = $("dialog"),
    input = $("dialog input"),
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

const choices = document.querySelectorAll("[data-skill]");
for (const choice of choices) {
  choice.onclick = () => {
    $(".timeline").classList.add("changed");
    for (const button of choices) button.setAttribute("aria-pressed", String(button === choice));
    for (const item of document.querySelectorAll("[data-example]"))
      item.hidden = item.dataset.example !== choice.dataset.skill;
  };
}

// Enhance the Markdown task list only on the review guide.
const review = document.querySelector('[data-guide="interface-cheat-sheet"]');
if (review) {
  const checks = [...review.querySelectorAll('li > input[type="checkbox"]')];
  const storageKey = "jutsu:review:v1";
  let saved = "";
  try {
    saved = sessionStorage.getItem(storageKey) || "";
  } catch {}
  checks.forEach((box, index) => {
    const row = box.parentElement;
    const label = document.createElement("label");
    const text = document.createElement("span");
    box.disabled = false;
    box.checked = saved[index] === "1";
    box.remove();
    text.append(...row.childNodes);
    label.append(box, text);
    row.append(label);
    row.parentElement.classList.add("review-list");
  });
  const bar = document.createElement("div");
  bar.className = "review-progress";
  const progress = document.createElement("output");
  const reset = document.createElement("button");
  reset.textContent = "Reset checklist";
  bar.append(progress, reset);
  review.querySelector(".review-list").previousElementSibling.before(bar);
  function updateReview() {
    const total = checks.filter((box) => box.checked).length;
    progress.textContent = total + " of " + checks.length + " reviewed";
    reset.disabled = !total;
    try {
      sessionStorage.setItem(storageKey, checks.map((box) => Number(box.checked)).join(""));
    } catch {}
  }
  review.addEventListener("change", updateReview);
  reset.onclick = () => {
    checks.forEach((box) => (box.checked = false));
    checks[0].focus();
    updateReview();
  };
  updateReview();
}
