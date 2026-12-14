# Bunge Bits

Frontend for the **Bunge Bits** project.

Built with [React Router](https://reactrouter.com), [Tailwind CSS](https://tailwindcss.com) and [ShadCN UI](https://ui.shadcn.com), and served by [Cloudflare Workers](https://developers.cloudflare.com/workers/).

---

## Tech Stack

- **React Router 7** – SSR React framework (the successor to Remix)
- **Cloudflare Workers** – hosting (`wrangler.jsonc`, entry `workers/app.ts`)
- **TypeScript**
- **Tailwind CSS**
- **ShadCN UI**

## Local Development Setup

### Install Dependencies

Requires a [pnpm](https://pnpm.io/installation) installation.

```bash
pnpm install
```

### Data

Bunge Bits no longer ingests new sittings: [Bunge Hub](https://bunge-hub.mwananchi.tech) succeeded it. The site serves a fixed snapshot of the published summaries from `app/data/` instead of querying a database. Search reproduces Postgres full-text search with the lexemes the snapshot carries.

To refresh the snapshot after editing a row in the `streams` table:

```bash
DIRECT_URL=postgres://... pnpm export-streams
```

### Start the Development Server

```bash
pnpm dev
```

### Preview and deploy

```bash
pnpm preview        # build, then serve the built Worker locally in workerd
pnpm deploy:worker  # build and deploy by hand (needs `wrangler login`)
```

Workers Builds deploys `main` on every push (root directory `ui`, build command `pnpm build`, deploy command `npx wrangler deploy`). The Plausible settings are `vars` in `wrangler.jsonc`; the Worker needs no secrets.
