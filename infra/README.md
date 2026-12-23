# Infrastructure

Terraform code for the host that runs the site: the EC2 instance, its security group, HAProxy, TLS, and the website's Cloudflare DNS records. It replaces the manual steps in [`.octopus/README.md`](../.octopus/README.md) one piece at a time (epic `ZeroDriftCloud-1iq`).

| Directory | Purpose | State |
| --- | --- | --- |
| `bootstrap/` | Creates the S3 bucket that holds the main state. Run it once. | Local file, not in Git |
| `.` (this directory) | The host, its network rules, DNS and TLS. | `s3://<state bucket>/host/terraform.tfstate` |

Existing resources are brought in with [`import` blocks](https://developer.hashicorp.com/terraform/language/import), not created again. A plan that wants to replace the instance or a DNS record is a mistake: stop and check before applying.

## Requirements

- Terraform 1.10 or newer (S3 state locking with `use_lockfile`).
- AWS credentials for the account that runs the host, set up with `aws configure sso` or `aws login` and selected with `AWS_PROFILE`.
- For the main configuration, a Cloudflare API token in `CLOUDFLARE_API_TOKEN`, limited to the `zerodriftcloud.com` zone.

No credentials go in files in this repository.

## 1. Create the state bucket (once)

```sh
cd infra/bootstrap
cp terraform.tfvars.example terraform.tfvars   # set aws_region to the host's region
terraform init
terraform apply
terraform output -raw backend_hcl > ../backend.hcl
```

The bucket is named `zerodriftcloud-tfstate-<account id>`. It has versioning, encryption, a public access block and a policy that refuses non-TLS requests. Old state versions expire after 90 days. `prevent_destroy` stops `terraform destroy` from deleting it.

The bootstrap state stays in `infra/bootstrap/terraform.tfstate` on the machine that ran it, and Git ignores it. If it is lost, nothing breaks: run `terraform import` for each resource in `bootstrap/main.tf` to rebuild it.

## 2. Use the main configuration

```sh
cd infra
cp terraform.tfvars.example terraform.tfvars   # same region as above
terraform init -backend-config=backend.hcl
terraform plan
```

`backend.hcl` and `terraform.tfvars` hold no secrets and can be committed once they are filled in.

## Checks

Pull requests run `terraform fmt -check` and `terraform validate` on both directories (see `.github/workflows/pr-checks.yml`). Run the same checks locally before pushing:

```sh
terraform fmt -check -recursive infra
terraform -chdir=infra init -backend=false && terraform -chdir=infra validate
terraform -chdir=infra/bootstrap init -backend=false && terraform -chdir=infra/bootstrap validate
```

Commit the `.terraform.lock.hcl` file each `init` writes, so every machine and CI use the same provider builds. Dependabot proposes provider updates weekly.
