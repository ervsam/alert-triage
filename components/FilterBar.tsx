"use client";

import { SEVERITIES, STATUSES } from "@/lib/types";

export interface Filters {
  search: string;
  severity: string;
  status: string;
  source: string;
}

export function FilterBar({
  filters,
  onChange,
  sources,
  visibleCount,
  totalCount,
}: {
  filters: Filters;
  onChange: (f: Filters) => void;
  sources: string[];
  visibleCount: number;
  totalCount: number;
}) {
  return (
    <div className="filter-bar">
      <input
        type="text"
        placeholder="Search title, id, assignee..."
        value={filters.search}
        onChange={(e) => onChange({ ...filters, search: e.target.value })}
      />
      <select
        value={filters.severity}
        onChange={(e) => onChange({ ...filters, severity: e.target.value })}
      >
        <option value="">All severities</option>
        {SEVERITIES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <select
        value={filters.status}
        onChange={(e) => onChange({ ...filters, status: e.target.value })}
      >
        <option value="">All statuses</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <select
        value={filters.source}
        onChange={(e) => onChange({ ...filters, source: e.target.value })}
      >
        <option value="">All sources</option>
        {sources.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <span className="count">
        {visibleCount} / {totalCount} alerts
      </span>
    </div>
  );
}
