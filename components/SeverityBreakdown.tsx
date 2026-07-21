"use client";

import { Alert, SEVERITIES } from "@/lib/types";

export function SeverityBreakdown({ alerts }: { alerts: Alert[] }) {
  const counts = SEVERITIES.map((sev) => ({
    severity: sev,
    count: alerts.filter((a) => a.severity === sev).length,
  }));

  return (
    <div className="severity-breakdown">
      {counts.map(({ severity, count }) => (
        <span key={severity} className="severity-breakdown-item">
          <span className={`dot dot-${severity}`} />
          <strong>{count}</strong> {severity}
        </span>
      ))}
    </div>
  );
}
