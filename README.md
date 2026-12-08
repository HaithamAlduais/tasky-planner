# Tasky Planner for Cloudflare Workers Free

Deploy this package into the existing `tasky-planner` Worker, never another Worker. The default configuration sets `LIVE_WRITES=0`; deployment checks transport only and cannot change Notion, calendar events, protected time, or the user's tasks. This is not yet a live integration.

## Verify / build
- `npm install`
- `npm test`
- `npm run bundle:check`

## Publish safely
Use Cloudflare Workers Builds pointing to this one private source repository, or Wrangler with an Editor token restricted to the existing `tasky-planner` Worker. For CLI deployment, set `CLOUDFLARE_ACCOUNT_ID` to the selected Cloudflare account and supply the temporary `CLOUDFLARE_API_TOKEN` securely from the terminal environment, not as a literal on a command line, in chat, in source, or in this archive. Run `npm run deploy`, verify `GET /health`, then remove/revoke any temporary deploy token. No paid settings, custom domains, unrelated Workers, or existing records should change.

## Production connection (not included in this package)
Supply NOTION_SCOPE_JSON securely at runtime with queue, goals, milestones, periods, proposals (distinct data source UUIDs) and readerDatabases (exact four database UUIDs). The repository has no workspace or database IDs. Keep separate scoped Notion reader and proposal-writer credentials in Cloudflare Secrets. Reader: work queue, goals, milestones, verified period rules only. Writer: proposal table only. Configure the verified Notion webhook subscription and its signing key separately; never log the signing key. Only publish from a fresh, complete availability source supplied by the trusted `AVAILABILITY` binding. Never substitute fixtures, missing calendar reads, or unconfirmed personal rules for available time. Test a new/edit/delete cycle in an isolated scoped test, including a missed webhook, duplicate delivery, interrupted write, and unchanged protected time. Only then consider enabling live proposal writes. Inputs and real credentials are intentionally excluded.
