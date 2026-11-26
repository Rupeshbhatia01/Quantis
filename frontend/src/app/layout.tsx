import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quantis — AI-Powered Financial Intelligence",
  description:
    "Understand your investments. Explore your data. Ask Quantis. Professional portfolio analytics, market intelligence, and integrated AI research.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#070d1b] text-slate-100 antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
