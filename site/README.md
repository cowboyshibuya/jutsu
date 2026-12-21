# Jutsu website

Static site for https://jutsu.cowboyshibuya.dev. Build from the full repository. The build reads the marketplace, registered skills, foundation guides, machine setup, and the original SVG and PDF in docs/.

## Local preview

From the repository root with Node 22 or newer and npm installed, run

```sh
cd site
npm ci
npm run dev
```

Restart the preview after editing source files. For content changes, edit content.mjs for the overview and prompts, or edit the corresponding source document. Register new skills in the marketplace and give each one a task in examples.

## Static hosting

Use the repository root as the build directory, branch main, build command `npm ci --prefix site && npm run build --prefix site`, and output directory `site/dist`. Publish only that directory. Enable clean directory indexes, serve 404.html for missing paths, and leave SPA fallback off. Connect the custom hostname in your hosting provider. DNS and certificates are separate from the build.

Rebuild after changes anywhere in the repository. The PDF is a fixed edition. Update docs/Jutsu.pdf and docs/field-guide.html together when preparing a new edition.
