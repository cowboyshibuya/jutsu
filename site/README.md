# Jutsu website

Static site for https://jutsu.cowboyshibuya.dev. Build from the full repository. The build reads the marketplace, registered skills, foundation guides, machine setup, and the [Whorl brand kit](../docs/brand/whorl/README.md) and the original PDF in docs/.

## Local preview

From the repository root with Node 22 or newer and npm installed, run

```sh
cd site
npm ci
npm run dev
```

Restart the preview after editing source files. For content changes, edit content.mjs for the overview and prompts, or edit the corresponding source document. Register new skills in the marketplace and give each one a task in examples.

## Production

The Vercel project `jutsu` watches `cowboyshibuya/jutsu` on GitHub. Each push to `main` triggers a build from the repository root, including changes outside `site/`. Keep the project root at the repository root and the ignored build step disabled. [vercel.json](../vercel.json) defines the build. Only `site/dist` is published.

Successful production builds serve https://jutsu.cowboyshibuya.dev. Check the commit SHA in Vercel Deployments if a change is missing. A failed build leaves the last successful deployment live. The GitHub Actions documentation job checks the build independently.

The build includes a content hash in CSS and JavaScript filenames. Keep these URLs versioned so returning visitors get the matching assets when the HTML changes.

The HTML documentation rebuilds from source. The PDF is a fixed edition. Update docs/Jutsu.pdf and docs/field-guide.html together when preparing a new edition.
