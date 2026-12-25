# AGENTS.md — Contributor & AI Agent Guide for LittleNote

LittleNote is a lightweight, self-hosted shared workspace for humans and AI agents over **MCP (Streamable HTTP)**, built with **pure PHP 8.2+**, **PDO SQLite (WAL)**, and **Vanilla JS/CSS** — zero Composer or npm dependencies.

## Architecture

- `src/bootstrap.php` — Configuration loader/atomic writer (`private/config.php`), auto origin/base-path detection, SQLite WAL initialization, session auth, CSRF & Origin guards, rate limiting, security headers.
- `src/service.php` — Core domain logic: first-run setup wizard, SQLite `members` CRUD, `projects` CRUD with optimistic locking (`expected_version`), `messages` with `client_request_id` idempotency, monthly activity calendar aggregation, settings management, and verified SQLite backups (`VACUUM INTO` + `PRAGMA integrity_check`).
- `public/index.php` — Single-page HTML shell (Setup Wizard, Login, Main Workspace, Project Modal, MCP & Agents Modal, Settings Modal).
- `public/api.php` — Authenticated JSON API for the web frontend.
- `public/mcp.php` — Streamable HTTP MCP server (`2025-03-26`, `2025-06-18`, `2025-11-25`) dynamically querying active SQLite `members` for `tools/list` and `tools/call`.
- `public/style.css` & `public/app.js` — Zero-dependency frontend with built-in EN / 简体中文 i18n, auto-matched local SVG provider avatars (`public/assets/avatars/`), and quiet `./private/config.php` exposure self-check.
- `router.php` — Local dev router supporting both root (`/`) and subdirectory (`/littlenote/`) paths.
- `bin/backup.php` — Optional CLI backup script for cron jobs.

## Core Design Principles

1. **Zero Build / Zero Dependencies**: Keep runtime free of Composer, npm, Node build steps, or external CDN JavaScript. Standard PHP 8.2+ with `pdo_sqlite` and Vanilla JS/CSS only.
2. **Security by Default**:
   - Store secrets and SQLite data strictly inside `private/` (`0700` dir, `0600` files) outside `public/`.
   - Always enforce CSRF tokens (`X-CSRF-Token`), `Origin` checks, `HttpOnly` + `SameSite=Strict` cookies, `password_hash` / `password_verify`, and SHA-256 `hash_equals` for Bearer tokens.
   - Never expose `mcp_token` on unauthenticated endpoints.
   - Always invalidate OPcache (`opcache_invalidate`) when atomically updating `private/config.php`.
3. **Concurrency Safety**:
   - Project card edits must require `expected_version` and fail with HTTP 409 (`version_conflict`) rather than silently overwriting concurrent changes.
   - MCP write tools (`create_project`, `post_message`) must preserve `client_request_id` idempotency.
4. **Hosting Portability**:
   - Keep every route, cookie path, and asset path working cleanly at both webroot `/` and any subdirectory such as `/littlenote/`.

## Local Development & Testing

Run locally:
```bash
php -S 127.0.0.1:8767 router.php
```
Then open `http://127.0.0.1:8767/` (or `http://127.0.0.1:8767/littlenote/`).

Run the full integration test suite (uses an isolated temporary directory, leaves the repo clean):
```bash
node tests/integration.mjs
```

Before opening a pull request, ensure:
- `php -l` passes on all PHP files in `src/`, `public/`, `bin/`, and `router.php`.
- `node tests/integration.mjs` passes 100%.
- Both EN and 中文 UI strings are updated for any new user-facing controls.
- No secrets, SQLite files, or `private/` files are committed.
