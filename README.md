# krm-devops-poc

Phase 1: a small **Vue 3** + **Node (Express)** todo app for local development. The repo is on **GitHub**. Phase 2 will add Laravel, Quasar, AWS CodePipeline, S3-hosted frontends per environment (Option A layout), and Terraform-defined infrastructure including blue-green deploys for QA/Prod (simple deploy for `dev`).

## Prerequisites

- Node.js 20+ (or current LTS)
- npm

## Run locally

### 1. API (backend)

```bash
cd backend
npm install
npm run dev
```

The API listens on **http://localhost:3000** by default. Override with `PORT`.

Optional: restrict CORS with `CORS_ORIGIN` (comma-separated origins). Defaults allow Vite dev server on port 5173.

### 2. Frontend

In another terminal:

```bash
cd frontend
npm install
# Optional: create frontend/.env from api-url.sample (defaults to http://localhost:3000)
cp api-url.sample .env
npm run dev
```

Open the URL Vite prints (usually **http://localhost:5173**). Set `VITE_API_URL` in `.env` if the API runs elsewhere.

## API contract

| Method | Path | Body | Response |
|--------|------|------|----------|
| `GET` | `/health` | — | `{ "status": "ok" }` |
| `GET` | `/api/todos` | — | `[{ id, text, completed }, ...]` |
| `POST` | `/api/todos` | `{ "text": string }` | `201` + todo |
| `PATCH` | `/api/todos/:id` | `{ text? , completed? }` | updated todo |
| `DELETE` | `/api/todos/:id` | — | `204` |

Todos are stored **in memory**; restarting the API clears them.

## Git branch strategy (Phase 2 pipelines)

Use **`dev`**, **`qa`**, and **`prod`** on GitHub and align them with AWS targets:

| Branch | Frontend (S3 prefix / bucket) | Backend |
|--------|--------------------------------|---------|
| `dev` | `dev/` | Simple deploy (no blue-green) |
| `qa` | `qa/` | Blue-green (ALB + CodeDeploy) |
| `prod` | `prod/` | Blue-green (ALB + CodeDeploy) |

Feature branches merge via PR into `dev`, then promote `dev` → `qa` → `prod` as your process requires. CI/CD details will live in Terraform + `buildspec` / pipeline config in a later change.

## Terraform

See [terraform/README.md](terraform/README.md) for layout and bootstrap notes for remote state. Full modules (S3, CloudFront, dual CodePipelines, EC2 ASG, CodeDeploy) are added when you wire Laravel/Quasar to AWS.
