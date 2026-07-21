"use client";

import { Alert, STATUSES, Status } from "@/lib/types";
import { SeverityBadge, StatusBadge } from "./Badges";
import { formatDateTime } from "@/lib/format";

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

      <div className="status-select">
        <label htmlFor="status-select">Update status</label>
        <select
          id="status-select"
          value={alert.status}
          onChange={(e) => onStatusChange(alert.id, e.target.value as Status)}
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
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
