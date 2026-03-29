# Placeholder read-only data sources; remove or replace when adding modules.
data "aws_region" "current" {}

data "aws_caller_identity" "current" {}

output "aws_region" {
  value = data.aws_region.current.name
}

output "aws_account_id" {
  value = data.aws_caller_identity.current.account_id
}
