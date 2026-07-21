-- Minimal schema + query that would back the in-app status update in a real system.
-- Chosen over a C# endpoint for this exercise since the persistence/audit shape is
-- the part worth demonstrating; the API layer around it is comparatively boilerplate.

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

-- 2. Append-only audit trail -- every status change is a row, not an overwrite.
--    This is the piece a real SOC platform cannot skip: regulators (SEC, HIPAA,
--    NIS2, EU AI Act) expect a reconstructable history of who/what changed an
--    alert's disposition and when, not just the current state.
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

-- 3. The actual status-update operation the drawer/bulk-bar would call.
--    Wrapped in a transaction so the audit row and the state change are atomic --
--    a partial write here (state updated, no audit row) is exactly the kind of
--    gap that fails a compliance review.
BEGIN;

UPDATE alerts
SET status = :new_status
WHERE id = :alert_id
RETURNING status AS old_status_before_update;  -- capture for the history insert in app code,
                                                -- or use a BEFORE UPDATE trigger instead (see note)

INSERT INTO alert_status_history (alert_id, old_status, new_status, changed_by, reason)
VALUES (:alert_id, :old_status, :new_status, :changed_by, :reason);

COMMIT;

-- Note: in production I'd move the history insert into a trigger (AFTER UPDATE ON alerts)
-- rather than relying on the app to always remember to write both rows -- removes an
-- entire class of "audit row silently missing" bugs.

-- 4. Bulk variant (backs the "apply status to N selected alerts" UX improvement):
UPDATE alerts
SET status = :new_status
WHERE id = ANY(:alert_ids);   -- :alert_ids is an array param, e.g. ARRAY['ALRT-0001','ALRT-0002']

-- Same trigger-based audit approach covers this automatically -- one row per
-- affected alert, not one row for the whole batch, so per-alert history stays intact.


-- Production-readiness notes:
-- - Add optimistic concurrency (a `version` column or `updated_at` check in the WHERE
--   clause) so two analysts triaging the same alert don't silently overwrite each other.
-- - Status should be a foreign key to a small `statuses` lookup table, not a free string,
--   once more than one team is writing to this table.
-- - The bulk update should be rate/size-limited server-side (e.g. max 200 ids per call)
--   to avoid an accidental full-table update from a bad client-side "select all".
-- - changed_by should come from the authenticated session, never a client-supplied field,
--   to keep the audit trail trustworthy.
