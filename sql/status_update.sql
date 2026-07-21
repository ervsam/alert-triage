-- Minimal schema + query that would back the in-app status update in a real system.

-- 1. Core table (trimmed to the fields the UI actually uses)
CREATE TABLE alerts (
    id          VARCHAR(20)  PRIMARY KEY,
    title       VARCHAR(255) NOT NULL,
    severity    VARCHAR(20)  NOT NULL,
    status      VARCHAR(20)  NOT NULL DEFAULT 'New',
    source      VARCHAR(50)  NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    assignee    VARCHAR(100)
);

-- 2. Append-only audit trail. Every status change is a new row, not an overwrite.
CREATE TABLE alert_status_history (
    id           BIGSERIAL PRIMARY KEY,
    alert_id     VARCHAR(20) NOT NULL REFERENCES alerts(id),
    old_status   VARCHAR(20),
    new_status   VARCHAR(20) NOT NULL,
    changed_by   VARCHAR(100) NOT NULL,   -- analyst id, or 'agent:<task_id>' for AI-driven changes
    changed_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    reason       TEXT
);

CREATE INDEX idx_alert_status_history_alert_id ON alert_status_history (alert_id);

-- 3. The status-update operation the drawer/bulk-bar would call. Wrapped
--    in a transaction so the state change and audit row are atomic.
BEGIN;

UPDATE alerts
SET status = :new_status
WHERE id = :alert_id
RETURNING status AS old_status_before_update;

INSERT INTO alert_status_history (alert_id, old_status, new_status, changed_by, reason)
VALUES (:alert_id, :old_status, :new_status, :changed_by, :reason);

COMMIT;

-- Note: in production I'd move the history insert into a trigger
-- (AFTER UPDATE ON alerts) instead of relying on the app to remember it.
-- This removes an entire class of "audit row silently missing" bugs.

-- 4. Bulk variant (backs the "apply status to N selected alerts" UX improvement):
UPDATE alerts
SET status = :new_status
WHERE id = ANY(:alert_ids);   -- :alert_ids is an array param, e.g. ARRAY['ALRT-0001','ALRT-0002']

-- The same trigger-based audit approach covers this automatically: one row
-- per affected alert, not one row for the whole batch.


-- Production-readiness notes:
-- - Add optimistic concurrency (a `version` column or `updated_at` check in the WHERE
--   clause) so two analysts triaging the same alert don't silently overwrite each other.
-- - Status should be a foreign key to a small `statuses` lookup table, not a free string,
--   once more than one team is writing to this table.
-- - The bulk update should be rate/size-limited server-side (e.g. max 200 ids per call)
--   to avoid an accidental full-table update from a bad client-side "select all".
-- - changed_by should come from the authenticated session, never a client-supplied field,
--   to keep the audit trail trustworthy.
