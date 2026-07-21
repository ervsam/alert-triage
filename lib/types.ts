export type Severity = "Critical" | "High" | "Medium" | "Low" | "Informational";

export type Status = "New" | "In Progress" | "Escalated" | "Resolved" | "Closed";

export interface Alert {
  id: string;
  title: string;
  severity: Severity;
  status: Status;
  source: string;
  createdAt: string; // ISO 8601
  assignee: string;
  host: string;
}

export const SEVERITIES: Severity[] = ["Critical", "High", "Medium", "Low", "Informational"];
export const STATUSES: Status[] = ["New", "In Progress", "Escalated", "Resolved", "Closed"];

// The status change control (which forward actions are available from a given
// status, and when "Reopen" applies) lives in lib/statusWorkflow.ts, modeled
// on how PagerDuty/CrowdStrike structure this rather than a generic dropdown.
