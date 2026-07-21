// Locale is hardcoded so server and client always render the same text.
// `.toLocaleString()` with no locale caused a hydration mismatch, since
// Node and the browser used different default locales.
const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
});

export function formatDateTime(iso: string): string {
  return dateTimeFormatter.format(new Date(iso));
}
