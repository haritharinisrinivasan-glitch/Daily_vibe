import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "Daily Vibe | Mindful Productivity & Lifestyle Hub",
  description:
    "Tasks, habits, mood and journaling in one calm place. Build a more consistent day in about five minutes.",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "Daily Vibe",
    description: "Tasks, habits, mood and journaling in one calm place.",
    siteName: "Daily Vibe",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Daily Vibe",
    description: "Tasks, habits, mood and journaling in one calm place.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-cream-ivory text-content-dark antialiased selection:bg-olive-sage/30 selection:text-olive-deep font-sans">
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
