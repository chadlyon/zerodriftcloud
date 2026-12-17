# GitHub Actions for CI, Octopus for CD

*A Jenkins guy splits build from deploy, and why your team might want to as well*

If you've spent years running Jenkins you've probably been asked some version of this question: "Should we move off Jenkins and what should we move to?" I've been asked it plenty. I've built and run delivery pipelines around Jenkins, AWS, Ansible, and Terraform for a long time so I had opinions. What I didn't have was hands-on time with the newer split that a lot of teams are landing on: GitHub Actions for CI and a dedicated deployment tool like Octopus Deploy for CD.

So I built one. Not a demo app but the real pipeline that now deploys this site, [Zero Drift Cloud](https://zerodriftcloud.com).

This article is for two kinds of readers:

- **Engineers choosing CI/CD tooling.** You'll get the actual design, the parts that broke, and a plain "use this if..." comparison of Jenkins, GitHub Actions, and Octopus.
- **Engineering leaders whose delivery process feels slower or riskier than it should.** You'll get the shape of a pipeline where releases are boring, every production change traces back to a reviewed commit, and a human still decides what goes live.

## Why I Built It on My Own Website

My original plan was to learn Octopus Deploy, Azure DevOps, and Bicep by building a small .NET app and deploying it through Azure DevOps and Octopus to an Azure App Service. I have some serious gripes with that setup but I'll save those for the next article :smirk:.

While on that journey I noticed a better lab sitting right in front of me. Zero Drift Cloud was already running on EC2 and deploying changes to it was still mostly manual. That's a familiar story. Plenty of teams have a production system that works fine while the path to production is a set of remembered shell commands.

Octopus could register a Tentacle (its "agent" in Jenkins terminology) on that instance and run deployment steps there. I didn't need to rebuild my infrastructure or invent a hypothetical app. I could start with the live site and automate the part that was missing: getting a known build onto the server, checking that it came up, and making production promotion deliberate.

## The Design at a Glance

![Deployment flow: a pull request is reviewed and merged, GitHub Actions builds and pushes a versioned image to GHCR and creates an Octopus release, Octopus deploys it to Preview automatically and to Production after a manual approval, and a Tentacle on a single EC2 instance replaces the right container behind HAProxy](deployment-flow.png)

The short version: **GitHub Actions owns CI. Octopus owns CD. One release number ties the two halves together.**

On a push (or PR merge) to `main`, the GitHub Actions workflow:

1. Builds the Docker image with Buildx.
2. Pushes a versioned image to GitHub Container Registry (GHCR) as `1.0.<run number>`, plus a `latest` tag.
3. Creates an Octopus release with the same version.
4. Deploys that release to Preview, waits for Octopus to finish, and runs a smoke test against the public Preview URL.

![GitHub Actions workflow showing the build and push, Octopus release, Preview deployment, and wait steps](github_build_action.png)

Octopus then runs its deployment steps on the EC2 target through the Tentacle. It pulls the image whose tag matches the release number, writes runtime settings to a permission restricted environment file, replaces the running container, and starts the new one. Then it verifies. The container has to be running, a request to the local site has to return the expected Zero Drift Cloud content, and the public URL has to serve the same release. A successful `docker run` isn't treated as proof that the site is up.

Preview and Production share one EC2 instance. Each environment runs its own named container, and HAProxy (also in Docker) routes traffic by the Host header. `preview.zerodriftcloud.com` goes to the Preview container and `zerodriftcloud.com` goes to Production. DNS points both names at the same instance. That keeps the hosting cheap while still giving me two real environments in the Octopus lifecycle.

The lifecycle makes Preview the required first phase. Production is a manual promotion of the release that already passed in preview smoke testing. It pauses for an explicit approval before it deploys production and smoke tests again.

![Octopus project dashboard showing the release progression through Preview and the manual Production promotion](octopus_zdc_dash.png)

The deploy script doesn't guess which image is newest. It pulls the tag matching `Octopus.Release.Number`. That single rule is what makes the whole thing trustworthy. The thing that runs in Production is byte for byte the thing that ran in Preview.

## Jenkins vs. GitHub Actions vs. Octopus: Which One Should You Use?

These tools overlap so the answer is "it depends on where you want the work, credentials, and operational load to live." Here's how I'd make the call.

| Decision | Choose it when... | Look elsewhere when... |
| --- | --- | --- |
| **Use Jenkins if...** | You already run it well, you need to orchestrate unusual or long-running jobs across many systems, or you have to stay fully self-hosted. Nothing else is as flexible. | Nobody on the team wants to own the Jenkins server, its plugins, upgrades, and credentials. That flexibility turns into a maintenance job and it usually lands on one person. |
| **Use GitHub Actions if...** | Your code is on GitHub and you want builds, tests, and artifacts triggered right from pull requests and merges with almost no infrastructure to run. This is the easiest CI win available to most teams today. | You need real environment modeling, approvals, promotion of the same build across stages and a clear picture of what is deployed where. You can script all of that in Actions but you end up building a deployment tool in YAML. |
| **Use Octopus Deploy if...** | You deploy to more than one environment, you want promotions and approvals to be first-class, and you want a dashboard that answers "which release is in Production?" without digging through logs. | You only ship to one place or your platform (Kubernetes with GitOps, a PaaS) already handles promotion. It adds server-side concepts and resources you have to learn and manage. |
| **Use Actions for CI and Octopus for CD if...** | You want each tool doing the job it's best at with a clean handoff between "build an artifact" and "deploy that artifact." This is what I chose here. | Your team can't take on two tools yet. Start with Actions alone and add a CD tool when promotions start to hurt. |

Coming from Jenkins I was used to the pipeline being the place that coordinates everything. With this split the GitHub workflow stays short and Octopus owns everything environment facing. The Tentacle makes the target explicit so Octopus can run the deployment on the EC2 instance without me writing a one-off SSH deployment into the GitHub workflow.

Actions and Octopus aren't competitors in this design. Actions knows about the commit and produces the image. Octopus knows about the targets and the release progression. Jenkins could build and deploy this app too and Actions could be stretched to do more of the deployment. The real choice is about responsibilities, not features.

## The Config and the Prompts Behind It

The automation lives in two places:

- `.github/workflows/deploy-preview.yml` defines the build, publish, release creation, Preview deployment, wait, and smoke test steps.
- `.octopus/` holds Octopus Config as Code: the deployment process, non-sensitive project variables, deployment settings, and a setup guide.

The deployment process does more than `docker pull` and `docker run`. It checks that required variables are present, confirms the Tentacle account can use Docker, supports authenticated or anonymous GHCR pulls, writes secrets only at deployment time, locks down the environment file, replaces the named container, and logs enough to diagnose a failed startup.

![Octopus Preview deployment task showing the deploy-container and verify-site steps](octopus_deploy_preview.png)

Some things don't live in the OCL files. Environments, deployment targets, the lifecycle, the project, the version control connection, and sensitive variables have to exist in the Octopus Server first. Config as Code covers the project not every shared Octopus resource. If you're evaluating Octopus then know that going in. It was the biggest gap between "files in a repo" and "a deployment that runs."

I used an AI agent to write most of the config. I didn't start with a giant prompt asking it to invent a pipeline. I described the outcome and the topology I wanted:

> "Create an Octopus deployment pipeline. This project will deploy to two environments: a Preview instance on Amazon Linux 2023 with an Octopus Tentacle, where I can review changes before promoting, and a live Production instance, also on Amazon Linux 2023 with a Tentacle."

That quote is lightly edited. I removed the hostnames but kept the substance. The agent then ran a short requirements interview. How should the app run on the targets? Where should Octopus pull its artifact from? Should CI be included? How should shared Octopus resources be bootstrapped? I chose Docker containers, GHCR, GitHub Actions to build and feed Octopus, and documented setup steps in the Octopus UI rather than a Terraform or CLI bootstrap script.

The first deployment exposed a gap between a Bash script and an Octopus script. Octopus processes its variable tokens before Bash ever sees the file. I pasted the exact failure back into the session:

> "Octopus is failing with the following: The following tokens were unable to be evaluated: `#{GitHub.ContainerRegistry.Username}`, `#{GitHub.ContainerRegistry.Token}`, `#{RESEND_API_KEY}`."

Some sensitive values were optional and hadn't been created yet, but the script referenced them unconditionally. The fix was to wrap optional references in Octostache `#{if ...}` guards, with a clear error if only one of the two registry credentials was present. The agent then checked the real OCL parse, ran the script against different combinations of missing and present credentials, ran Bash syntax checks, and reran the app's typecheck and production build.

What made the AI useful wasn't a magic one-shot prompt. I supplied the architecture, answered concrete design questions, and brought back the exact error when reality disagreed with the first draft. The important decisions stayed mine: Docker instead of a systemd Node install, GHCR instead of ECR, Actions as the CI feed, and Octopus as the deployment and promotion layer.

I still had to review the seams where systems with their own naming rules meet: the image path, project and environment names, environment slugs used for variable scoping, container and host ports, the Docker network, the health check content, and the app's real environment variable names. One non-obvious one: Docker image names must be lowercase so the workflow uses a lowercase image path instead of deriving it from a mixed-case GitHub repository name.

I treated the generated config as a draft to test not infrastructure to trust because it looked plausible. The checks that mattered were concrete. Does the image build? Does the Octopus release use the same tag? Can the Tentacle pull it? Does the container listen on the expected port? Does the URL return the expected page?

## What I Gained: A Safe Path from an Agent's Pull Request to Production

This is the part I'd point an engineering leader to.

I no longer carry changes onto a server by hand. An agent can work in the repository, make a change, and open a pull request. I review the diff and merge only what I want. GitHub Actions builds and publishes the image and Octopus deploys that exact release to Preview.

A few minutes later I can open the Preview site and see the merged change running in a production shaped environment: the same container, the same deployment process, the same runtime configuration, and the same reverse proxy that Production uses.

Going live is a deliberate approval and a button push in Octopus. Nothing gets built on the EC2 instance, nothing gets copied by hand, and there's no Git checkout on the server. Production gets the release that was already verified not a new build reconstructed on the target.

That matters more as teams lean on AI assisted development. Agents can produce changes faster than people can safely hand-deploy them. The pipeline gives the agent a fast, repeatable path from source to review while the merge and production decisions stay with a person. The pull request is where code gets inspected, Preview is where the merged change gets exercised, and Octopus is where promotion gets approved.

It also bought me:

- **A clear audit trail.** The commit identifies the change, GitHub Actions identifies the artifact, and Octopus ties that artifact to an immutable release and deployment task.
- **Environment parity.** Preview and Production run the same image and the same steps with environment scoped names, ports, and values.
- **A real rollback path.** If a release is wrong I promote an earlier known good release. No rebuild.
- **Less server maintenance.** The host only needs Docker, the Tentacle, and the shared routing. It doesn't need the app source.
- **A smaller manual surface.** Replacing, starting, and verifying containers happens the same way every time.

## Hardening It After the First Version

The first version worked but "the pipeline is green" only meant "the container started." Once the happy path was in place I closed the obvious gaps:

- **Pull request checks.** Every PR into `main` runs a typecheck, a production build, and a Docker build that has to pass a smoke test. No secrets are available to these jobs so untrusted changes can't reach deployment credentials.
- **A smoke test against Preview.** After each Preview deployment the workflow checks page sections, in-page links, static files, 404 handling, the booking link, and that the contact API rejects an empty submission without sending email.
- **A Production approval and public site check.** Production now pauses for an explicit approval and every deployment ends by confirming the running container's release label matches and that the public URLs serve the site.
- **Pinned and maintained Actions.** Third-party actions are pinned to commit SHAs and Dependabot opens weekly PRs to bump them.

Still on the list:

- **Observability.** Centralized logs, uptime checks for both hostnames, contact form delivery monitoring, and alerts on repeated health check failures.
- **Infrastructure as code for the host.** The app and deployment process are reproducible but HAProxy, EC2 provisioning, DNS, TLS, and security groups should move under Terraform or Bicep so I can rebuild the host, not just the app.
- **Rollback drills.** Promoting an older release works in theory. I want to test and document it on purpose before I need it.
- **Cleaner Preview isolation.** Clearly marked Preview values for analytics, robots headers, and third-party integrations so testing never creates production side effects.

None of these make the happy path faster. They raise confidence at the points where automation is usually weakest: third-party integrations, secrets, infrastructure drift, and what happens after a deploy. The question the pipeline should answer isn't "did the container start?" It's "can a visitor do the important things and did Production stay healthy after promotion?"

## What I Learned

A small real system is a better teacher than a large imaginary one. I set out to learn Octopus, Azure DevOps, and Bicep, and the live website handed me a real gap to close right away: the app ran fine but deploying it wasn't repeatable.

I learned how Octopus connects to a target through a Tentacle, how project Config as Code relates to shared server resources, and how variables and secrets flow into a container. I also got a clearer feel for splitting build from deploy. GitHub Actions publishes a versioned artifact. Octopus deploys that same release through Preview and then Production.

And I was reminded that the last ten percent is mostly naming and verification. Ports, environment slugs, image tags, variable names, permissions, and health checks are small on their own. Together they decide whether a green pipeline actually means the site is ready.

If you're weighing a move off Jenkins then my advice is to start with the boundary not the tool. Decide where "build an artifact" ends and "deploy that artifact" begins, then pick tools that make that handoff obvious. If your team is stuck somewhere in that decision or the pipeline you have makes every release feel risky, that's exactly the kind of problem I work on at [Zero Drift Cloud](https://zerodriftcloud.com). I'm always happy to help.
