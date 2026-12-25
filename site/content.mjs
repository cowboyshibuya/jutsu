export const url = "https://jutsu.cowboyshibuya.dev";
export const repo = "https://github.com/cowboyshibuya/jutsu";
export const description = "A portable toolbox of skills, code and design decisions for coding agents.";
const codex = `codex plugin marketplace add cowboyshibuya/jutsu
codex plugin add interface@jutsu`;
const claude = `/plugin marketplace add cowboyshibuya/jutsu
/plugin install interface@jutsu`;
export const install = { codex, claude };
export const guides = [
  [
    "",
    "Introduction",
    description,
    `
When you get a sidebar just right, save the details. On the next project your agent can reuse the alignment, shortcuts and mobile behavior while keeping the new product’s look.

## Start with one task

[Install a plugin](/docs/install/) and try a real correction. For example, give the interface plugin a sidebar with a long project name.
` +
      prompt(
        "sidebar",
        "Fix the overflowing project name. Preserve our typography and routes. Verify that icons stay still on hover and Escape closes the drawer.",
      ) +
      `
## What’s inside

- **[Skills](/docs/skills/)** teach an agent how to approach a task. Each folder includes instructions and, where useful, examples and checks.
- **[Foundations](/docs/foundations/)** give you working code to adapt, from a single button to a Remotion studio.
- **[Setup](/docs/setup/)** brings your preferred agent configuration to another machine.
- **[The field guide](/Jutsu.pdf)** explains how the pieces fit together in eight printable pages.

## What stays local?

Your project owns its routes, data and visual identity. Keep its exceptions in AGENTS.md or DESIGN.md. A plugin refresh changes the guidance available to your agent. You decide when to [adopt a code change](/docs/updates/).
`,
  ],
  [
    "install",
    "Installation",
    "Start with one plugin group. You can add the others independently.",
    `
## With an agent

Copy this into the coding agent you use for the project.

~~~text
Read ${url}/docs/install/ and inspect this project's instructions.
1. Check for an existing Jutsu installation and duplicate skills.
2. Install interface@jutsu for my agent, respecting the project's installation policies. Stop if a policy blocks it.
3. Verify that the sidebar skill is available. Add a short pointer in AGENTS.md without replacing local rules.
~~~

## Codex

Run these in a terminal. Skip the first line if the marketplace is already configured.

~~~sh
${install.codex}
codex plugin list
~~~

Start a fresh session and confirm that the skill is available. Repeat on a remote host if that is where the agent runs.

## Claude Code

Run these inside Claude Code.

~~~text
${install.claude}
~~~

Use \`/plugin\` to check the installation scope. Choose user scope for all your projects or project scope for one repository.

## Other agents

Copy the entire skill folder from [skills](${repo}/tree/main/skills) into the directory your agent reads. Keep assets and references beside SKILL.md. Skills that reference foundations need access to a checkout.

## Add another group

Replace interface in the install command with workflow, mobile, web or content. See the [skill directory](/docs/skills/) to choose a group.
`,
  ],
  [
    "use-cases",
    "Use cases",
    "Start from the problem you want to solve. Copy a prompt and adapt it to your project.",
    `
## Update Jutsu

Use this when a new release is available or your agent still follows an old rule. Run it wherever your agent works, including a remote machine if you use one.

~~~text
Read ${url}/docs/updates/ and update Jutsu in this agent environment.

1. Identify how Jutsu is installed and list the current plugin versions.
2. Refresh the installed groups from their configured source. For manual copies, show me the diff before replacing local edits.
3. Report the versions before and after, any new skills and whether I need a new session. Flag duplicate skills that may take precedence.

Leave project files unchanged. List any relevant foundation fixes separately.
~~~

**Check the result.** Start a fresh session and ask which Jutsu skill file the agent would use for a sidebar fix. To bring the fix into your app, follow [Update a project](/docs/updates/#update-a-project).

## Start a new project from scratch

Open an empty project folder and replace the brackets with a short brief. For example, “Build Fieldnotes for researchers. I want to save a source with a note and find it again after reloading.”

~~~text
Start [project name] with Jutsu in this folder.
It’s for [audience]. The first thing they should be able to do is [one task and its expected result].

1. Check the folder and any local instructions. Preserve existing files. Ask about missing stack or design decisions that affect the first task.
2. Follow ${url}/docs/install/ to verify or install workflow@jutsu and any other groups this task needs. Respect local installation policies.
3. Scaffold the project with the agreed stack. Use setup-project to record run and test commands in AGENTS.md. For a UI, document the product’s visual identity in DESIGN.md.
4. Choose only the Jutsu foundations needed for this task. Implement the first working flow and add a test for the expected result.
5. Run the checks and build. Tell me how to start the project and try the flow myself.
~~~

**Check the result.** Follow the startup instructions and complete the task. For Fieldnotes, save a note, reload the page and search for the source. Confirm that the original note is still attached.

## Set up Jutsu in an existing project

Open the repository in your coding agent. Start with the skills that fit the project. You can keep your current stack, components and design tokens.

~~~text
Read ${url}/docs/install/ and set up Jutsu for this existing project.

1. Inspect the project instructions, stack, design system, checks and installed skills.
2. Reuse any existing Jutsu installation. Add workflow@jutsu if missing and interface@jutsu if this project has a UI. Respect local installation policies.
3. Use setup-project to add only missing guidance to the project's agent instructions. Point future agents to our existing components and checks.
4. Show the diff and verify the skills are available. Recommend one useful first task.

Keep application code, dependencies and styles unchanged. Propose any foundation changes separately.
~~~

**Check the result.** Ask the agent to review an existing screen with [adaptive density](/docs/adaptive-density/) without editing it. The review should refer to your own components and suggest a specific check at phone width.

## Build a new interface

Pair [custom icons](/docs/custom-icons/) with the [design system](/docs/design-system/). Let the product choose the palette and type.
` +
      prompt(
        "custom-icons",
        "Audit the entities in our navigation and search. Map each concept to one glyph. Show me the set at 14, 16 and 20 px in both themes.",
      ) +
      `
## Fix a jumping menu

Use [interface motion](/docs/interface-motion/) for the entrance and [shell interactions](/docs/shell-interactions/) for focus and dismissal.
` +
      prompt(
        "interface-motion",
        "Make our dropdown and right-click menu grow from their actual anchors. Check all four corners, submenu flips and reduced motion.",
      ) +
      `
## Make a launch film

Use [product video](/docs/product-video/) with [Remotion](/docs/motion/). Choose narration or music before timing the shots.
` +
      prompt(
        "product-video",
        "Plan a vertical walkthrough of our new search. Use a voice cue for each action, mark safe zones and render three review frames locally.",
      ) +
      `
## Keep a correction

Use [learn](/docs/learn/) to diagnose a recurring issue. Use [extract](/docs/extract/) to save a working example.
` +
      prompt(
        "learn",
        "Reproduce why Escape closes both the menu and drawer. Add a regression test and tell me which part belongs in the shared skill.",
      ),
  ],
  [
    "updates",
    "Updates",
    "Refresh guidance per installation. Review copied code in each product.",
    `
## Refresh skills

After a release reaches your configured Git branch, refresh Codex and check the installed versions.

~~~sh
codex plugin marketplace upgrade jutsu
codex plugin list
~~~

Start a new session. If a version is stale, check the marketplace source and branch. Run \`codex plugin add interface@jutsu\` again if needed. Install new groups separately.

In Claude Code, open **/plugin → Marketplaces → jutsu → Update marketplace**. Run \`/reload-plugins\` if needed. You can also enable [automatic updates](https://code.claude.com/docs/en/plugins/install#keep-plugins-updated).

For manual copies, compare the whole skill folder with the new version and preserve local edits.

## Update a project

A push to Jutsu leaves the code in your projects alone. For example, if the sidebar gets a grid fix, bring that fix into each product that needs it.
` +
      prompt(
        "sidebar",
        "Compare our navigation with the current Jutsu implementation. Reproduce the long-label issue, port only the relevant fixes and rerun our checks. Keep our branding and shortcuts.",
      ) +
      `
Record the source commit and local exceptions in DESIGN.md. If two apps consume one shared package, change that package once and update each consumer. Sharing colors alone does not share the implementation.

## Publish a skill

Add its folder to the correct plugin in [the marketplace](${repo}/blob/main/.claude-plugin/marketplace.json). Bump the affected plugin version, test its examples and publish the reviewed changes. For a registry change, rebuild the corresponding registry and commit its generated files. Verify a fresh installation before recommending adoption.
`,
  ],
  [
    "foundations",
    "Foundations",
    "Take the smallest implementation that solves the problem.",
    `
## Native iOS

Use the [Warm SwiftUI gallery](/docs/mobile/) to try trays, motion and controls. Start with [iOS design](/docs/ios-design/) to adapt them.

## Product components

Start with the [design system](/docs/design-system/) for React 19 and Tailwind 4. Rename the package to your product scope, set a unique storage prefix and keep brand choices in identity.css. For a single interaction, follow its imports and copy only the pieces it needs.

## Tokens and blocks

The [UI registry](/docs/ui/) provides individual shadcn items. Use these when you already have a project and want a token check or a page header. Avoid importing two complete themes.

## Video

The [motion foundation](/docs/motion/) includes a runnable studio and smaller groups for existing Remotion projects. Start with the fictional sample assets, then replace them with approved product material.
`,
  ],
];
export function prompt(skill, task) {
  return (
    "\n\n~~~text\nUse the Jutsu " + skill + " skill (" + url + "/docs/" + skill + "/). " + task + "\n~~~\n\n"
  );
}
export const examples = {
  "ios-review": "Review the gallery trip flow on a compact iPhone and in dark mode. Report reproducible issues and untested states.",
  "ios-onboarding": "Create a welcome screen for a reading app using sample book cards. Keep the sign-in action visible at large text sizes.",
  "ios-trays": "Build a two-step edit tray. Keep the draft when going back and dismiss the keyboard on the first outside tap.",
  "ios-interactions": "Add a travel cost editor with a decimal keypad and note field. Keep the typed amount when switching inputs.",
  "ios-motion": "Animate the selected filter and the loading button. Keep selection obvious with Reduce Motion on.",
  "ios-design": "Build a saved trips screen in Warm with an empty state and a populated list. Keep the existing navigation.",
  "interface-cheat-sheet":
    "Review our sign-up flow on mobile and desktop. Test keyboard navigation and invalid submissions. Separate blockers from optional polish and list anything you couldn’t verify.",
  "adaptive-density":
    "Fit our reports toolbar on a phone. Keep every filter reachable and check the longest locale.",
  "explicit-titles":
    "Make the page title answer how many invoices are overdue. Check the loading and empty states.",
  "sortable-tables":
    "Make the invoice columns sortable. Preserve the URL and keep missing values last in both directions.",
  "custom-icons": "Draw a document glyph that fits our existing icons. Check the cutouts at 14 px.",
  "interface-motion":
    "Apply a page entrance to the outlet. Verify that typing and sorting never replay the animation.",
  "shell-interactions":
    "Test keyboard focus when a submenu opens inside the mobile drawer. Fix the first broken dismissal.",
  sidebar:
    "Align the workspace controls with the tabs. Truncate long labels without shifting icons. Test the folding rail, keyboard shortcuts and mobile drawer.",
  onboarding:
    "Give our sign-up a workspace step beside a preview of the app. Fill the preview as the person types, keep answers when they go back and check it on a phone.",
  "product-video":
    "Storyboard a music-led landscape launch using our existing UI. Render stills at the busiest transitions.",
  "cowboy-mode": "Plan and implement a keyboard-accessible rename action using our existing components.",
  "setup-project":
    "Inspect our existing tokens and propose the smallest foundation changes. Preserve local rules.",
  extract: "Extract our working page entrance into a private example with reduced-motion checks.",
  learn: "Reproduce the sidebar regression and add a test before proposing a shared rule.",
  showcase: "Show the real search component on the landing page with fixed demo data and one live action.",
  "agent-ready-site":
    "Audit our public documentation for missing server HTML, stale facts and broken canonical URLs.",
};

export const tasks = {
  "ios-review": "Review an iPhone flow in the simulator",
  "ios-onboarding": "Create a native SwiftUI welcome flow",
  "ios-trays": "Present keyboard-aware SwiftUI trays",
  "ios-interactions": "Build accessible touch controls in SwiftUI",
  "ios-motion": "Tune SwiftUI transitions and feedback",
  "ios-design": "Compose a SwiftUI screen with Warm",
  "interface-cheat-sheet": "Review a flow before release",
  "adaptive-density": "Fit a toolbar on a phone without losing filters",
  "explicit-titles": "Show the overdue count in the page title",
  "sortable-tables": "Keep empty values last when sorting invoices",
  "custom-icons": "Draw an icon that stays sharp at 14 px",
  "interface-motion": "Animate a page once, even when the data changes",
  "shell-interactions": "Fix keyboard focus inside a mobile drawer",
  sidebar: "Keep sidebar icons aligned as labels grow",
  onboarding: "Set up a workspace beside a preview of the app",
  "product-video": "Turn a product demo into a launch film",
  "cowboy-mode": "Build a keyboard-accessible rename action",
  "setup-project": "Adapt Jutsu to an existing project",
  extract: "Save a page transition for the next project",
  learn: "Turn a recurring bug into a regression test",
  showcase: "Let visitors try search on the landing page",
  "agent-ready-site": "Check that agents can read your docs",
};
