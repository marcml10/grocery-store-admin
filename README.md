# Grocery Store Admin

Staff portal for managing the catalog and processing incoming orders.

## Local setup

This app expects the shared contracts repo at `../grocery-shared-contracts`.

```sh
cd ../grocery-shared-contracts && npm ci && npm run build
cd ../grocery-store-admin && npm ci && cp .env.example .env
npm run dev
```

Set these values in `.env`:

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | Yes | API base URL including `/api` |
| `VITE_SOCKET_URL` | Yes | API origin used for live order updates |

Build-time `VITE_*` values are public browser configuration. Staff credentials are checked by the API and must never be stored in this frontend.

## Checks and build

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

The deployable static site is generated in `dist/`. Configure the web host to serve `dist/` and rewrite unknown paths to `/index.html` for client-side routes. Build from a checkout that also contains the sibling shared contracts repo.
