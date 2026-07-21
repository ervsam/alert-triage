// One-off generator for mock alert data. Not part of the app runtime.
const fs = require("fs");
const path = require("path");

const severities = ["Critical", "High", "Medium", "Low", "Informational"];
const statuses = ["New", "In Progress", "Escalated", "Resolved", "Closed"];
const sources = ["Splunk", "CrowdStrike", "Microsoft Sentinel", "SentinelOne", "Okta", "Proofpoint"];
const assignees = ["Unassigned", "A. Chen", "M. Osei", "R. Singh", "J. Alvarez", "T. Novak"];

const titleTemplates = [
  "Suspicious PowerShell execution on {host}",
  "Multiple failed logins for {user}",
  "Malware detected: {malware} on {host}",
  "Impossible travel login for {user}",
  "Outbound connection to known C2 IP",
  "Phishing email reported by {user}",
  "Privilege escalation attempt on {host}",
  "Unusual data exfiltration volume from {host}",
  "New admin account created: {user}",
  "Ransomware indicator on {host}",
  "Brute force attempt against {host}",
  "Disabled endpoint protection on {host}",
];

const hosts = ["WKS-4471", "SRV-DB02", "WKS-1123", "SRV-WEB01", "WKS-8890", "SRV-FILE03"];
const users = ["j.doe", "m.patel", "s.kim", "a.rossi", "l.nguyen", "d.osborne"];
const malware = ["Emotet", "Qakbot", "Cobalt Strike beacon", "Lumma Stealer", "generic trojan"];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function fillTemplate(t, host) {
  return t
    .replace("{host}", host)
    .replace("{user}", pick(users))
    .replace("{malware}", pick(malware));
}

function randomDate(daysBack) {
  const now = Date.now();
  const past = now - Math.random() * daysBack * 24 * 60 * 60 * 1000;
  return new Date(past).toISOString();
}

const alerts = [];
for (let i = 1; i <= 200; i++) {
  const template = pick(titleTemplates);
  const host = pick(hosts);
  alerts.push({
    id: `ALRT-${String(i).padStart(4, "0")}`,
    title: fillTemplate(template, host),
    severity: pick(severities),
    status: pick(statuses),
    source: pick(sources),
    createdAt: randomDate(14),
    assignee: pick(assignees),
    host, // every alert is tied to an asset, even if the title text doesn't mention it (e.g. "failed logins for {user}" still happened on some machine)
  });
}

// Sort newest first for a sane default order
alerts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

const outPath = path.join(__dirname, "..", "data", "alerts.json");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(alerts, null, 2));
console.log(`Wrote ${alerts.length} alerts to ${outPath}`);
