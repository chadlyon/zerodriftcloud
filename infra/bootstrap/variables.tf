variable "aws_region" {
  description = "Region for the state bucket. Use the same region as the host."
  type        = string
}

variable "noncurrent_version_days" {
  description = "Days to keep old versions of state files before S3 deletes them."
  type        = number
  default     = 90
}
