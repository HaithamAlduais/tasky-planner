# Tasky Planner for Cloudflare Workers Free

Deploy this package into the existing `tasky-planner` Worker, never another Worker. The default configuration sets `LIVE_WRITES=0`; deployment checks transport only and cannot change Notion, calendar events, protected time, or the user's tasks. This is not yet a live integration.

## Verify / build
- `npm install`
- `npm test`
- `npm run bundle:check`

## Publish safely
Use Cloudflare Workers Builds pointing to this one private source repository, or Wrangler with an Editor token restricted to the existing `tasky-planner` Worker. For CLI deployment, set `CLOUDFLARE_ACCOUNT_ID` to the selected Cloudflare account and supply the temporary `CLOUDFLARE_API_TOKEN` securely from the terminal environment, not as a literal on a command line, in chat, in source, or in this archive. Run `npm run deploy`, verify `GET /health`, then remove/revoke any temporary deploy token. No paid settings, custom domains, unrelated Workers, or existing records should change.

## Production connection (not included in this package)
Notion is the only calendar source. The cloud runner never calls Google Calendar. Leave LIVE_WRITES=0 until scoped credentials and an isolated end-to-end test are verified.

- Give the reader access to the four existing work sources and only the intended Notion calendar. It cannot add, update, or delete any records.
- Give the proposal writer access to its separate proposals database only. Never share the calendar, tasks, root, finances, or relationships with the writer.
- Supply NOTION_SCOPE_JSON at runtime. Set queue, goals, milestones, periods, proposals, and calendar to six distinct data-source UUIDs. Supply readerDatabases as the five distinct parent database UUIDs for the read-only sources. Set anchors to a mapping of fajr, dhuhr, asr, maghrib, morning, and work to the six distinct existing period row UUIDs. No real IDs or tokens belong in Git.
- Use the existing calendar schema without adding a record type. A dated routine row of kind عادة must link only to the existing Morning exercise or religious study period, have status منتهي, and have an actual timed end no later than now. The Worker considers only the rest of that same day, until Maghrib. The same date must contain approved timed Fajr, Dhuhr, Asr, and Maghrib periods; protected time and commitments always subtract from the window. Thursday never opens. An unfinished, scheduled, duplicated, untimed, or future-end routine never opens a window.
- Configure the verified Notion webhook and its signing secret separately, or test the 15-minute poll first. Never log signing or access tokens. Verify the whole add/edit/delete flow in isolated Notion test data before enabling the production writer. The calendar and task queue must remain unchanged.
