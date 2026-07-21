import { Severity, Status } from "@/lib/types";

export function SeverityBadge({ severity }: { severity: Severity }) {
  return <span className={`badge badge-${severity}`}>{severity}</span>;
}

// CSS class names can't contain spaces, so strip them from multi-word
// statuses like "In Progress" before using them in a class name.
function statusClass(status: Status): string {
  return status.replace(/\s+/g, "");
}

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`status-badge status-badge-${statusClass(status)}`}>{status}</span>;
}
