# Storefront deployment report

Generated from the current workspace state.

| Application | Extraction | Build | Vercel project | Preview URL | Status |
|---|---|---|---|---|---|
| Epic | Successful | Successful | acc-epic-storefront-preview | None | Blocked: authentication unavailable |
| Medusa | Successful | Failed: missing publishable key | acc-medusa-storefront-preview | None | Blocked: authentication unavailable; backend env unavailable |
| Hydrogen | Successful; full monorepo preserved | Successful: official React Router template | acc-hydrogen-storefront-preview | None | Blocked: authentication unavailable |
| Saleor | Successful | Local pnpm shim mismatch; rerun pending | acc-saleor-storefront-preview | None | Blocked: authentication unavailable; Saleor endpoint unavailable |
| NextShopKit | Successful | Failed: missing Shopify API response/credentials | acc-nextshopkit-storefront-preview | None | Blocked: authentication unavailable; Shopify credentials unavailable |

## Repository locations

- Epic: `sites/epic-storefront`
- Medusa: `sites/medusa-storefront`
- Hydrogen: `sites/hydrogen-storefront` (full Shopify Hydrogen monorepo; runnable official React Router template at `templates/react-router`)
- Saleor: `sites/saleor-storefront`
- NextShopKit: `sites/nextshopkit-storefront`

## Current blockers

- `VERCEL_TOKEN` is unset.
- CLI authentication is logged out.
- No Vercel scope is configured.
- The current workspace has no verified Vercel account/team.
- Medusa requires a reachable Medusa backend and publishable key.
- Saleor requires a reachable GraphQL endpoint and channel.
- NextShopKit requires Shopify Storefront API credentials.
- Hydrogen template can use tokenless mock.shop for a safe preview, but real-store integration requires Shopify credentials.

No preview URL is reported because no actual deployment result was obtained and verified.

## Validation details

- Epic: production build succeeded; lint failed on 17 existing React/ESLint errors.
- Medusa: build stopped at missing `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`; lint stopped at the same required environment check.
- Hydrogen: official React Router template production build succeeded; monorepo lint passed; script tests passed 97/97.
- Saleor: dependencies installed; local build was initially blocked by a pnpm shim mismatch, then exact pnpm 10.28.1 was activated; lint stopped because `NEXT_PUBLIC_SALEOR_API_URL` is missing; unit tests ran 798 passing tests, with 14 suites failing because generated `@/gql/graphql` files were absent.
- NextShopKit: production build compiled but prerender failed because Shopify API data/credentials were unavailable; lint passed with warnings.
