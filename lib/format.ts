// Explicit locale + options so the server (Node's default locale/ICU) and the
// client (browser's default locale) always produce identical output. Calling
// `.toLocaleString()` with no arguments is what caused the hydration mismatch --
// it silently uses whatever locale the runtime defaults to, which differs
// between Node and a browser.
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
