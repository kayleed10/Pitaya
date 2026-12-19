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

## Pitaya architecture

- Reviewed educational catalog and safe question content live in `src/lib/kare-content.ts`; answer keys and independent grading stay in `*.server.ts` so browser bundles never receive assessment answers.
- Fixed workplace assignments live in `src/lib/workplace-lessons.ts` and are selected through the catalog; account numeric work products are graded only in `kare-grading.server.ts`, keeping expected values out of learner bundles.
- Private learner reads and writes use `requireSupabaseAuth`; credential issuance and public verification use privileged server helpers only after authentication or exact identifier validation, never client-supplied user IDs.
- AI calls stay in `src/lib/ai.server.ts`, use strict structured output and approved lesson IDs, and always have reviewed deterministic fallbacks; AI never controls assessment scores or credential eligibility.
- Pathways and generated lessons persist Portuguese and English copy; the UI selects through `KareProvider`, with reviewed English fallbacks for older records instead of client-side AI translation.
- The public `/demo` experience stores only fictional demo state in the browser; real learner profiles and progress persist in Lovable Cloud under `_authenticated/` routes.
- Visual training interfaces are original SVG/DOM recreations with fictional data and percentage-based markers; do not replace them with generative images of real software controls.
