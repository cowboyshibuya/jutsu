# Jutsu

[Website and hosting](site/README.md) · [Read the field guide](docs/field-guide.html) · [Download the eight-page PDF](docs/Jutsu.pdf)

My portable toolbox for building products. Start with the problem you want to solve. Take the smallest useful piece and keep the project’s own identity.

| I need to… | Start here |
| --- | --- |
| Build a native iPhone app | [Warm foundation and gallery](foundations/mobile/ios/README.md) · [Mobile skills](skills/mobile/) |
| Draw a new icon or keep an entity recognizable | [Custom icons](skills/interface/custom-icons/SKILL.md) · [See the glyphs](skills/interface/custom-icons/assets/preview.png) |
| Animate a page, dropdown or context menu | [Interface motion](skills/interface/interface-motion/SKILL.md) · [Watch the preview](skills/interface/interface-motion/assets/preview.mp4) |
| Reuse the Alabasta sidebar | [Sidebar skill](skills/interface/sidebar/SKILL.md) · [Watch the preview](skills/interface/sidebar/assets/preview.mp4) · [React example](skills/interface/sidebar/assets/sidebar.tsx) |
| Set up an account or workspace beside a live picture of the app | [Onboarding skill](skills/interface/onboarding/SKILL.md) · [Watch the preview](skills/interface/onboarding/assets/preview.mp4) · [React example](skills/interface/onboarding/assets/example.tsx) |
| Fix a menu or focus interaction | [Interaction rules](skills/interface/shell-interactions/SKILL.md) · [Layouts](foundations/design-system/layouts/) · [Animations](foundations/design-system/interactions/) |
| Build my own component package | [Design system](foundations/design-system/README.md) · [Examples](foundations/design-system/examples/) |
| Add tokens, blocks or checks to an existing app | [UI foundation](foundations/ui/README.md) |
| Make a narrated or music-led video | [Product video](skills/content/product-video/SKILL.md) · [Runnable Remotion examples](foundations/motion/README.md) |
| Set up a machine or project | [Setup](setup/README.md) · [Project skill](skills/workflow/setup-project/SKILL.md) |
| Save something that worked or avoid repeating a fix | [Extract](skills/workflow/extract/SKILL.md) · [Learn](skills/workflow/learn/SKILL.md) · [Workflow](docs/workflow.md) |

Keep a habit or decision in a skill, working code in its assets or a foundation, and product-specific choices in the project. Share a style across products only when they belong to the same design family.

## Skills

| Group | Skill | What it does |
| --- | --- | --- |
| content | [`product-video`](skills/content/product-video/SKILL.md) | Remotion production from a brief through word or music cues, reusable shots, audio, measured layouts and local video review. |
| workflow | [`cowboy-mode`](skills/workflow/cowboy-mode/SKILL.md) | The router. Restates the goal, picks a playbook, reuses before building, fixes patterns rather than instances, commits each verified unit on a work branch, proves the result. Five playbooks: feature-ui, bug-fix, ui-review, session-pickup, shipping. |
| workflow | [`extract`](skills/workflow/extract/SKILL.md) | Capture a proven implementation as a private example with evidence and provenance. |
| workflow | [`learn`](skills/workflow/learn/SKILL.md) | Reproduce corrections and identify where a regression or local rule belongs. |
| workflow | [`setup-project`](skills/workflow/setup-project/SKILL.md) | Sets a project up the jutsu way: installs the UI foundation, writes AGENTS.md and DESIGN.md from templates without overwriting, wires the token check, and asks the product's open decisions. |
| interface | [`interface-cheat-sheet`](skills/interface/interface-cheat-sheet/SKILL.md) | Review a flow before release with checks adapted from Jakub Krehel’s [Interface cheat sheet](https://interfaces.dev/magazine/issues/cheat-sheet). |
| interface | [`custom-icons`](skills/interface/custom-icons/SKILL.md) | Draw filled SVGs, map entities consistently and check them at real sizes. |
| interface | [`explicit-titles`](skills/interface/explicit-titles/SKILL.md) | The title states the page's primary fact ("42 shifts this week"); the page name becomes the eyebrow; no description. |
| interface | [`interface-motion`](skills/interface/interface-motion/SKILL.md) | Page entrances, staggered reveals, origin-aware menus and content swaps. |
| interface | [`sidebar`](skills/interface/sidebar/SKILL.md) | Alignment, hover, persistent folds, keyboard shortcuts, the mobile drawer and optional reordering. |
| interface | [`onboarding`](skills/interface/onboarding/SKILL.md) | First steps on a split screen: the form on one side, the app on the other, running off the window's edge and filling in as the person types. |
| interface | [`shell-interactions`](skills/interface/shell-interactions/SKILL.md) | Menu placement, focus, keyboard and cross-layer regression checks. |
| interface | [`adaptive-density`](skills/interface/adaptive-density/SKILL.md) | Less noise as space shrinks, never less power: short labels, metric tiles that drop icons and turn deltas into a coloured arrow, "+ New note" → "+", filters behind one button. |
| interface | [`sortable-tables`](skills/interface/sortable-tables/SKILL.md) | Every comparable column sorts, with a visible cue; empty values last both ways; paginated tables sort on the server; sort lives in the URL; ••• row actions. |
| mobile | [`ios-design`](skills/mobile/ios-design/SKILL.md) | Compose a SwiftUI screen with Warm. |
| mobile | [`ios-motion`](skills/mobile/ios-motion/SKILL.md) | Tune SwiftUI transitions and feedback. |
| mobile | [`ios-interactions`](skills/mobile/ios-interactions/SKILL.md) | Build accessible touch controls in SwiftUI. |
| mobile | [`ios-trays`](skills/mobile/ios-trays/SKILL.md) | Present keyboard-aware SwiftUI trays. |
| mobile | [`ios-onboarding`](skills/mobile/ios-onboarding/SKILL.md) | Create a native SwiftUI welcome flow. |
| mobile | [`ios-review`](skills/mobile/ios-review/SKILL.md) | Review an iPhone flow in the simulator. |
| web | [`showcase`](skills/web/showcase/SKILL.md) | Product pages that sell by showing the real product: the app's own components on demo data, one-action demos, a composition per width, plain factual copy. |
| web | [`agent-ready-site`](skills/web/agent-ready-site/SKILL.md) | A site for people and their assistants: one source of facts, llms.txt, structured data, "Ask AI" on every reading page, and quick starts written as prompts instead of install commands. |

## Install

### Claude Code

Add the marketplace, then install the groups you want:

```text
/plugin marketplace add cowboyshibuya/jutsu
```

```text
/plugin install workflow --marketplace cowboyshibuya/jutsu
```

```text
/plugin install interface --marketplace cowboyshibuya/jutsu
```

```text
/plugin install mobile --marketplace cowboyshibuya/jutsu
```

```text
/plugin install web --marketplace cowboyshibuya/jutsu
```

From a local checkout, add the marketplace with `/plugin marketplace add /path/to/jutsu`, then `/plugin install workflow@jutsu` and so on.

```text
/plugin install content --marketplace cowboyshibuya/jutsu
```

Commands are prefixed with their group: `/workflow:cowboy-mode`.

Upgrading from 0.1, where everything was one `jutsu` plugin: uninstall it (`/plugin uninstall jutsu@jutsu`), update the marketplace, and install the groups. The UI registry moved from `…/foundation/r` to `…/foundations/ui/r`; the old URL keeps a frozen copy for now.

### Other agents

Copy the skill folders you want from `skills/<group>/` into your agent's skills directory. Include their assets and references. Keep the checkout available for any separate foundations or setup templates you need.

## Use

Start any non-trivial task with the router:

```text
/workflow:cowboy-mode the Tasks page needs a title that says how many tasks are open
```

The taste skills load on their own when a task touches page headers, responsive layout, marketing pages or site metadata. Ask for a review by name:

```text
review the page headers in this branch with explicit-titles
```

## Credits

Built on ideas from [Emil Kowalski's skills](https://github.com/emilkowalski/skills) (dense, decision-first craft rules and the review format), [Jakub Krehel's skills](https://github.com/jakubkrehel/skills) (a family of narrow skills with trigger-rich descriptions) and [pstack](https://github.com/cursor/plugins/tree/main/pstack) (a router with playbooks and a correction loop).

## License

MIT
