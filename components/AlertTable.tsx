"use client";

import { Alert } from "@/lib/types";
import { SeverityBadge, StatusBadge } from "./Badges";
import { formatDateTime } from "@/lib/format";

export type SortKey = "id" | "title" | "severity" | "status" | "source" | "createdAt" | "assignee";

const SEVERITY_RANK: Record<string, number> = {
  Critical: 0,
  High: 1,
  Medium: 2,
  Low: 3,
  Informational: 4,
};

export function AlertTable({
  alerts,
  selectedId,
  onSelect,
  sortKey,
  sortDir,
  onSort,
  checkedIds,
  onToggleCheck,
  onToggleCheckAll,
}: {
  alerts: Alert[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  sortKey: SortKey;
  sortDir: "asc" | "desc";
  onSort: (key: SortKey) => void;
  checkedIds: Set<string>;
  onToggleCheck: (id: string) => void;
  onToggleCheckAll: (checked: boolean) => void;
}) {
  const allChecked = alerts.length > 0 && alerts.every((a) => checkedIds.has(a.id));

  const header = (label: string, key: SortKey) => (
    <th onClick={() => onSort(key)}>
      {label}
      {sortKey === key ? (
        <span className="sort-icon active">{sortDir === "asc" ? "▲" : "▼"}</span>
      ) : (
        <span className="sort-icon idle">⇅</span>
      )}
    </th>
  );

  return (
    <table>
      <thead>
        <tr>
          <th style={{ width: 32 }}>
            <input
              type="checkbox"
              checked={allChecked}
              onChange={(e) => onToggleCheckAll(e.target.checked)}
            />
          </th>
          {header("ID", "id")}
          {header("Title", "title")}
          {header("Severity", "severity")}
          {header("Status", "status")}
          {header("Source", "source")}
          {header("Created", "createdAt")}
          {header("Assignee", "assignee")}
        </tr>
      </thead>
      <tbody>
        {alerts.map((a) => (
          <tr
            key={a.id}
            className={a.id === selectedId ? "selected-row" : ""}
            onClick={() => onSelect(a.id)}
          >
            <td onClick={(e) => e.stopPropagation()}>
              <input
                type="checkbox"
                checked={checkedIds.has(a.id)}
                onChange={() => onToggleCheck(a.id)}
              />
            </td>
            <td>{a.id}</td>
            <td>{a.title}</td>
            <td><SeverityBadge severity={a.severity} /></td>
            <td><StatusBadge status={a.status} /></td>
            <td>{a.source}</td>
            <td>{formatDateTime(a.createdAt)}</td>
            <td>{a.assignee}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function sortAlerts(alerts: Alert[], key: SortKey, dir: "asc" | "desc"): Alert[] {
  const sorted = [...alerts].sort((a, b) => {
    let cmp = 0;
    if (key === "severity") {
      cmp = SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity];
    } else if (key === "createdAt") {
      cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    } else {
      cmp = String(a[key]).localeCompare(String(b[key]));
    }
    return dir === "asc" ? cmp : -cmp;
  });
  return sorted;
}
