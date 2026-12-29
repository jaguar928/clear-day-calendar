<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- The product is the native phone app under `expo/` (Expo Router, NativeWind). The web app under `src/` is an earlier version and gets no new features. Why: the owner asked for a real Android and iPhone app.
- The log is stored only on the device (`expo/lib/store.ts`, AsyncStorage); there is no backend or account. Why: the data is private and the owner logs on one phone.
- All streak, level, badge and goal rules live as pure functions in `expo/lib/tracker.ts`, tested with `bun test` in `expo/lib/tracker.test.ts`. Why: stats must recalculate from the day map alone.
- The phone app is dark in both appearances and takes every colour from `expo/global.css` and `expo/lib/theme.ts`. Why: it is used at night and must not flash light.
