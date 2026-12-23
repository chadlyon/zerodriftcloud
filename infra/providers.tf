# Credentials come from the environment, never from files in this repository:
#   AWS:        an AWS profile or SSO session (AWS_PROFILE), or AWS_ACCESS_KEY_ID
#               and AWS_SECRET_ACCESS_KEY.
#   Cloudflare: CLOUDFLARE_API_TOKEN, scoped to the zerodriftcloud.com zone.

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project   = "ZeroDriftCloud"
      ManagedBy = "terraform"
      Stack     = "infra"
    }
  }
}

provider "cloudflare" {}
