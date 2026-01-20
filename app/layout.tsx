import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AGENTIC CLI - Life Operating System",
  description: "30-day execution protocol",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-black text-white">{children}</body>
    </html>
  );
}
