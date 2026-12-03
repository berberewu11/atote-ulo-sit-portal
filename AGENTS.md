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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application rules
- Keep language in a shared browser-safe provider and load editorial content from role-protected Cloud tables so all pages reflect durable staff edits; centralize public language options and translated UI/metadata helpers in site-data so stored editorial attribution remains unchanged.
- Use separate TanStack content routes with route-specific metadata, and centralize visual styles in src/styles.css for a consistent public-service identity.
- Only authenticated database administrators may edit content or upload website files; database policies enforce this independently of the UI.

<!-- AGENT-MEMORY:BEGIN -->
- Keep live request and contact inboxes separate from editorial content; only verified users with a database admin role can read or resolve private submissions.
- Public form writes use schema-validated server functions with a dynamically loaded privileged client; browser clients cannot read submitted private data.
<!-- AGENT-MEMORY:END -->

- Preserve existing article attribution, category, and publication status when saving editorial edits; editorial changes must not discard supplied news metadata.
- Keep assistant chat session-only by default and send full history to a server streaming endpoint; this avoids retaining visitor chats while preserving conversational context.
- Send every chat message to the existing Cloud streaming route, resolve office quick questions from shared bilingual knowledge before model inference, and use OpenRouter free routing with bilingual FAQ fallback for missing keys or provider failures; this keeps credentials server-only and avoids paid fallback calls.
- Store optional administrator-supplied provider keys AES-GCM encrypted with a managed encryption secret, read only server-side after role-checked settings writes; this prevents demo access and public clients exposing credentials.
- Training registrations use validated public server writes and admin-role-scoped reads separate from editorial editing; this keeps applicant data private.

- Store document paths and uploaded image paths in Cloud storage; issue temporary read links through RLS-scoped public or administrator clients because workspace policy forbids public buckets.
