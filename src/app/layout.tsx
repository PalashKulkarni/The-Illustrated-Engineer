import type { Metadata } from "next";
import type { ReactNode } from "react";
import { portfolio } from "../content/portfolio";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: portfolio.ownerName,
    template: `%s | ${portfolio.ownerName}`,
  },
  description: `The professional portfolio of ${portfolio.ownerName}.`,
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
