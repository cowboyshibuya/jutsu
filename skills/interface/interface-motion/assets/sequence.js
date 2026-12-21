// Run in the document head before the first paint. Include only on the landing page.
(() => {
  if (location.hash || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const key = document.currentScript?.dataset.key || "jutsuIntro";
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    document.documentElement.classList.add("jutsu-sequence");
  } catch {
    // When storage is blocked, leave content at rest.
  }
})();
