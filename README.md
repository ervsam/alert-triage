# Alert Triage Mini-View

A small Next.js + TypeScript triage view over ~200 mock security alerts. Run with `npm install && npm run dev`, open `localhost:3000`.

See demo/triage-demo.mp4 for a walkthrough.

## Key decisions & trade-offs

- **State is local/in-memory** (`useState` in `app/page.tsx`), as the brief allows. Filtering/sorting is derived with `useMemo` over the raw array rather than incremental updates — simple and fast enough at 200 rows; would need to move server-side well before that became 200k.
- **No UI framework** — hand-written CSS in `globals.css`, to keep the exercise dependency-light and the intent visible.
- **Severity sorts by a fixed rank map** (Critical → Informational), not alphabetically, since alphabetical severity order is meaningless to an analyst.
- **Status changes are action buttons, not a dropdown** (e.g. "Escalate," "Resolve"), with a separate "Reopen" action for Resolved/Closed alerts — modeled on how PagerDuty and CrowdStrike structure this, rather than a single list that mixes routine and exceptional transitions.
- **Status and severity are shown as colored text**, not filled pills, to keep the table visually quiet at 200 rows.

## UX improvement: bulk select + bulk status update

Row checkboxes, a "select all visible" toggle, and a bulk action bar that appears once anything is selected. **Rationale:** SOC queues are routinely flooded with waves of near-duplicate alerts (the same pattern firing across many hosts), so clearing a batch in one action instead of triaging each one individually removes the single biggest source of manual-triage overhead analysts report.

Also added:

- **Related alerts on the same host**, shown in the detail drawer. **Rationale:** an analyst investigating one alert almost always needs to know whether that host has fired before, without a separate manual search.
- **Severity breakdown bar** below the alert count. **Rationale:** gives at-a-glance queue health without opening each alert.

## Backend piece: SQL over C#

Chose the SQL schema/query option (`sql/status_update.sql`) over a C# ASP.NET endpoint: the interesting production question is the *persistence and audit shape* of a status change, not the HTTP layer around it. The schema includes an append-only `alert_status_history` table so an audit trail can't silently go missing.

**Making it production-ready:**

- **Optimistic concurrency** — a `version` column or `updated_at` check in the `WHERE` clause, so two analysts updating the same alert don't silently overwrite each other.
- **Status as a foreign key**, not a free string — a small `statuses` lookup table once more than one system writes to this column, so a bad value can't corrupt it.
- **Rate/size-limit the bulk update** server-side (e.g. max 200 ids per call) so a client bug or bad "select all" can't mass-update the table.
- **`changed_by` from the authenticated session**, never client-supplied — otherwise the audit trail can't be trusted, which defeats its purpose.

## How I used AI coding agents

Worked with Claude as a pair-programmer for this exercise, given a same-day deadline.

- **Delegated:** project scaffolding, the mock dataset, component boilerplate, and the SQL draft.
- **I directed:** the UX choices and the SQL-over-C# call, based on my own research into what D3's platform needs to demonstrate (audit trail, regulatory framing).
- **I verified rather than trusted blindly:** ran `next build`/`tsc --noEmit` and smoke-tested the app myself before treating any change as done.
- **I overrode:** the status control. Claude's first pass used a plain dropdown with disabled options to block backward status moves. I pushed back and asked whether that matched how real SOC tools work — we checked Splunk ES, Microsoft Sentinel, PagerDuty, and CrowdStrike Falcon docs, and found that reopening closed/resolved items is normal (CrowdStrike even has "reopened" as a first-class status), and that PagerDuty uses distinct action buttons rather than a generic status list. I had it rebuilt around that: forward-action buttons per status, plus a separate, visually distinct "Reopen" action — closer to what analysts actually use, not just what was fastest to build.

## What I'd do differently for production

- Real backend with pagination/server-side filtering instead of client-side load of all rows (see SQL production-readiness notes above for the data-layer specifics).
- Unit tests on sort/filter and status-transition logic; integration test on bulk-update.
- Virtualized table rendering past a few thousand rows.
