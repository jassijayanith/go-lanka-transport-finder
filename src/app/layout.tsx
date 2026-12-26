import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Go Lanka Transport Finder | Every Journey. One Platform.",
  description:
    "Plan journeys across Sri Lanka. Explore bus and train routes, compare connections and find your way around the island.",
  applicationName: "Go Lanka Transport Finder"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
