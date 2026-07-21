import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Alert Triage Mini-View",
  description: "SOC alert triage exercise",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
