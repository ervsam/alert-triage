import { Status } from "./types";

// Status changes use action buttons instead of a dropdown, matching how
// PagerDuty and CrowdStrike structure this: specific actions per state,
// plus a separate Reopen action for closed or resolved alerts.

export interface StatusAction {
  label: string;
  target: Status;
}

// Forward actions available from each status. Closed has none since it's the end state.
export const FORWARD_ACTIONS: Record<Status, StatusAction[]> = {
  New: [
    { label: "Start Investigating", target: "In Progress" },
    { label: "Escalate", target: "Escalated" },
  ],
  "In Progress": [
    { label: "Escalate", target: "Escalated" },
    { label: "Resolve", target: "Resolved" },
  ],
  Escalated: [{ label: "Resolve", target: "Resolved" }],
  Resolved: [{ label: "Close", target: "Closed" }],
  Closed: [],
};

// Reopening returns to "In Progress", not "New", since the alert has
// already been worked on and needs re-investigation, not a fresh entry.
export const REOPENABLE_FROM: Status[] = ["Resolved", "Closed"];
export const REOPEN_TARGET: Status = "In Progress";
