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
- Runtime: Node.js 26 (LTS) in local development, CI, and the Docker image. When you change the major version, update `Dockerfile`, `.github/workflows/pr-checks.yml`, `README.md`, and `@types/node` together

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
- `app/api/contact/rate-limit.ts` — in-memory contact form limits: 5 messages per visitor and 50 in total per hour. An IPv6 visitor is counted by /64 network. Visitors are identified by Cloudflare's `CF-Connecting-IP` header; the total limit still holds if that header is forged. Counts reset on deploy. The form also has a hidden `referral_code` field: submissions that fill it in get a success response but send no email.
- `app/globals.css` — all styling, design tokens, and responsive breakpoints.
- `public/` — `logo.svg`, `favicon.svg`, `og-preview.png`, `site.webmanifest`, the capability-sheet PDF, `robots.txt`, and `sitemap.xml`.
- `Dockerfile` — multi-stage Node 26 Bookworm build that runs the standalone server as the unprivileged `nextjs` user on port 3000.
- `.octopus/` — Octopus config-as-code: `deployment_process.ocl` (deploy and verify Bash steps), `variables.ocl`, `deployment_settings.ocl`, and `README.md` with the one-time setup guide.
- `.github/workflows/deploy-preview.yml` — builds and pushes the GHCR image, creates an Octopus release, and deploys it to Preview.
- `.github/workflows/pr-checks.yml` — runs on pull requests into `main` with no secrets: typecheck, production build, and a local Docker build that must pass `scripts/smoke-test.sh`. Nothing is pushed or deployed.
- `scripts/smoke-test.sh <base-url>` — checks the home page sections, in-page link targets, static files, 404 handling, and that `/api/contact` rejects an empty submission (never sends email). Runs in PR checks against the local container and in `deploy-preview.yml` against the public Preview URL (override with the `PREVIEW_URL` repository variable). It also requires the booking button to link to `https://cal.com/clyon`; update `booking_url` in the script if the scheduling page changes.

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
- `next.config.ts` sends security headers on every response, including a Content-Security-Policy that only allows resources from this site. Adding a third-party script, font, image, embed, or API call means adding its origin to the matching directive there, or the browser will block it. `scripts/smoke-test.sh` checks that the headers are present and that `X-Powered-By` is not.
- `variables.ocl` scopes values by the environment slugs `preview` and `production`. Renaming an Octopus environment breaks those scopes; keep the slugs or update the file with the rename.
- `CONTAINER_NAME` must stay distinct per environment (`zerodriftcloud-preview` and `zerodriftcloud-production`) because both environments use the same deployment process and role.
- The CI release number (`1.0.<run_number>`) is also the image tag. If you change release numbering, change it in both `.github/workflows/deploy-preview.yml` and the deployment expectation that the tag equals `Octopus.Release.Number`.
- The deployment script writes `/opt/zerodriftcloud` and runs `docker`. The Tentacle service account needs write access there and permission to use the Docker daemon.
- `BIND_ADDRESS` defaults to `127.0.0.1`, which assumes a reverse proxy on the instance. Set it to `0.0.0.0` only when a load balancer reaches the host directly, and restrict the security group accordingly.
- GitHub Actions are pinned to full commit SHAs with the version in a trailing comment (`uses: actions/checkout@<sha> # v4.4.0`). Dependabot (`.github/dependabot.yml`) opens weekly PRs to bump them; don't replace a SHA with a tag. It also opens weekly PRs for npm packages (minor and patch grouped, majors one at a time) and for the `node` base image, which the `Dockerfile` pins by digest (`node:26-bookworm-slim@sha256:...`) so builds are reproducible. Keep the digest on every `FROM` line. Dependabot ignores major updates to the `node` image and `@types/node`; change the Node major deliberately, as described under Runtime.
- The workflow pins the GHCR image name to lowercase (`ghcr.io/<owner>/zerodriftcloud`). Docker image references reject uppercase, so don't replace it with `${{ github.repository }}` (`ZeroDriftCloud` contains uppercase letters).
- Adding a non-sensitive variable to the Octopus UI writes it back to `variables.ocl`; prefer editing the file and let Octopus commit the change. Sensitive values must be created in the UI and never appear in `.octopus/`.
- Octopus binds variables before the shell runs, and an unguarded `#{Variable}` that does not exist aborts the deployment with `The following tokens were unable to be evaluated`. Optional sensitive values (`RESEND_API_KEY`, `GitHub.ContainerRegistry.Username`, `GitHub.ContainerRegistry.Token`, `RESEND_FROM_EMAIL`) must stay inside `#{if ...}...#{/if}` guards in `.octopus/deployment_process.ocl`. Inside `#{if}`, a missing variable is simply falsy; the untaken branch is never evaluated.
- Octopus logs anything a script writes to stderr as an error and marks the step as a warning. The **Deploy container** step logs in to GHCR with a temporary `DOCKER_CONFIG` folder, removed on exit, and shows `docker login` output only when it fails. Keep it that way so the credential stays out of `/root/.docker` and a real warning still stands out. Rolling back means deploying an earlier release to Production. See section 6 of `.octopus/README.md`.
- The booking CTA in `app/page.tsx` opens Chad's Cal.com page (`https://cal.com/clyon`) in a new tab. The LinkedIn link opens his profile (`https://www.linkedin.com/in/chadlyon`). `scripts/smoke-test.sh` checks both URLs, so change them there too.
- The canonical site URL is the apex domain (`https://zerodriftcloud.com`) in `app/layout.tsx`, `robots.txt`, and `sitemap.xml`; `www.zerodriftcloud.com` is served by the same production instance.

## Git

Commits are small and descriptive (for example, "Added Octopus configuration as code and preview workflow."). Keep changes focused, and commit `AGENTS.md` with your work so the managed Next.js blocks stay in sync.

<!-- BEGIN BEADS INTEGRATION v:1 profile:minimal hash:6ffdf896 -->
## Beads Issue Tracker

This project uses **bd (beads)** for issue tracking. Run `bd prime` to see full workflow context and commands.

### Quick Reference

```bash
bd ready              # Find available work
bd show <id>          # View issue details
bd update <id> --claim  # Claim work
bd close <id>         # Complete work
```

### Rules

- Use `bd` for ALL task tracking — do NOT use TodoWrite, TaskCreate, or markdown TODO lists
- Run `bd prime` for detailed command reference and session close protocol
- Use `bd remember` for durable project facts — not per-tool memory files, which fragment across accounts; keep per-operator preferences in your harness's own memory

**Architecture in one line:** issues live in a local Dolt DB; sync uses `refs/dolt/data` on your git remote; `.beads/issues.jsonl` is a passive export. See https://github.com/gastownhall/beads/blob/main/docs/core-concepts/sync-concepts.md for details and anti-patterns.

## Agent Context Profiles

The managed Beads block is task-tracking guidance, not permission to override repository, user, or orchestrator instructions.

- **Conservative (default)**: Use `bd` for task tracking. Do not run git commits, git pushes, or Dolt remote sync unless explicitly asked. At handoff, report changed files, validation, and suggested next commands.
- **Minimal**: Keep tool instruction files as pointers to `bd prime`; use the same conservative git policy unless active instructions say otherwise.
- **Team-maintainer**: Only when the repository explicitly opts in, agents may close beads, run quality gates, commit, and push as part of session close. A current "do not commit" or "do not push" instruction still wins.

## Session Completion

This protocol applies when ending a Beads implementation workflow. It is subordinate to explicit user, repository, and orchestrator instructions.

1. **File issues for remaining work** - Create beads for anything that needs follow-up
2. **Run quality gates** (if code changed) - Tests, linters, builds
3. **Update issue status** - Close finished work, update in-progress items
4. **Handle git/sync by active profile**:
   ```bash
   # Conservative/minimal/default: report status and proposed commands; wait for approval.
   git status

   # Team-maintainer opt-in only, unless current instructions forbid it:
   git pull --rebase
   bd dolt push
   git push
   git status
   ```
5. **Hand off** - Summarize changes, validation, issue status, and any blocked sync/commit/push step

**Critical rules:**
- Explicit user or orchestrator instructions override this Beads block.
- Do not commit or push without clear authority from the active profile or the current user request.
- If a required sync or push is blocked, stop and report the exact command and error.
<!-- END BEADS INTEGRATION -->

<!-- BEGIN BEADS CODEX SETUP: generated by bd setup codex -->
## Beads Issue Tracker

Use Beads (`bd`) for durable task tracking in repositories that include it. Use the `beads` skill at `.agents/skills/beads/SKILL.md` (project install) or `~/.agents/skills/beads/SKILL.md` (global install) for Beads workflow guidance, then use the `bd` CLI for issue operations.

### Quick Reference

```bash
bd ready                # Find available work
bd show <id>            # View issue details
bd update <id> --claim  # Claim work
bd close <id>           # Complete work
bd prime                # Refresh Beads context
```

### Rules

- Use `bd` for all task tracking; do not create markdown TODO lists.
- Run `bd prime` when Beads context is missing or stale. Codex 0.129.0+ can load Beads context automatically through native hooks; use `/hooks` to inspect or toggle them.
- Keep durable project facts in Beads via `bd remember` rather than in per-tool memory files, which fragment across accounts; per-operator preferences belong in your harness's own memory.

**Architecture in one line:** issues live in a local Dolt DB; sync uses `refs/dolt/data` on your git remote; `.beads/issues.jsonl` is a passive export. See https://github.com/gastownhall/beads/blob/main/docs/core-concepts/sync-concepts.md for details and anti-patterns.
<!-- END BEADS CODEX SETUP -->
