# Vercel CLI setup

The root development dependency is the pinned Vercel CLI. Use `npm run` scripts and `npx vercel`; do not rely on a global CLI.

## Authentication

### Interactive login

```bash
npx vercel login
```

Complete the browser login. Then verify:

```bash
npm run check:auth
```

### Codespaces token

Create a Vercel access token in the Vercel account settings. Add it to GitHub Codespaces as a secret named `VERCEL_TOKEN`. Codespaces must expose it to this workspace.

Do not commit the token, put it in `.mcp.json`, put it in a README/example environment file, or print it. `npm run check:auth` only reports whether it is set and runs `vercel whoami`; it never prints the token.

## Scope

`VERCEL_SCOPE` is an optional non-secret team scope. Set it only when the intended deployment scope is known:

```bash
export VERCEL_SCOPE=team-slug
```

For a Codespaces secret, add `VERCEL_SCOPE` as a non-secret environment setting. If the account has multiple possible scopes and no scope is configured, use `vercel teams list` or the Vercel dashboard to identify the intended team, then set `VERCEL_SCOPE`. Do not assume a team.

## Verify

```bash
npm run check:auth
npm run check:sites
```

`check:auth` verifies the pinned CLI, checks `VERCEL_TOKEN`, and runs `vercel whoami`. Authentication is not established until `whoami` succeeds.
