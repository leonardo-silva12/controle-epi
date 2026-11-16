<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep UI-06 connectivity/local-queue feedback presentation-only, driven by existing signals and loaded records; network availability never authorizes biometric receipts or changes offline processing.

- Use shared QueryState/QueryTableState for UI-01 read lists and render rows/counts only on query success; failed reads must not appear empty or expose cached protected rows.
- Gate each financial Dashboard block through its own successful read state using dashboard-query-state; independent failures must never substitute official zeros or reveal cached financial results.
- Use operational-list only for the three UI-03 lists: disclose loaded counts on success and restack the same table cells/actions on mobile, avoiding duplicate data sources or permissions.
- Keep biometric feedback in a presentation-only component; transient capture phases and receipt-notification eligibility must not alter provider calls or backend acceptance rules.
- Keep request-specific status and contextual feedback local to the requests route; reuse its loaded record so presentation never adds reads or changes actions in other screens.
- Keep administrative import feedback presentation-only: use existing mutation status and global return, never infer per-row completion, partial writes, or rollback without evidence.
- Keep the horizontal header and its single role-gated navigation tree; use a second horizontal row at constrained widths so responsive presentation never creates different permissions.

- Use mounted, operation-specific UI single-flight guards only for dispatch; preserve mutation payloads and callbacks, and never equate this volatile protection with server idempotency.
