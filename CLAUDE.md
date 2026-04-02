# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is `n8n-nodes-clioapi`, an n8n community node package that integrates with the Clio legal practice management API (v4). It provides OAuth2 authentication, CRUD operations for 13 Clio resources, and a webhook-based trigger node.

## Build & Dev Commands

```bash
npm run build          # Compile TypeScript to dist/ and copy SVG assets
npm run build:watch    # Watch mode (TypeScript only, won't copy SVGs)
npm run lint           # Lint TypeScript files
npm run lint:fix       # Auto-fix lint issues
```

### Local Testing with n8n

```bash
npm run build
npm link
cd ~/.n8n && npm link n8n-nodes-clioapi
# Restart n8n
```

## Architecture

### n8n Node Structure

- **`credentials/ClioOAuth2Api.credentials.ts`** — OAuth2 credential with dynamic regional URLs (US, CA, EU, AU). Uses `$self["region"]` expressions to resolve authorize/token endpoints at runtime. Extends n8n's built-in `oAuth2Api`. Includes a credential test against `/users/who_am_i`.
- **`nodes/Clio/Clio.node.ts`** — Main node class (13 resources). Uses imperative `execute()` method. Includes `methods.loadOptions` for dynamic dropdown lookups (contacts, matters, users).
- **`nodes/Clio/ClioTrigger.node.ts`** — Webhook-based trigger node. Handles Clio's handshake protocol (`X-Hook-Secret` header echo), webhook lifecycle (create/check/delete via `webhookMethods`), and 30-day expiry.
- **`nodes/Clio/GenericFunctions.ts`** — `clioApiRequest` (single requests), `clioApiRequestAllItems` (offset-based pagination, 200/page), `defaultFields` (per-resource field strings), `getBaseUrl` (region resolver).
- **`nodes/Clio/descriptions/`** — Each file exports `*Operations` and `*Fields` arrays for one resource, spread into the main node's `properties`.

### Clio API Conventions

- Base URL: `https://{region}.app.clio.com/api/v4/{resource}.json` (US omits region prefix)
- `fields` query parameter is required on every GET/POST/PATCH for meaningful responses (API returns only `id` + `etag` without it). Default fields per resource are defined in `GenericFunctions.ts`.
- Write requests wrap payloads in `{ data: { ... } }`. Responses return `{ data: {...} }` for singles, `{ data: [...], meta: { paging: {...} } }` for lists.
- Nested relationships use `{ id: number }` objects (e.g., `client: { id: 123 }`)
- Nested field selection uses curly braces: `matter{id,description}` (one level only)
- Rate limit: 50 req/min during peak hours; `Retry-After` header on 429s
- Webhooks expire after max 31 days and require HTTPS URLs

### Adding a New Resource

1. Create `nodes/Clio/descriptions/NewResourceDescription.ts` exporting `newResourceOperations` and `newResourceFields`
2. Add default fields string to `defaultFields` in `GenericFunctions.ts`
3. Add endpoint mapping to `resourceToEndpoint` and `resourceToFieldsKey` in `Clio.node.ts`
4. Import and spread into `properties` array, add resource option to the dropdown
5. Add the resource handler block in the `execute()` method
6. Register in `package.json` if it's a new node file (not needed for resources on the existing Clio node)

### Build Gotcha

TypeScript does not copy non-TS assets. The build script has a manual `cp` step to copy `clio.svg` into `dist/`. If you add new SVG or JSON assets outside of `nodes/**/*.json` (which tsconfig includes), you must add a copy step.

### Package Configuration

The `n8n` field in `package.json` registers both node files (`Clio.node.js` and `ClioTrigger.node.js`) and the credential. Published to npm as `n8n-nodes-clioapi`.
