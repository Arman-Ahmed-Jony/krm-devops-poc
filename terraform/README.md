# Terraform (Phase 2 scaffold)

This directory holds **infrastructure as code** for the future Laravel + Quasar deployment on AWS. Phase 1 only needs the Vue + Node todo app locally; nothing here is required to run `backend/` and `frontend/`.

## Layout (target)

- **`modules/frontend-infra`** — S3 (Option A: `dev/`, `qa/`, `prod/` roots, `releases/…`, `current`), CloudFront + OAC, IAM for pipeline sync/invalidation.
- **`modules/backend-infra`** — VPC (if custom), ALB, target groups, ASG + launch template, security groups, IAM instance profile; CodeDeploy app + deployment groups (**`dev`**: in-place/rolling; **`qa`/`prod`**: blue-green).
- **`modules/cicd`** — CodeStar Connections (GitHub), two **CodePipeline** definitions, **CodeBuild** projects, artifacts bucket, IAM.
- **`envs/<dev|qa|prod>/`** — Root modules per environment with `backend.tf` state pointing at the shared S3 bucket below.

## Remote state bootstrap

Before first full apply:

1. Create an S3 bucket and DynamoDB table for Terraform state (one-time; can be a tiny `bootstrap/` config or click-ops).
2. Configure remote state in each environment root (S3 bucket for state, DynamoDB for locking, and region).
3. Run `terraform init` with that backend.

## Current scaffold

`versions.tf`, `providers.tf`, `variables.tf`, and `main.tf` validate AWS provider configuration. Extend with the modules above when you introduce Laravel, Quasar, and pipelines.

## Commands

```bash
cd terraform
terraform init -backend=false   # local init without remote state
terraform validate
```

With credentials configured (`AWS_PROFILE` or env vars), `terraform plan` will succeed once resources are defined.
