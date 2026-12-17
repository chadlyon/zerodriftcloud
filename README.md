# Zero Drift Cloud Consulting

A responsive Next.js consulting website for Chad Lyon, focused on software
delivery, cloud platforms, and DevOps modernization. The public website is
`https://zerodriftcloud.com`.

## Run locally

Install Node.js 26 (LTS), the version CI and the Docker image use, then:

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Contact form email

The contact form sends a plain-text inquiry through the Resend API. Configure
these environment variables for local development and production:

```text
RESEND_API_KEY=your_resend_api_key
RESEND_FROM_EMAIL=Zero Drift Cloud Consulting <clyon@zerodriftcloud.com>
CONTACT_EMAIL=clyon@zerodriftcloud.com
```

You can copy `.env.example` to `.env.local` for local development. Verify the
sender domain with Resend before using the form. Without all three values the
API returns a service-unavailable response, and the page offers Chad's direct
email address as an alternative.

## Run with Docker

Build the image from the repository root:

```sh
docker build -t zerodriftcloud .
```

Run the site, passing the email settings if you want the contact form enabled:

```sh
docker run --rm -p 3000:3000 \
  -e RESEND_API_KEY=your_resend_api_key \
  -e "RESEND_FROM_EMAIL=Zero Drift Cloud Consulting <clyon@zerodriftcloud.com>" \
  -e CONTACT_EMAIL=clyon@zerodriftcloud.com \
  zerodriftcloud
```

Then open [http://localhost:3000](http://localhost:3000). The container uses
Next.js standalone output and runs as the unprivileged `nextjs` user.

## Deploy

Deployments run through Octopus Deploy. Pushing to `main` builds an image in
GitHub Actions, creates an Octopus release, and deploys it to the preview
instance at `https://preview.zerodriftcloud.com`. Production promotion is a
manual Octopus action and is blocked until the same release has been verified on
preview.

Pull requests into `main` run `.github/workflows/pr-checks.yml`, which
typechecks, builds, and starts the Docker image without any secrets. Make its
two jobs required status checks in branch protection so a PR cannot merge
until they pass.

After each Preview deploy, the workflow runs `scripts/smoke-test.sh` against
`https://preview.zerodriftcloud.com` (set the `PREVIEW_URL` repository variable
to change it). You can run it against any copy of the site:

```sh
scripts/smoke-test.sh http://localhost:3000
```

The Octopus configuration lives in [`.octopus/`](.octopus/). See
[`.octopus/README.md`](.octopus/README.md) for the one-time Octopus setup, host
prerequisites, variables, GitHub secrets, and promotion/rollback steps.
