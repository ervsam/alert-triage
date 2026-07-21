"use client";

import { useState } from "react";
import { STATUSES, Status } from "@/lib/types";

export function BulkBar({
  count,
  onApply,
  onClear,
}: {
  count: number;
  onApply: (status: Status) => void;
  onClear: () => void;
}) {
  const [status, setStatus] = useState<Status>("In Progress");

  if (count === 0) return null;

  return (
    <div className="bulk-bar">
      <span>{count} selected</span>
      <select value={status} onChange={(e) => setStatus(e.target.value as Status)}>
        {STATUSES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <button className="primary" onClick={() => onApply(status)}>
        Apply status to selected
      </button>
      <button onClick={onClear}>Clear selection</button>
    </div>
  );
}
