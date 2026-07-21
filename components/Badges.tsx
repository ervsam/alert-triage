import { Severity, Status } from "@/lib/types";

export function SeverityBadge({ severity }: { severity: Severity }) {
  return <span className={`badge badge-${severity}`}>{severity}</span>;
}

// "In Progress" has a space, which isn't a valid CSS class token on its own --
// strip it so `Status` values map cleanly to `badge-status-InProgress` etc.
function statusClass(status: Status): string {
  return status.replace(/\s+/g, "");
}

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`status-badge status-badge-${statusClass(status)}`}>{status}</span>;
}
