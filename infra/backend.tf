# State lives in the S3 bucket that infra/bootstrap creates. The bucket and
# region come from backend.hcl:
#
#   terraform init -backend-config=backend.hcl
#
# use_lockfile keeps a lock object next to the state in S3, so two applies
# cannot run at once. It needs Terraform 1.10 or newer and no DynamoDB table.
terraform {
  backend "s3" {
    key          = "host/terraform.tfstate"
    encrypt      = true
    use_lockfile = true
  }
}
