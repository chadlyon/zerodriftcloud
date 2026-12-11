# Automating For Me: Octopus, GitHub Actions, and a Website that Needed a Pipeline

## Introduction: The Best Lab was the Website I Already Had

I wanted to get hands-on with a different part of the delivery stack. My background was built around Jenkins, AWS, Ansible, and Terraform. I knew how those tools fit together, but I also wanted to learn Octopus Deploy, Azure DevOps, and Bicep by using them to solve a real problem instead of just reading about them.

I first wrote a .NET web application and automated its deployment through Azure DevOps with Octopus deploying to an Azure App Service which I have some serious gripes with but I'll save those gripes for my next article :smirk:. A small app would give me something concrete to build, package, and release. But while I was working on that, I noticed a more immediate opportunity: I already had [Zero Drift Cloud](https://zerodriftcloud.com) running on EC2, and deploying changes to it was still largely a manual task.

That was the moment the learning project became useful. I could install an Octopus Tentacle on the instance, register it with my Octopus Server, and use that target to run deployment steps there. I didn't have to begin by rebuilding my infrastructure or inventing a hypothetical application. I could start with the live website and automate the part that was missing: getting a known build onto the server, checking that it came up, and making production promotion deliberate.

The end result is a two-part pipeline. GitHub Actions builds and publishes the container, creates an Octopus release, and deploys it to Preview. Octopus handles the deployment process on the EC2 target. After Preview is verified, I can promote that same release to Production.

This isn't a claim that I finished learning Azure DevOps or Bicep in one project. It was a practical detour: I got to understand Octopus in the context of a real deployment, while keeping the scope small enough to finish.

## What the Automation Does

The website is packaged as a Docker image. On a push to `main`, the GitHub Actions workflow:

1. Checks out the repository and builds the image with Docker Buildx.
2. Pushes a versioned image to GitHub Container Registry (GHCR), along with a `latest` tag.
3. Uses the same version (`1.0.<GitHub run number>`) to create an Octopus release.
4. Deploys that release to the `Preview` environment and waits for the Octopus task to finish.

![GitHub Actions workflow showing the build and push, Octopus release, Preview deployment, and wait steps](github_build_action.png)

Octopus then runs two Bash steps on a deployment target with the `zero-drift-web` role. The first pulls the image, writes the runtime settings to a permission restricted environment file, replaces the existing container, and starts the new one. The second checks that the container is running and retries an HTTP request to the local site. It considers the check successful only when the page responds and contains the expected Zero Drift Cloud content.

Preview and Production use separate named containers, while both containers listen internally on port `3000`. Both environments share the same EC2 instance. HAProxy also runs in Docker and routes traffic to the appropriate named container based on the hostname in the HTTP host header. Preview traffic goes to the Preview container, and production traffic goes to the Production container. DNS points the hostnames at the shared instance, so the Octopus lifecycle can promote releases between environments without giving each environment a separate application target on separate hosts.

The container deployment uses separate host ports and environment-scoped container names so the two services do not conflict. The Octopus lifecycle makes Preview the required first phase; Production is a manual promotion of the release that already passed there.

![Octopus project dashboard showing the release progression through Preview and the manual Production promotion](octopus_zdc_dash.png)

A useful boundary emerged: GitHub Actions is responsible for building and publishing an artifact; Octopus is responsible for deploying that artifact to an environment and managing its promotion. The release number ties those halves together. The deploy script doesn't guess which image is newest, it pulls the tag matching `Octopus.Release.Number`.

## The Config and the Prompts Behind It

The automation is represented by two kinds of configuration:

- `.github/workflows/deploy-preview.yml` defines the build, publish, release creation, Preview deployment, and wait steps.
- `.octopus/` contains Octopus Config as Code: the deployment process, non-sensitive project variables, deployment settings, schema version, and a setup guide.

The deployment process deliberately does a little more than `docker pull` and `docker run`. It checks that required variables are present, confirms Docker is available to the Tentacle account, supports either authenticated or anonymous GHCR pulls, writes secrets only at deployment time, sets restrictive environment file permissions, replaces the named container, and logs enough information to diagnose a failed startup. The verification step then checks the container and polls the loopback URL rather than assuming that a successful `docker run` means the website is ready.

![Octopus Preview deployment task showing the deploy-container and verify-site steps](octopus_deploy_preview.png)

Some details live outside the OCL files. The Octopus environments, deployment targets, lifecycle, project, version-control connection, and sensitive variables have to exist in the Octopus Server. The OCL is project configuration as code, not a way to conjure every shared Octopus resource into existence. That distinction was an important part of getting from files in a repository to a deployment that could actually run.

I didn't begin with a giant prompt asking AI to invent a pipeline. I described the outcome and the deployment topology I wanted:

> “Create an Octopus deployment pipeline. This project will deploy to two environments: a Preview instance on Amazon Linux 2023 with an Octopus Tentacle, where I can review changes before promoting, and a live Production instance, also on Amazon Linux 2023 with a Tentacle.”

That quote is lightly edited for publication: I removed the site specific hostnames but kept the substance of the original request. The topology changed along the way: in the final setup, Preview and Production share a single instance and a single Tentacle target instead of running on two separate hosts. The next useful step was a short requirements interview. The assistant asked how the app should run on the targets, where Octopus should pull its artifact, whether I wanted CI included, and how shared Octopus resources should be bootstrapped. I chose Docker containers, GitHub Container Registry, GitHub Actions to build and feed Octopus, and documented setup steps for the Octopus UI rather than a Terraform or CLI bootstrap script.

That exchange turned a broad goal into an implementation plan: build and push the image in GitHub Actions; create an Octopus release using the same version; deploy automatically to Preview; leave Production as a manual promotion; and document the environments, Tentacles, lifecycle, project, and version control connection that must exist in Octopus.

The generated files followed that division of work. GitHub Actions checks out the source, builds and tags the image, pushes it to GHCR, creates the release, deploys to Preview, and waits for Octopus to finish. The OCL deployment process runs on the Tentacle: it pulls the release's image tag, writes runtime settings to a protected env file, replaces the container, and verifies that the local website responds. The runbook explains the setup that can't be expressed just in the project's OCL files.

The first deployment also exposed a useful gap between a script and an Octopus script. Octopus processes variable tokens before Bash sees the file. I pasted the exact failure back into the session:

> “Octopus is failing with the following: The following tokens were unable to be evaluated: `#{GitHub.ContainerRegistry.Username}`, `#{GitHub.ContainerRegistry.Token}`, `#{RESEND_API_KEY}`.”

That narrowed the issue down to variable binding: some sensitive values were optional and hadn't been created yet, but the script referenced them unconditionally. The fix was to put optional references inside Octostache `#{if ...}` guards, with a clear error if only one of the two registry credentials was present. That way, Octopus doesn't try to evaluate a missing token in a branch it doesn't need. The session then checked the real OCL parse, exercised the script with different combinations of missing and present credentials, ran Bash syntax checks, and reran the app's typecheck and production build.

What made the AI useful wasn't a magical one shot prompt. I supplied the target architecture, answered concrete design questions, and brought back the exact error when reality disagreed with the first draft. The agent could research the OCL format and iterate on the config, but the important decisions stayed explicit: Docker rather than a systemd Node install, GHCR rather than ECR, Actions as the CI feed, and Octopus as the deployment and promotion layer.

There were still details I had to review because they join systems that each have their own naming and rules: the image path, Octopus project and environment names, environment slugs used for variable scoping, container and host ports, Docker network, health-check content, and the app's actual environment variable names. One especially non-obvious detail: Docker image repository names must be lowercase (tags can be mixed case), so the workflow uses a lowercase image path rather than blindly deriving one from a mixed-case GitHub repository name.

I treated the generated config as a draft to test, not as infrastructure to trust because it looked plausible. The checks that mattered were concrete: does the image build, does the Octopus release use the same tag, can the Tentacle pull it, does the container listen on the expected port, and does the URL return the expected page?

## Octopus vs. Jenkins vs. GitHub Actions

These tools overlap, but they come from different starting points. My takeaway isn't that one replaces the others; it's that each makes a different part of delivery feel natural.

| Tool | Where it fit in this project | What I like | What I would keep in mind |
| --- | --- | --- | --- |
| **Jenkins** | The familiar baseline from my prior work | Flexible, extensible, and capable of coordinating almost any build or deployment workflow | You own the Jenkins service, plugin choices, upgrades, credentials, and much of the surrounding operational care. Flexibility can mean more decisions to make and maintain. |
| **GitHub Actions** | Build and publish the website image; create the Octopus release; request the Preview deployment | Close to the source repository, easy to trigger from Git events, and convenient access to marketplace actions and repository permissions | It can deploy too, and GitHub Environments add protection rules and required reviewers, but environment modeling, release promotion, and target coordination may need more workflow code or integrations depending on the setup. |
| **Octopus Deploy** | Run deployment steps on the EC2 Tentacle, verify the site, and manage Preview-to-Production promotion | A deployment focused view of projects, targets, environments, variables, and release progression; Config as Code keeps project process and variables reviewable | It has its own server-side resources and concepts to learn. Config as Code doesn't mean every shared resource or secret is automatically defined in the repo. |

Coming from Jenkins, I was used to thinking of a pipeline as the place that coordinates everything. With this split, the GitHub workflow stays relatively short and Octopus owns the environment facing part. The Tentacle connection makes the target explicit: Octopus can run the deployment on the EC2 instance without me writing a one-off SSH deployment in the GitHub workflow.

In the real setup, Preview and Production share that instance rather than representing separate hosts. HAProxy runs in Docker and uses the host header to select the corresponding container. One route for Preview and one for Production while DNS sends each public hostname to the shared EC2 address.

GitHub Actions and Octopus aren't competitors in this design. Actions knows about the commit and produces the image; Octopus knows about the deployment target and release progression. Jenkins could also build and deploy this application, and GitHub Actions could be made to perform more of the deployment itself. The choice is about where I want the responsibilities, credentials, and operational model to live.

## What I Gained: A Safe Path from an Agent's Pull Request to Production

The biggest improvement is that I no longer have to be the one manually carrying a change from a repository onto a server. An agent can now work in the repository, make a change, and open a pull request. I can review the diff, merge only the code I want, and let GitHub Actions build and publish the image and Octopus deploy that exact release to Preview.

A few minutes later, I can open `preview.zerodriftcloud.com` and see the merged result in the real deployment environment. That turns preview from a local approximation into a production shaped checkpoint: the same image, the same deployment process, the same runtime configuration structure (with Preview-scoped values), and the same reverse proxy that Production uses, with its own route.

Once that Preview deployment passes, making the change live is a deliberate button push in Octopus. I don't need to build the Docker image on the EC2 instance, copy files by hand, log in to make replacements, or keep Git on the server. Production promotion deploys the previously verified release, not a different build reconstructed on the target.

That distinction matters for agent assisted development. The agent gets a fast, repeatable path from source to review, while I retain the merge and production decisions. The pull request is where code gets inspected, Preview is where the merged change gets exercised, and Octopus is where the environment promotion gets approved.

The system has other useful properties too:

- **A clear audit trail:** commits identify the source change, GitHub Actions identifies the artifact, and Octopus ties that artifact to a release snapshot and deployment task.
- **Environment parity:** Preview and Production use the same image and deployment steps, with environment scoped names, ports, and runtime values.
- **A rollback path:** if a release is wrong, an earlier known good release can be promoted again without rebuilding it, as long as its image tag is still in GHCR and hasn't been overwritten.
- **Less server maintenance:** the EC2 host only needs Docker, the Tentacle, and shared routing infrastructure. It does not need the application source or a Git checkout.
- **A smaller manual surface:** replacing, starting, and verifying containers is handled consistently instead of being performed through a sequence of remembered shell commands.

In practice, this is what I wanted before I even thought about the tools: a trusted workflow that lets software changes move quickly without removing human judgment. An agent can prepare and demonstrate the change, but I decide whether it gets merged and whether the verified result gets promoted live.

## Improvements I Can Make Next

The pipeline is useful, but it is only the first reliable version of a delivery system. Several improvements would make it safer and more representative of how the site behaves in Production:

- **Add a richer Preview verification suite:** The current smoke check confirms that the container is running and the page contains expected content. Next, I would verify meaningful user journeys: the contact form returns the correct success or setup-required response, the booking link resolves to the expected destination, primary navigation reaches the correct sections, downloads load, and critical pages return successful HTTP responses. Where a real third-party service is involved, Preview can use test credentials or a deliberate safe failure path so an automated check doesn't send real inquiry data.
- **Make Production promotion include an approval and verification stage:** A human approval could require the Preview smoke tests to have passed, an artifact provenance check to succeed, and a short Production health check to complete after deployment. I could also require an explicit confirmation of what is being promoted (release number, commit SHA, image digest, and preview URL) so the one-click action is informed rather than blind.
- **Gate pull requests before deployment:** GitHub branch protection could require a clean build and typecheck for pull requests. For larger UI changes, a Playwright or browser based suite could run against a disposable preview environment or the container built by the workflow. I would keep secrets and production credentials out of pull-request jobs, especially for untrusted fork contributions.
- **Improve rollback and recovery:** The same immutable release flow can already serve as a rollback mechanism. I can document and test that procedure explicitly, monitor container health after promotion, and consider an automatic rollback or manual stop-the-show rule if critical checks fail after deployment.
- **Add observability around the full pipeline.** Container logs are the first recovery tool, but I can add centralized log collection, uptime checks for both hostnames, HTTP metrics, contact-form delivery monitoring, and alerts for repeated health-check failures or elevated error rates.
- **Protect and harden the delivery boundary:** I can pin GitHub Actions to reviewed versions or commit SHAs, minimize workflow permissions, rotate Octopus and GHCR credentials on a schedule, scan images for vulnerabilities, and scope secrets to Preview or Production where appropriate. I can also ensure the agent and pull-request workflows cannot access deployment credentials unless a merge has occurred.
- **Treat infrastructure as code more completely:** The Docker container and Octopus process are now reproducible, but HAProxy, EC2 provisioning, DNS, TLS certificates, security groups, and shared Docker networks can eventually move under Terraform or Bicep. That would help rebuild the host, not just rebuild the application, and close the gap in the original infrastructure learning goal.
- **Promote only from a successful Preview release:** The existing lifecycle already blocks promotion until Preview succeeds, but I can make that rule more visible and more strongly encoded with release channels, a required approval step, and status links to the Preview run and Octopus task.
- **Separate more of Preview and Production behavior:** Preview already uses its own container and host routing. It can also use clearly marked preview values for robots headers, contact-form email settings, analytics, and third-party integrations, reducing the chance that testing creates production side effects.

Most of these improvements are not about making the happy path faster. They are about increasing confidence at the points where automation is weakest: third-party integrations, browser behavior, secrets, infrastructure drift, and post deployment failures. The next version of the pipeline should not just answer, “Did the container start?” It should answer, “Can a visitor complete the important actions, and did the live environment remain healthy after promotion?”

## What I Learned

The biggest lesson was that a small real system is a better teacher than a large imaginary one. I started out wanting to explore Octopus Deploy, Azure DevOps, and Bicep, but the live website exposed an actual gap I could close immediately: the application was running, while its deployment process was not yet repeatable.

I learned how Octopus connects a deployment target through a Tentacle, how project-level Config as Code relates to shared Octopus resources, and how environment variables and sensitive values flow into a container. I also got a clearer feel for separating build from deployment: GitHub Actions publishes a versioned artifact; Octopus deploys that same release through Preview and then Production.

And I was reminded that the final ten percent is mostly careful naming and verification. Ports, environment slugs, image tags, variable names, permissions, and health checks are small details individually. Together, they determine whether “the pipeline is green” actually means the site is ready.

This gave me a useful foundation and a better next lab. I can now continue exploring the Azure DevOps and Bicep parts of the original goal with a working deployment pattern and a clearer sense of what I want those tools to teach me.
