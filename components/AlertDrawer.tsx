"use client";

import { Alert, Status } from "@/lib/types";
import { SeverityBadge, StatusBadge } from "./Badges";
import { formatDateTime } from "@/lib/format";
import { FORWARD_ACTIONS, REOPENABLE_FROM, REOPEN_TARGET } from "@/lib/statusWorkflow";

export function AlertDrawer({
  alert,
  related,
  onStatusChange,
  onSelectRelated,
}: {
  alert: Alert | null;
  related: Alert[];
  onStatusChange: (id: string, status: Status) => void;
  onSelectRelated: (id: string) => void;
}) {
  if (!alert) {
    return (
      <div className="drawer-empty">
        Select an alert to see details.
      </div>
    );
  }

  return (
    <div className="drawer">
      <h2>{alert.title}</h2>
      <div className="drawer-id">{alert.id}</div>

      <div className="field-row">
        <span className="label">Severity</span>
        <SeverityBadge severity={alert.severity} />
      </div>
      <div className="field-row">
        <span className="label">Status</span>
        <StatusBadge status={alert.status} />
      </div>
      <div className="field-row">
        <span className="label">Source</span>
        <span>{alert.source}</span>
      </div>
      <div className="field-row">
        <span className="label">Host</span>
        <span>{alert.host}</span>
      </div>
      <div className="field-row">
        <span className="label">Created</span>
        <span>{formatDateTime(alert.createdAt)}</span>
      </div>
      <div className="field-row">
        <span className="label">Assignee</span>
        <span>{alert.assignee}</span>
      </div>

      <div className="status-actions">
        <label>Update status</label>

        {FORWARD_ACTIONS[alert.status].length > 0 && (
          <div className="status-actions-row">
            {FORWARD_ACTIONS[alert.status].map((action) => (
              <button
                key={action.target}
                className="status-action-btn"
                style={{ borderColor: `var(--status-${action.target.replace(/\s+/g, "").toLowerCase()})`, color: `var(--status-${action.target.replace(/\s+/g, "").toLowerCase()})` }}
                onClick={() => onStatusChange(alert.id, action.target)}
              >
                {action.label}
              </button>
            ))}
          </div>
        )}

        {REOPENABLE_FROM.includes(alert.status) && (
          <div className="reopen-block">
            <div className="reopen-hint">
              This alert is {alert.status.toLowerCase()}. If it needs another look:
            </div>
            <button
              className="reopen-btn"
              onClick={() => onStatusChange(alert.id, REOPEN_TARGET)}
            >
              Reopen alert
            </button>
          </div>
        )}
      </div>

      {related.length > 0 && (
        <div className="related-section">
          <div className="related-header">Related on same host ({related.length})</div>
          {related.map((r) => (
            <button
              key={r.id}
              className="related-row"
              onClick={() => onSelectRelated(r.id)}
              title={`Open ${r.id}`}
            >
              <span className="related-title">{r.title}</span>
              <span className="related-id">{r.id}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
