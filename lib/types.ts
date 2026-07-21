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
