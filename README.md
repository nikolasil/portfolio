# Portfolio

Personal portfolio site, served at https://iliopoulos.work.

## Stack

Next.js 16 (App Router, standalone output), React 19, TypeScript, MUI, Tailwind CSS 4, Nodemailer. Ships as an arm64 Docker image (Node 24) running on EC2.

## Commands

```bash
npm ci             # install
npm run dev        # dev server on http://localhost:3000
npm run lint       # ESLint
npm run typecheck  # tsc (on a fresh clone, run `npx next typegen` first)
npm run build      # production build
```

## Configuration

Environment variables:

- `GMAIL_USER`
- `GMAIL_APP_PASSWORD`
- `ADMIN_SECRET`

Runtime data is stored in `/app/data`. In production it is a volume mounted from `~/portfolio-data` on the host, which must be writable by uid 1001.

## Deploy

A push to `main` runs `.github/workflows/build-deploy.yml`:

1. Lint and typecheck, then build and push `ghcr.io/nikolasil/portfolio:latest` and `:<commit sha>`.
2. Over SSH, pull the new image (with a GitHub token that expires when the job ends), keep the running container as `portfolio-prev`, and start the new one (host port 8080).
3. Check that the site responds and `/app/data` is writable. On success, remove the previous container and old images.

## Rollback

A failed deploy rolls back to the previous container automatically. To undo a deploy that passed its checks, revert the commit and push to `main`.
