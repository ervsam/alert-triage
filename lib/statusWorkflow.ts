import { Status } from "./types";

// Modeled after how real tools structure this rather than a generic status
// picker: PagerDuty uses distinct action buttons (Acknowledge/Resolve) tied
// to what's actually possible from the current state, and CrowdStrike Falcon
// treats "reopened" as a first-class, deliberate status rather than blocking
// backward movement outright. So: primary buttons for the expected forward
// path, and a separate, visually distinct Reopen action for the exception
// case (a closed/resolved alert turning out to need more work).

export interface StatusAction {
  label: string;
  target: Status;
}

// The forward actions available from each status. Empty array means no
// forward action makes sense from here -- only Closed is a true end state.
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

// Statuses from which "Reopen" makes sense, and what it resets the alert to.
// Reopening lands back in "In Progress", not "New" -- a reopened alert has
// already been worked on and needs re-investigation, not a fresh queue entry.
export const REOPENABLE_FROM: Status[] = ["Resolved", "Closed"];
export const REOPEN_TARGET: Status = "In Progress";
