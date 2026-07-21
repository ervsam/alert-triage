# Alert Triage Mini-View

A small Next.js + TypeScript triage view over ~200 mock security alerts. Run with `npm install && npm run dev`, open `localhost:3000`.

## Key decisions & trade-offs

- **State is local/in-memory** (`useState` in `app/page.tsx`), as the brief allows. All filtering/sorting is derived with `useMemo` over the raw 200-row array rather than incremental updates — at this scale that's simpler and fast enough; it would need to move server-side (pagination, indexed queries) well before 200 rows became 200k.
- **No UI framework** (no Tailwind/component library) — hand-written CSS in `globals.css` to keep the exercise dependency-light and the intent visible, given the timebox.
- **Severity sort uses a fixed rank map** (Critical → Informational), not alphabetical, since alphabetical severity order is meaningless to an analyst.
- **ID column dropped from a "sortable by everything" default** — sorting defaults to newest-first by `createdAt`, which is what an analyst opens the tool wanting to see.

## UX improvements

### Bulk select + bulk status update

Real SOC queues frequently contain waves of near-duplicate alerts (e.g. the same brute-force pattern firing across a dozen hosts). Triaging those one at a time in a drawer is slow and is exactly the kind of toil this tool should remove. I added row checkboxes, a "select all visible" checkbox in the header, and a bulk action bar that appears once anything is selected, letting an analyst clear a batch of alerts to the same status in one action instead of N clicks. It only acts on currently filtered/visible rows, so a search + bulk-resolve is a natural workflow (e.g. filter to `source: SentinelOne` + `status: New`, select all, mark `In Progress`).

### Related alerts on the same host

The detail drawer now surfaces up to 4 other alerts tied to the same `host` as the one selected, most recent first, and clicking one jumps straight to it. When an analyst is investigating a single alert on a machine, they almost always need to know "has this host fired before?" — without this, that's a separate manual search in the SIEM. Surfacing it inline turns a single-alert investigation into host-level context for free.

I'm deliberately calling out the limits of this rather than overselling it: the heuristic is intentionally shallow — same host, most recent 4, no time window or rule/IOC matching. Two alerts on the same host six weeks apart would show up as "related" even though they're almost certainly unconnected. A real correlation engine would narrow by recency (e.g. same host within the last 24–48h) and by whether the alerts share a detection rule or indicator, not just the asset. I chose the simple version because it's honest about what it actually checks and still catches the common case — a wave of alerts hitting one machine in a short window — without pretending to do correlation analysis this exercise doesn't have time for.

## Backend piece: SQL over C#

I chose the SQL schema/query option (`sql/status_update.sql`) over a C# ASP.NET endpoint. Reasoning: the interesting production question here is the *persistence and audit shape* of a status change, not the HTTP layer around it — and a security platform's regulatory obligations (SEC/HIPAA/NIS2/EU AI Act-style audit requirements, per D3's own positioning) live in the data model, not the controller. The schema includes an append-only `alert_status_history` table and notes on making the write atomic and trigger-backed so an audit row can never silently go missing.

## How I used AI coding agents

I worked with Claude (via Claude's desktop/Cowork tooling) as a pair-programmer for this entire exercise, given a same-day deadline. Specifically:

- **Delegated:** scaffolding the Next.js/TS project (package.json, tsconfig, next.config), generating the 200-row mock dataset, writing the component boilerplate (table, filter bar, drawer, bulk bar), and drafting the SQL schema/query.
- **I directed:** the UX improvement choice (bulk actions) and the reasoning for SQL-over-C#, based on my own read of what D3's platform actually needs to demonstrate (audit trail, regulatory framing) from researching the company ahead of interviews.
- **I verified rather than trusted blindly:** ran `next build` and a local `next start` smoke test myself to confirm the app actually compiles and renders 200 alerts correctly before treating any of it as done — didn't take a clean-looking diff as proof it worked.
- **Overrode:** the initial sort-header wiring had a copy-paste bug (ID column sorting by title instead of id) that I caught and had corrected before it shipped.

I'm not a strong Next.js/TypeScript developer today — this is an area I'm actively building (see my recent RAG project, which added Docker/CI for the same reason). I think that's worth stating plainly rather than implying otherwise: I can direct, review, and reason about a system like this, and I used AI tooling deliberately to close the execution gap on an unfamiliar stack under a tight deadline, the same way I'd expect to use it on the job.

## What I'd do differently for production

- Move data to a real backend (the SQL design above) with pagination and server-side filtering instead of loading all alerts client-side.
- Add optimistic concurrency on status updates (two analysts triaging the same alert shouldn't silently clobber each other).
- Auth-scoped `changed_by` on every status change, not a client-supplied value.
- Tests: at minimum, unit tests on the sort/filter logic and an integration test on the bulk-update path, given that's the highest-leverage place for a silent bug (updating the wrong rows).
- Virtualized table rendering once alert volume goes from hundreds to thousands+.
