# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is `n8n-nodes-clio`, an n8n community node package that integrates with the Clio legal practice management API (v4). It provides OAuth2 authentication and CRUD operations for core Clio resources.

## Build & Dev Commands

```bash
npm run build          # Compile TypeScript to dist/
npm run build:watch    # Watch mode for development
npm run lint           # Lint TypeScript files
npm run lint:fix       # Auto-fix lint issues
```

### Local Testing with n8n

```bash
npm run build
npm link
cd ~/.n8n && npm link n8n-nodes-clio
# Restart n8n
```

## Architecture

### n8n Node Structure

This follows the standard n8n community node package pattern:

- **`credentials/`** — OAuth2 credential definition. Clio uses Authorization Code flow with regional server support (US, CA, EU, AU). The credential extends n8n's built-in `oAuth2Api`.
- **`nodes/Clio/Clio.node.ts`** — Main node class implementing `INodeType`. Uses an imperative `execute()` method (not declarative routing) for full control over Clio's API patterns.
- **`nodes/Clio/GenericFunctions.ts`** — Shared API request helpers. `clioApiRequest` handles single requests; `clioApiRequestAllItems` handles offset-based pagination (max 200 per page).
- **`nodes/Clio/descriptions/`** — Each file exports `*Operations` (the operation dropdown) and `*Fields` (the operation-specific parameters) for one resource.

### Clio API Conventions

- Base URL pattern: `https://{region}.app.clio.com/api/v4/{resource}.json` (US has no region prefix)
- All write requests wrap the payload in `{ data: { ... } }`
- Responses return `{ data: {...} }` for single items, `{ data: [...], meta: { paging: {...} } }` for lists
- Field names use snake_case in the API but camelCase in node parameters
- Nested relationships use `{ id: number }` objects (e.g., `client: { id: 123 }`)
- Rate limit: 50 req/min during peak hours; respect `Retry-After` header on 429s

### Supported Resources

Contact, Matter, Task, Activity (time/expense entries), Calendar Entry, Note, Bill — each with standard CRUD operations (Bill is read/update only).

### Adding a New Resource

1. Create `nodes/Clio/descriptions/NewResourceDescription.ts` exporting `newResourceOperations` and `newResourceFields`
2. Import and spread into `properties` array in `Clio.node.ts`
3. Add resource option to the resource dropdown
4. Add the resource handler block in the `execute()` method
5. Clio API docs: https://docs.developers.clio.com/api-docs/

### Package Configuration

The `n8n` field in `package.json` registers compiled credential and node files from `dist/`. The `n8nNodesApiVersion` is `1`. The package must include `"n8n-community-node-package"` in keywords for npm discoverability. `n8n-workflow` is a peer dependency.
