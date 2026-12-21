import { createHash } from "node:crypto";
import { readFileSync as read, writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { marked } from "marked";
import { url, repo, description, guides, prompt, examples, install, tasks } from "./content.mjs";

import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const src = (p) => read("../" + p, "utf8");
const esc = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
const text = (s) =>
  s
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const manifest = JSON.parse(src(".claude-plugin/marketplace.json"));
const groups = manifest.plugins;
const skills = groups.flatMap((g) =>
  g.skills.map((path) => ({ path: path.slice(2) + "/SKILL.md", id: path.split("/").pop(), group: g.name })),
);
const count = skills.length;
const link = (id) => (id ? "/docs/" + id + "/" : "/docs/");
const title = (id) => id[0].toUpperCase() + id.slice(1).replaceAll("-", " ");
const pages = guides.map(([id, name, lead, md]) => ({
  id,
  name,
  lead,
  md,
  group: id === "foundations" ? "Code" : "Overview",
}));
const filePage = (id, name, group, path, lead) => {
  const md = src(path)
    .replace(/^[\s\S]*?^# [^\n]+/m, "")
    .trim();
  pages.push({ id, name, group, path, lead, md });
};
filePage(
  "setup",
  "Machine setup",
  "Overview",
  "setup/README.md",
  "Review the configuration before merging it into your machine.",
);
for (const [id, name, lead] of [
  ["design-system", "Design system", "Build a product-owned component package."],
  ["ui", "UI registry", "Add tokens, blocks and checks to a shadcn project."],
  ["motion", "Remotion", "Run the video studio or reuse individual motion recipes."],
])
  filePage(id, name, "Code", "foundations/" + id + "/README.md", lead);
pages.splice(4, 0, {
  id: "skills",
  name: "Skills",
  group: "Overview",
  lead:
    count +
    " skills in " +
    groups.length +
    " plugin groups. Choose a task to see its prompt, examples and checks.",
  md: groups
    .map(
      (g) =>
        "## " +
        title(g.name) +
        "\n\n" +
        g.description +
        "\n\n" +
        skills
          .filter((s) => s.group === g.name)
          .map((s) => "- [" + title(s.id) + "](" + link(s.id) + ") — " + tasks[s.id])
          .join("\n"),
    )
    .join("\n\n"),
});
for (const { path, id, group } of skills) {
  if (!examples[id] || !tasks[id]) throw Error("Missing example for " + id);
  filePage(id, title(id), title(group), path, tasks[id] + ".");
  const p = pages.at(-1);
  p.md = "## Try it" + prompt(id, examples[id]) + "\n## Instructions\n\n" + p.md;
}
const order = ["Overview", "Code", "Interface", "Workflow", "Content", "Web"];
pages.sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
rmSync("dist", { recursive: true, force: true });
const put = (path, data) => {
  const file = join("dist", path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, data);
};
for (const [source, target] of [
  ["../docs/Jutsu.pdf", "Jutsu.pdf"],
  ...["inter", "geist-mono"].flatMap((font) => [
    [`node_modules/@fontsource-variable/${font}/files/${font}-latin-wght-normal.woff2`, font + ".woff2"],
    [`node_modules/@fontsource-variable/${font}/LICENSE`, font + "-license.txt"],
  ]),
])
  put(target, read(source));
// HTML revalidates immediately, but the CDN caches scripts and styles for hours.
function asset(name, extension) {
  const data = read(name + "." + extension);
  const hash = createHash("sha256").update(data).digest("hex").slice(0, 16);
  const path = `/assets/${name}.${hash}.${extension}`;
  put(path, data);
  return path;
}
const stylesheet = asset("style", "css");
const script = asset("app", "js");
const guide = src("docs/field-guide.html");
const star = guide.match(/<g id="mark">(.+?)<\/g>/)[1];
const logo = '<svg aria-hidden="true" viewBox="-130 -130 260 260" fill="currentColor">' + star + "</svg>";
put(
  "favicon.svg",
  logo.replace('aria-hidden="true"', 'xmlns="http://www.w3.org/2000/svg"').replace("currentColor", "#812c4c"),
);
const layers = ["", "setup", "foundations", "skills"];
let art = guide
  .match(/<svg id="art"[\s\S]*?<\/svg>/)[0]
  .replace('role="img"', 'role="group"')
  .replace(/<g transform="translate\(331 (\d+)\)"><use href="#sheet"\/>.*?<\/text><\/g>/g, (layer, y) => {
    const id = layers[(554 - Number(y)) / 130];
    return '<a href="' + link(id) + '" aria-label="' + (id || "Documentation") + '">' + layer + "</a>";
  })
  .replace("14 skills", count + " skills")
  .replace("4 groups", groups.length + " groups");
if (!art.includes('href="/docs/skills/"')) throw Error("Check cover layers");
const icon = (paths) =>
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  paths +
  "</svg>";
const sun = icon(
  '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
);
const github = icon(
  '<path d="M9 22v-3c-4 1-4-2-6-2m12 5v-4c0-1-.3-1.6-1-2 3.8-.4 6.5-1.8 6.5-6 0-1.6-.6-2.8-1.6-3.8.2-.8.3-2.1-.2-3.5-1.4 0-2.9.9-3.7 1.5a15 15 0 0 0-6 0C8 3.5 6.7 2.7 5.3 2.7c-.5 1.4-.4 2.7-.2 3.5C4 7.2 3.5 8.4 3.5 10c0 4.2 2.7 5.6 6.5 6-.6.5-1 1-1 2v2"/>',
);
const search = icon('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>');

const copyIcon = icon(
  '<rect x="8" y="8" width="12" height="13" rx="3"/><path d="M15.5 5V4.5A1.5 1.5 0 0 0 14 3H6a3 3 0 0 0-3 3v8a2 2 0 0 0 2 2"/>',
);
const check = icon('<path d="m5 12 4 4L19 6"/>');
const terminal = icon('<path d="m4 6 6 6-6 6m9 0h7"/>');
const bubble = icon(
  '<path d="M7 18 3 21V8a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v5a5 5 0 0 1-5 5H7Z"/><path d="M8 9h8m-8 4h5"/>',
);
const brackets = icon('<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>');
const plus = icon('<path d="M5 12h14M12 5v14"/>');
const arrow = icon('<path d="M4 12h16m-6-6 6 6-6 6"/>');
const copyButton = `<button class="copy" aria-live="polite"><span>${copyIcon}Copy</span><span hidden>${check}Copied</span></button>`;
function snippet(_, lang = "plain", code) {
  const command = code.startsWith("/plugin ");
  const isPrompt = lang === "text" && !command;
  const label = command
    ? "Claude Code"
    : isPrompt
      ? "Agent prompt"
      : { sh: "Terminal", bash: "Terminal", tsx: "TSX", json: "JSON", css: "CSS" }[lang] || "Code";
  const glyph = isPrompt ? bubble : command || label === "Terminal" ? terminal : brackets;
  if (isPrompt) {
    // Keep the canonical URL in textContent when copying the example.
    code = code.replace(/^Use the Jutsu ([\w-]+) skill \(([^)]+)\)/, (all, id, href) =>
      href === url + link(id)
        ? `Use the Jutsu <a href="${link(id)}">${id} skill</a><span hidden> (${href})</span>`
        : all,
    );
  }
  return `<pre class="snippet${isPrompt ? " prompt" : ""}"><span class="strip">${glyph}${label}${copyButton}</span><code class="language-${lang}">${code.trimEnd()}</code></pre>`;
}
const enhance = (html) =>
  html.replace(/<pre><code(?: class="language-([\w-]+)")?>([\s\S]*?)<\/code><\/pre>/g, snippet);
const installer = `<div class="installer">
<div class="install-head"><div class="switch" role="group" aria-label="Install interface skills"><button aria-pressed="true" data-agent="codex">Codex</button><button aria-pressed="false" data-agent="claude">Claude Code</button></div><a href="/docs/install/">Interface skills</a></div>
${Object.entries(install)
  .map(
    ([id, code]) =>
      `<div id="${id}" ${id === "claude" ? "hidden" : ""}>${code
        .split("\n")
        .map((line) => `<div class="command"><code>${esc(line)}</code>${copyButton}</div>`)
        .join("")}</div>`,
  )
  .join("")}
</div>`;
const featured = ["sidebar", "interface-motion", "custom-icons", "product-video", "learn"]
  .map(
    (id) =>
      `<details><summary>${tasks[id]}<small>${title(id)}</small>${plus}</summary><div>${enhance(marked(prompt(id, examples[id])))}<a href="${link(id)}">Open skill guide ${arrow}</a></div></details>`,
  )
  .join("");
const head = `<header><div class="wrap"><a class="brand" href="/">${logo}Jutsu</a><nav><a href="/docs/">Docs</a><a href="/docs/skills/">Skills</a><a href="/Jutsu.pdf">Field guide ↗</a></nav><button id="theme" aria-label="Toggle theme">${sun}</button><a aria-label="GitHub" href="${repo}">${github}</a></div></header>`;
function render(path, name, summary, body) {
  const canonical = url + path;
  const data = {
    "@context": "https://schema.org",
    "@type": path === "/" ? "WebSite" : "TechArticle",
    name,
    description: summary,
    url: canonical,
  };
  put(
    path + "index.html",
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${name} · Jutsu</title><meta name="description" content="${esc(summary)}"><link rel="canonical" href="${canonical}"><meta property="og:title" content="${name} · Jutsu"><meta property="og:description" content="${esc(summary)}"><meta property="og:url" content="${canonical}"><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="${stylesheet}"><script type="application/ld+json">${JSON.stringify(data)}</script><script>try{document.documentElement.dataset.theme=localStorage.jutsuTheme||'light'}catch{}</script><script defer src="${script}"></script></head><body class="${path === "/" ? "home" : "docs"}">${head}${body}</body></html>`,
  );
}
render(
  "/",
  "A portable toolbox for coding agents",
  description,
  `<main class="wrap"><section class="hero"><div><h1>Jutsu</h1><p>${description}</p>${installer}<div class="actions"><a href="/docs/">Read the docs ${arrow}</a><a href="/docs/use-cases/">Use cases ${arrow}</a></div></div>${art}</section>
<section class="examples"><div><h2>Try a skill</h2><a href="/docs/skills/">All ${count} skills ${arrow}</a></div>${featured}</section></main><footer class="wrap"><a href="https://cowboyshibuya.dev">Cowboy Shibuya ↗</a><a href="/docs/skills/">${count} skills</a><a href="/docs/updates/">v${manifest.metadata.version}</a></footer>`,
);
const index = pages.map(({ id, name, group, md }) => ({
  href: link(id),
  name,
  group,
  terms: [text(marked(md)).slice(0, 480), ...(md.match(/^## .+$/gm) ?? [])].join(" ").toLowerCase(),
}));
put("search.json", JSON.stringify(index));
let short = "# Jutsu\n\n> " + description + "\n\n## Documentation\n",
  full = "";
for (const [i, p] of pages.entries()) {
  const toc = [];
  const html = enhance(marked(p.md))
    .replace(/<li><a href="([^"]+)">([^<]+)<\/a> — ([^<]+)<\/li>/g, (all, href, label, task) =>
      p.id === "skills"
        ? `<li class="entry"><a href="${href}"><strong>${label}</strong> <span>${task}</span>${arrow}</a></li>`
        : all,
    )
    .replace(/href="([^"#]+)"/g, (all, href) => {
      if (href.startsWith("/") || href.includes(":")) return all;
      const path = join(dirname(p.path), href);
      const local = pages.find((page) => page.path === path);
      if (local) return 'href="' + link(local.id) + '"';
      if (/\.(png|mp4)$/.test(path)) {
        put(path, read("../" + path));
        return 'href="/' + path + '"';
      }
      return 'href="' + repo + (/\/$/.test(path) ? "/tree/main/" : "/blob/main/") + path + '"';
    })
    .replace(/<h2>(.*?)<\/h2>/g, (_, label) => {
      const slug = text(label)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/-$/, "");
      const id = toc.some((t) => t.includes('href="#' + slug + '"')) ? slug + "-" + toc.length : slug;
      toc.push('<a href="#' + id + '">' + text(label) + "</a>");
      return '<h2 id="' + id + '">' + label + "</h2>";
    })
    .replaceAll("<table>", '<div class="table"><table>')
    .replaceAll("</table>", "</table></div>");
  const sidebar = order
    .map(
      (group) =>
        '<div class="group">' +
        group +
        "</div>" +
        pages
          .filter((x) => x.group === group)
          .map(
            (x) =>
              "<a " +
              (x === p ? 'aria-current="page"' : "") +
              ' href="' +
              link(x.id) +
              '">' +
              x.name +
              "</a>",
          )
          .join(""),
    )
    .join("");
  const turn = (q, prev) =>
    q
      ? '<a href="' + link(q.id) + '">' + (prev ? "← " : "") + q.name + (prev ? "" : " →") + "</a>"
      : "<span></span>";
  const summary = p.lead || examples[p.id];
  short += "- [" + p.name + "](" + url + link(p.id) + ") — " + summary + "\n";
  full += "\n## " + p.name + "\n" + url + link(p.id) + "\n\n" + p.lead + "\n" + p.md + "\n";
  render(
    link(p.id),
    p.name,
    summary,
    `<div class="mobile"><button aria-expanded="false" aria-controls="side" id="toggle">☰　${p.name}</button><button class="find" aria-label="Search docs">${search}</button></div><div class="frame wrap"><nav id="side" aria-label="Documentation"><button class="find">${search} Search<kbd>⌘ K</kbd></button>${sidebar}</nav><main><article><h1>${p.name}</h1>${p.lead ? "<p>" + p.lead + "</p>" : ""}${html}</article><div class="tools"><button id="ask">Copy AI prompt</button><a href="${repo}/blob/main/${p.path || "site/content.mjs"}">View source ↗</a></div><div class="turn">${turn(pages[i - 1], true)}${turn(pages[i + 1])}</div></main><aside>${toc.length ? "On this page" : ""}${toc.join("")}</aside></div><dialog aria-label="Search documentation"><form method="dialog"><input autofocus type="search" aria-label="Search" placeholder="Search documentation"><button>Close</button></form><div id="results"></div></dialog>`,
  );
}
put("llms.txt", short);
put("llms-full.txt", short + full);
put(
  "sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    ["/", ...index.map((x) => x.href)].map((h) => "<url><loc>" + url + h + "</loc></url>").join("") +
    "</urlset>",
);
put("robots.txt", "User-agent: *\nAllow: /\nSitemap: " + url + "/sitemap.xml\n");
put(
  "404.html",
  `<!doctype html><title>Page missing · Jutsu</title><link rel="stylesheet" href="${stylesheet}"><main class="wrap"><h1>Page missing</h1><a href="/docs/">Return to documentation →</a></main>`,
);

// Validate the static output, including links generated from Markdown.
const routes = new Set(["/", ...index.map((item) => item.href)]);
if (routes.size !== pages.length + 1) throw Error("Duplicate documentation route");
for (const route of routes) {
  const html = read(join("dist", route, "index.html"), "utf8");
  if (!html.includes(`href="${stylesheet}"`) || !html.includes(`src="${script}"`))
    throw Error("Missing versioned assets on " + route);
  if (html.split("<h1>").length !== 2) throw Error("Expected one title on " + route);
  for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
    if (!href.startsWith("/") && !href.startsWith("#")) continue;
    const [target, fragment] = href.startsWith("#") ? [route, href.slice(1)] : href.split("#");
    if (!routes.has(target) && !existsSync(join("dist", target)))
      throw Error("Broken link from " + route + " to " + href);
    if (fragment && routes.has(target)) {
      const page = target === route ? html : read(join("dist", target, "index.html"), "utf8");
      if (!page.includes('id="' + fragment + '"')) throw Error("Missing anchor " + target + "#" + fragment);
    }
  }
}
console.log("Built and checked", routes.size, "pages");
