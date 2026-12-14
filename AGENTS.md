# Zero Drift Cloud — agent guide

Project-specific guidance for this repository. The block below is maintained by `next dev`; leave the content between its markers intact and add project guidance outside it.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## What this is

A production marketing site for Zero Drift Cloud Consulting LLC, the independent software engineering and DevOps consulting practice of Chad Lyon. It is a single landing page plus one small server-side API route for contact inquiries. There is no CMS, database, auth, or test suite.

- Framework: Next.js 16.4 (App Router), React 19.1, TypeScript (strict)
- Styling: one global stylesheet using CSS custom properties; no Tailwind, CSS Modules, or component library
- Package manager: npm (`package-lock.json`)
- Runtime: Node.js 20.9+; the Docker image uses Node 20

## Commands

| Command | Purpose |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Dev server at http://localhost:3000 |
| `npm run build` | Production build (`output: "standalone"`) |
| `npm start` | Serve the production build on port 3000 |
| `npm run typecheck` | `tsc --noEmit` — the only static check |

There is no lint script, formatter config, or test runner. Don't add tooling unless the task calls for it.

Verify changes with `npm run typecheck` and `npm run build`. For UI work, also load http://localhost:3000 and check both desktop and narrow viewports.

## Layout

- `app/layout.tsx` — root layout, metadata/Open Graph/Twitter tags, and JSON-LD `ProfessionalService`/`WebSite` structured data.
- `app/page.tsx` — the entire landing page (hero with a delivery-dashboard mockup, proof strip, capabilities, selected impact, about, engagement models, contact, footer). The `capabilities`, `impact`, `dashboardEnvironments`, `dashboardReleases`, and `engagementModels` arrays live here.
- `app/components/contact-form.tsx` — the only client component; handles the inquiry form POST, feedback state, and accessibility.
- `app/api/contact/route.ts` — `POST` handler that validates input and sends a plain-text email through the Resend API.
- `app/globals.css` — all styling, design tokens, and responsive breakpoints.
- `public/` — `logo.svg`, `favicon.svg`, `og-preview.png`, the capability-sheet PDF, `robots.txt`, and `sitemap.xml`.
- `Dockerfile` — multi-stage Node 20 Bookworm build that runs the standalone server as the unprivileged `nextjs` user on port 3000.
- `.octopus/` — Octopus config-as-code: `deployment_process.ocl` (deploy and verify Bash steps), `variables.ocl`, `deployment_settings.ocl`, and `README.md` with the one-time setup guide.
- `.github/workflows/deploy-preview.yml` — builds and pushes the GHCR image, creates an Octopus release, and deploys it to Preview.
- `.github/workflows/pr-checks.yml` — runs on pull requests into `main` with no secrets: typecheck, production build, and a local Docker build that must pass `scripts/smoke-test.sh`. Nothing is pushed or deployed.
- `scripts/smoke-test.sh <base-url>` — checks the home page sections, in-page link targets, static files, 404 handling, and that `/api/contact` rejects an empty submission (never sends email). Runs in PR checks against the local container and in `deploy-preview.yml` against the public Preview URL (override with the `PREVIEW_URL` repository variable). `#booking-link` is allowed as a known placeholder through `SMOKE_ALLOWED_MISSING_ANCHORS`; remove it from the default once the real booking link exists.

Imports use the `@/*` alias rooted at the repo, for example `@/app/components/contact-form`.

## Conventions

- Server Components by default. Add `"use client"` only for state, event handlers, or browser-only APIs — currently only the contact form.
- Styling goes in `app/globals.css` using the existing pattern: plain class names (`.container`, `.section`, `.eyebrow`, `.button`, `.button-primary`, `.text-link`, `.capability-card`, etc.) and CSS variables (`--ink`, `--paper`, `--accent`, `--accent-strong`, `--muted`, `--line`, `--container`). Reuse existing classes before inventing new ones, and match the existing 1450px, 980px, and 700px media queries plus the `prefers-reduced-motion` rule.
- Typography: a plain Arial/Helvetica stack declared on `body`; there are no webfonts or `next/font`. Convey hierarchy with size, weight, spacing, and color rather than introducing new font families.
- Accessibility is deliberate: semantic landmarks, `aria-label`s on navigation and icon-only content, `aria-hidden="true"` on decorative glyphs and SVG icons, and `aria-live="polite"` status text on the form. Preserve these patterns.
- Copy is B2B consulting marketing. Keep claims grounded in the experience and outcomes already described in `app/page.tsx`; don't invent client names, metrics, certifications, or guarantees. Keep the form privacy line and the "no sensitive information" expectation intact.
- The contact form requests name, work email, and a project message only. Don't add fields that collect sensitive or confidential information.
- Business details are intentionally duplicated. When changing one, update all relevant places: `app/layout.tsx` (`siteUrl` and the JSON-LD `email`/`address`), `app/page.tsx` (contact email and footer), `app/api/contact/route.ts` (fallback email), `.env.example`, `.octopus/variables.ocl` (`CONTACT_EMAIL`, `RESEND_FROM_EMAIL`), and `public/robots.txt` / `public/sitemap.xml` (canonical domain).

## Deployment

The site deploys to one Amazon Linux 2023 instance with one Octopus Tentacle that belongs to both environments: `Preview` (`preview.zerodriftcloud.com`) and `Production` (`zerodriftcloud.com` and `www.zerodriftcloud.com`). Each environment runs its own named container, and HAProxy in Docker routes each host name to its container over the `zerodriftcloud` Docker network. Pushing to `main` runs `.github/workflows/deploy-preview.yml`, which builds the Docker image, pushes `ghcr.io/<owner>/zerodriftcloud:<version>`, creates an Octopus release with the same version, and deploys it to Preview. Production promotion is a manual Octopus action; the `Website` lifecycle blocks it until the same release has been deployed to Preview.

Each environment runs one container from the image tag equal to `Octopus.Release.Number`, writes `/opt/zerodriftcloud/<container>.env`, and publishes to a loopback port behind a reverse proxy (`HOST_PORT` is `3003` on Preview and `3004` on Production; the container listens on `3000`). The Verify site step checks the loopback URL and expects the response to contain "Zero Drift Cloud" before the deployment succeeds. Production deployments first pause at a manual intervention, **Approve production release** (scoped to the `production` slug), and every deployment ends with **Check public site**, which confirms the container's `com.zerodriftcloud.release` label matches the release and that each URL in `PUBLIC_URLS` serves the site. The full setup, host prerequisites, HAProxy example, GitHub secrets, and rollback steps are in `.octopus/README.md`.

Octopus config-as-code stores only project-level files. Environments, deployment targets, the lifecycle, the project (`ZeroDriftCloud Web`), the version-control link, and sensitive variables must exist in Octopus before these OCL files load. The deployment targets use the role `zero-drift-web`. Non-sensitive values live in `variables.ocl`; never add sensitive values to it.

## Environment variables

Read at request time and never committed (`.env*` is ignored):

| Variable | Used by | Notes |
| --- | --- | --- |
| `RESEND_API_KEY` | `app/api/contact/route.ts` | Resend API key |
| `RESEND_FROM_EMAIL` | same | Verified Resend sender, e.g. `Zero Drift Cloud Consulting <inquiries@...>` |
| `CONTACT_EMAIL` | same | Inbox that receives inquiries |

If any of the three Resend variables is missing, `POST /api/contact` returns `503` and the UI tells visitors to email Chad directly. That is intended behavior, not a bug.

## Gotchas

- The app listens on **3000** in development, `next start`, and the Docker image. Octopus publishes those containers on host ports **3003** (Preview) and **3004** (Production), which must stay clear of other projects on the same instance.
- The sender variable is `RESEND_FROM_EMAIL`, not `CONTACT_FROM`. Keep that name consistent across `.env.example`, the API route, the Octopus variables, and the deployment script.
- `robots.txt` and `sitemap.xml` are static files in `public/`, so their domain must be edited by hand.
- The Docker image relies on Next.js standalone output: `next.config.ts` sets `output: "standalone"`, and the runner stage copies `public/`, `.next/standalone`, and `.next/static`. Don't remove that config or those copy steps.
- `variables.ocl` scopes values by the environment slugs `preview` and `production`. Renaming an Octopus environment breaks those scopes; keep the slugs or update the file with the rename.
- `CONTAINER_NAME` must stay distinct per environment (`zerodriftcloud-preview` and `zerodriftcloud-production`) because both environments use the same deployment process and role.
- The CI release number (`1.0.<run_number>`) is also the image tag. If you change release numbering, change it in both `.github/workflows/deploy-preview.yml` and the deployment expectation that the tag equals `Octopus.Release.Number`.
- The deployment script writes `/opt/zerodriftcloud` and runs `docker`. The Tentacle service account needs write access there and permission to use the Docker daemon.
- `BIND_ADDRESS` defaults to `127.0.0.1`, which assumes a reverse proxy on the instance. Set it to `0.0.0.0` only when a load balancer reaches the host directly, and restrict the security group accordingly.
- GitHub Actions are pinned to full commit SHAs with the version in a trailing comment (`uses: actions/checkout@<sha> # v4.4.0`). Dependabot (`.github/dependabot.yml`) opens weekly PRs to bump them; don't replace a SHA with a tag.
- The workflow pins the GHCR image name to lowercase (`ghcr.io/<owner>/zerodriftcloud`). Docker image references reject uppercase, so don't replace it with `${{ github.repository }}` (`ZeroDriftCloud` contains uppercase letters).
- Adding a non-sensitive variable to the Octopus UI writes it back to `variables.ocl`; prefer editing the file and let Octopus commit the change. Sensitive values must be created in the UI and never appear in `.octopus/`.
- Octopus binds variables before the shell runs, and an unguarded `#{Variable}` that does not exist aborts the deployment with `The following tokens were unable to be evaluated`. Optional sensitive values (`RESEND_API_KEY`, `GitHub.ContainerRegistry.Username`, `GitHub.ContainerRegistry.Token`, `RESEND_FROM_EMAIL`) must stay inside `#{if ...}...#{/if}` guards in `.octopus/deployment_process.ocl`. Inside `#{if}`, a missing variable is simply falsy; the untaken branch is never evaluated.
- Two links in `app/page.tsx` are placeholders: the booking CTA points at `#booking-link` and the LinkedIn link points at `https://linkedin.com`. Replace them when the real scheduling and profile URLs are available.
- The canonical site URL is the apex domain (`https://zerodriftcloud.com`) in `app/layout.tsx`, `robots.txt`, and `sitemap.xml`; `www.zerodriftcloud.com` is served by the same production instance.

## Git

Commits are small and descriptive (for example, "Added Octopus configuration as code and preview workflow."). Keep changes focused, and commit `AGENTS.md` with your work so the managed Next.js blocks stay in sync.
