# Octopus Deploy setup

This directory holds the Octopus [configuration as code](https://octopus.com/docs/projects/version-control/config-as-code-reference) for the site. Octopus reads these files from Git when it creates a release.

| File | Purpose |
| --- | --- |
| `deployment_process.ocl` | A Production-only approval step, then Bash steps that pull the image, start the container, verify it on the loopback port, and check the public URLs. |
| `variables.ocl` | Non-sensitive variables, scoped to the `preview` and `production` environment slugs. |
| `deployment_settings.ocl` | Default connectivity and versioning settings. |

Sensitive values and all shared Octopus resources (environments, deployment targets, lifecycle, project, version-control link, channels) live in Octopus, not in this folder. Create them once using the steps below.

## How a release flows

```text
push to main
  └─ GitHub Actions builds ghcr.io/<owner>/zerodriftcloud:1.0.<run_number>
       └─ Octopus release 1.0.<run_number>
            └─ Preview environment  (automatic in CI)
                 └─ Production environment  (manual promotion in Octopus)
```

The `Website` lifecycle refuses to promote a release to **Production** until that same release has been deployed to **Preview**.

## 1. Host prerequisites

Preview and Production run on **one** Amazon Linux 2023 instance with one Octopus Tentacle. Each environment gets its own named container, and HAProxy, also running in Docker, routes each public host name to the right container. Run these on the instance:

```sh
sudo dnf update -y
sudo dnf install -y docker
sudo systemctl enable --now docker

# Only needed when the Tentacle service does not run as root:
sudo usermod -aG docker <tentacle-service-account>
sudo systemctl restart tentacle
```

Create the directory the deployment writes environment files into, and the Docker network that HAProxy and the site containers share (`DOCKER_NETWORK`):

```sh
sudo mkdir -p /opt/zerodriftcloud
sudo docker network create zerodriftcloud
```

`curl` is present on stock AL2023 and is used by the verify and public check steps.

The Tentacle account must be able to run `docker` and write `/opt/zerodriftcloud`. The Linux Tentacle installs as `root` by default, which satisfies both.

### Containers and ports

| Environment | Container (`CONTAINER_NAME`) | Loopback port (`HOST_PORT`) | Container port |
| --- | --- | --- | --- |
| Preview | `zerodriftcloud-preview` | `127.0.0.1:3003` | `3000` |
| Production | `zerodriftcloud-production` | `127.0.0.1:3004` | `3000` |

HAProxy reaches each container by name on port `3000` over the shared Docker network. The loopback ports are used by the **Verify site** step, and must stay clear of other sites on the instance.

### HAProxy routing

HAProxy runs as its own container on the `zerodriftcloud` network, publishes ports 80 and 443, terminates TLS, and picks a backend from the `Host` header. A minimal example (adjust certificate paths and any other sites on the instance):

```haproxy
frontend https
    bind :80
    bind :443 ssl crt /usr/local/etc/haproxy/certs/
    http-request redirect scheme https unless { ssl_fc }
    use_backend zerodriftcloud_preview if { hdr(host),field(1,:) -i preview.zerodriftcloud.com }
    use_backend zerodriftcloud_production if { hdr(host),field(1,:) -i zerodriftcloud.com www.zerodriftcloud.com }

backend zerodriftcloud_preview
    http-response set-header X-Robots-Tag "noindex, nofollow"
    server preview zerodriftcloud-preview:3000 check resolvers docker init-addr none

backend zerodriftcloud_production
    server production zerodriftcloud-production:3000 check resolvers docker init-addr none

resolvers docker
    nameserver dns 127.0.0.11:53
```

The `docker` resolver lets HAProxy start before a site container exists and pick up the new container after each deployment replaces it. The `X-Robots-Tag` header keeps the preview host out of search results.

DNS for `zerodriftcloud.com`, `www.zerodriftcloud.com`, and `preview.zerodriftcloud.com` points at the instance's public address. The **Check public site** step requests those host names from the instance itself, so the security group must allow HTTPS from the instance's own public address as well as from visitors.

## 2. Create the shared Octopus resources

Do this in order. OCL can only reference resources that already exist.

1. **Environments** — *Infrastructure → Environments*: create `Preview` and `Production` if they do not already exist.
2. **Deployment target** — register the instance's Tentacle once. Give it the role `zero-drift-web` and add it to **both** the `Preview` and `Production` environments. The environment-scoped variables keep the two containers apart.
3. **Lifecycle** — *Library → Lifecycles*: create `Website` with two phases, or reuse the existing `Website` lifecycle if another site already defines it:
   - `Preview` containing the `Preview` environment.
   - `Production` containing the `Production` environment.
   Leave *Optional phase* unchecked on both so a release cannot skip Preview.
4. **Project** — *Projects → Add project*: name it `ZeroDriftCloud Web` (the GitHub workflow expects this name). Assign the `Website` lifecycle.
5. **Sensitive variables** — *Project → Variables*:
   - `GitHub.ContainerRegistry.Username` and `GitHub.ContainerRegistry.Token` — required while the GHCR package is private (the default). The token needs `read:packages`. The deployment logs in only when both exist.
   - `RESEND_API_KEY` — optional. Without it the contact form returns `503` and shows the direct email address.
6. **Version control** — *Project → Settings → Version Control*:
   - Repository: `https://github.com/chadlyon/ZeroDriftCloud.git`
   - Base path: `.octopus`
   - Default branch: `main`
   - Authentication: a GitHub token with `Contents: Read and write`
   - Save. Octopus connects the project to this directory and reads the OCL from the default branch.

> **Bootstrap note:** Some Octopus versions write the project's current (empty) process to the repository when version control is first enabled, replacing the files here. If that happens, restore them from the commit that added this directory, push, and reload the project:
>
> ```sh
> git checkout <commit> -- .octopus
> git commit -m "Restore Octopus config as code"
> git push
> ```
>
> Octopus fetches the branch periodically, or reload the **Process** page to pick up the change immediately.

If the project already has steps, delete them before connecting version control so the OCL is the only source of truth.

The default channel is created automatically. You do not need extra channels because the lifecycle controls promotion.

## 3. Variables

Non-sensitive values are in `variables.ocl`; sensitive values are created in the Octopus UI.

| Variable | Scope | Default | Notes |
| --- | --- | --- | --- |
| `IMAGE_REPOSITORY` | All | `ghcr.io/chadlyon/zerodriftcloud` | Image built by CI. |
| `CONTAINER_NAME` | Preview / Production | `zerodriftcloud-preview` / `zerodriftcloud-production` | Per-environment container name. |
| `DOCKER_NETWORK` | All | `zerodriftcloud` | The docker network that bridges this with the reverse proxy container. |
| `HOST_PORT` | Preview / Production | `3003` / `3004` | Loopback port published by the container. Keep it distinct from other projects on the same instance. |
| `BIND_ADDRESS` | All | `127.0.0.1` | Use `0.0.0.0` only for an ALB that reaches the host directly. |
| `HEALTH_CHECK_PATH` | All | `/` | Path requested by the verify step. |
| `PUBLIC_URLS` | Preview / Production | `https://preview.zerodriftcloud.com/` / `https://zerodriftcloud.com/ https://www.zerodriftcloud.com/` | Space-separated public URLs requested by the Check public site step. |
| `PREVIEW_URL` | All | `https://preview.zerodriftcloud.com/` | Shown in the Production approval instructions. |
| `CONTACT_EMAIL` | All | `clyon@zerodriftcloud.com` | Contact form recipient. |
| `RESEND_FROM_EMAIL` | All | empty | Resend-verified sender, for example `Zero Drift Cloud Consulting <inquiries@zerodriftcloud.com>`. |

`RESEND_API_KEY`, `GitHub.ContainerRegistry.Username`, and `GitHub.ContainerRegistry.Token` are entered in the Octopus UI as sensitive variables. The deployment script wraps every reference to them in `#{if ...}...#{/if}` blocks because Octopus aborts variable binding when a referenced token does not exist. The GHCR credentials are used when both are present; otherwise the image is pulled anonymously. The container env file includes `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `CONTACT_EMAIL` only when they have values, so an unconfigured contact form keeps the intended `503` fallback.

To stop the preview site from sending real inquiries, scope `RESEND_API_KEY` to the `Production` environment only. Preview then follows the existing `503` fallback path. `CONTACT_EMAIL` and `RESEND_FROM_EMAIL` may also be scoped per environment if preview should use a different inbox or sender.

Until `RESEND_API_KEY`, `CONTACT_EMAIL`, and `RESEND_FROM_EMAIL` are all set, `POST /api/contact` returns `503` and the page shows the direct email address. That is intended behavior.

## 4. GitHub setup

Add these repository secrets (*Settings → Secrets and variables → Actions*):

| Secret | Value |
| --- | --- |
| `OCTOPUS_SERVER_URL` | Your Octopus instance URL, for example `https://octopus.example.com` |
| `OCTOPUS_API_KEY` | An Octopus API key with permission to create releases and deploy in the project's space |

Optionally add a repository variable named `OCTOPUS_SPACE` (defaults to `Default`).

The workflow uses the `v4` Octopus actions, which require Octopus Server `2022.3.5512` or newer.

The workflow `.github/workflows/deploy-preview.yml` runs on every push to `main`:

1. Builds the existing `Dockerfile` and pushes `ghcr.io/<owner>/zerodriftcloud:<version>` and `:latest`.
2. Creates an Octopus release with the same version and the OCL from the pushed commit.
3. Deploys the release to `Preview` and waits for the deployment task.

Run the workflow once, then make sure the GHCR package is visible to the Tentacles. A private package (the default for images pushed by Actions) needs `GitHub.ContainerRegistry.Token` with `read:packages`. A public package needs no extra variables: the deployment falls back to an anonymous pull.

## 5. Promote and roll back

1. Open `https://preview.zerodriftcloud.com`, then compare it with `https://zerodriftcloud.com`. The GitHub Actions run for the release should show **Smoke test Preview** passing.
2. In Octopus, open the project's release and choose **Deploy to Production**. The `Website` lifecycle blocks this until the same release has been deployed to Preview.
3. The deployment pauses at **Approve production release**, which runs only in Production. Its instructions show the release number and the CI release notes (image tag and commit). Assign the intervention to yourself and choose **Proceed**, or **Abort** to stop without changing Production.
4. After the container starts, **Verify site** checks the loopback port and **Check public site** confirms that the container runs this release and that `https://zerodriftcloud.com` and `https://www.zerodriftcloud.com` serve the site through DNS, TLS, and HAProxy. A failure here means the container is healthy but the public route is not.
5. To roll back, see [Roll back Production](#6-roll-back-production).

## 6. Roll back Production

A rollback deploys an earlier release to Production again. Nothing is reverted in Git, and no new release is built. Each release keeps the deployment process and `variables.ocl` values from its own commit, and the image tag `1.0.<run_number>` never changes. As a result, the old release runs exactly as it did before. Sensitive variables are the exception: they come from Octopus, so the old release uses their current values.

1. In Octopus, open **ZeroDriftCloud Web → Releases** and pick the last release that worked in Production. The project's **Overview** shows which release each environment runs. Every release here has already been deployed to Preview, so the lifecycle allows it.
2. Choose **Deploy to… → Production**.
3. At **Approve production release**, check that the release number is the one you picked, then choose **Proceed**. In a rollback you do not need to compare Preview first.
4. Wait for **Verify site** and **Check public site** to pass. **Check public site** fails unless the Production container carries the label of the release you deployed, so a passing step confirms the rollback.
5. Open `https://zerodriftcloud.com` and check that the problem is gone.
6. On the release you rolled back from, turn on **Prevent progression** and give the reason. Octopus then shows a warning on that release. The setting does **not** stop the release from being deployed to Production again, as the drill showed. Anyone who approves a Production deployment must still check the release number. Clear the setting once a fixed release replaces it.
7. Fix forward: merge the fix to `main`, let CI deploy the new release to Preview, then promote it as usual.

Keep these limits in mind:

- **The site is briefly down.** The deployment stops the old container before it starts the new one, so the site does not respond for a few seconds while the new container starts. HAProxy returns `503` during that time.
- **Older releases need to exist.** A rollback needs both the Octopus release and its GHCR image. Do not set an Octopus retention policy or a GHCR cleanup rule that would remove recent releases.
- **Releases from before 14 December 2026 (commit `578136b`) use the old deployment process.** That process has no approval step and no public site check. Check the site by hand after deploying one of them.
- **A rollback restores code only.** Changes to sensitive variables, HAProxy, DNS or Cloudflare must be undone where they were made.

### Drill record

| Date | From → to | Time to roll back | Time to restore | Problems |
| --- | --- | --- | --- | --- |
| 2026-12-19 | 1.0.31 → 1.0.30 → 1.0.31 | 32 s (task ServerTasks-500) | 34 s (task ServerTasks-501) | See below. |

Findings from the 2026-12-19 drill:

- **Each deployment took about half a minute, mostly at the approval step.** The rollback took 32 seconds, and 20 of them were spent at approval: 5 seconds to approve, and 15 more before Octopus resumed the deployment. The restore took 34 seconds, and 20 of them were spent at approval: 14 seconds to approve and 6 to resume. Replacing the container and running both checks took 12 to 14 seconds.
- **The site was down for a few seconds each time.** **Verify site** passed on its first try at most 4 seconds after the container was replaced in the rollback, and at most 6 seconds after in the restore.
- **The earlier image was still on the host.** `docker pull` reported `Image is up to date`, because `docker image prune -f` removes only untagged images. A rollback does not depend on downloading the image again, but the registry still has to be reachable for the login.
- **Prevent progression did not block a deployment.** With Prevent progression turned on, 1.0.31 showed a warning as expected. Octopus still allowed 1.0.31 to be deployed to Production, and the restore ran with the setting on. Octopus probably blocks only a promotion to a later phase of the lifecycle. Production is the last phase, and 1.0.31 had already been deployed there. Step 6 above now says not to rely on the setting.
- **Deploy container is marked as a warning.** `docker login` writes a warning to stderr that the password is stored unencrypted in `/root/.docker/config.json`, and Octopus logs anything on stderr as an error. As a result, every deployment reported **Deploy container** as a warning, which could hide a real one. *Fixed:* the step now logs in with a temporary `DOCKER_CONFIG` folder that is deleted when the script exits, and it shows the `docker login` output only when the login fails. The fix applies to releases built after this change. Releases built before it still show the warning.

Times are from choosing **Deploy** to **Check public site** passing, as shown in the Octopus task log.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| `docker pull` returns `401 Unauthorized` or `403` | Set both `GitHub.ContainerRegistry.Username` and `GitHub.ContainerRegistry.Token` (token scope `read:packages`), or make the GHCR package public. |
| Deployment fails with `The following tokens were unable to be evaluated` | A new sensitive variable was added to a script without an `#{if ...}` guard. Missing variables are falsy inside `#{if}`, but an unguarded `#{Variable}` aborts binding before the script runs. |
| `docker: command not found` | Docker is installed for the Tentacle account (`sudo dnf install -y docker`, group membership, or run the Tentacle as root). |
| Health check fails | The step prints the last 100 container log lines. Confirm the container starts on port `3000` and `/` renders the page. |
| `bind: address already in use` | Another process or container owns `HOST_PORT` on that instance. Pick an unused port in `variables.ocl` and update the reverse proxy. |
| Check public site fails but Verify site passed | The container is fine; the public route is not. Check DNS, the TLS certificate, and the HAProxy backend for that host name. The step runs on the instance itself, so the security group must also allow HTTPS from the instance's own public address. |
| Contact form returns `503` | `RESEND_API_KEY`, `CONTACT_EMAIL`, and `RESEND_FROM_EMAIL` must all be set; verify the sender domain with Resend. |
