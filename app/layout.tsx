import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StressLab | EMT 5203",
  description: "Interactive 2D stress transformation and strain rosette analysis for EMT 5203 Experimental Stress Analysis.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
