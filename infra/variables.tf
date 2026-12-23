variable "aws_region" {
  description = "Region the host runs in."
  type        = string
}

variable "cloudflare_zone_name" {
  description = "Cloudflare zone that serves the site."
  type        = string
  default     = "zerodriftcloud.com"
}
