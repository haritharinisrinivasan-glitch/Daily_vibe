import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "Daily Vibe | Mindful Productivity & Lifestyle Hub",
  description: "Cultivate mindful productivity, track your habits and mood, conquer daily challenges, and elevate your personal journey with Daily Vibe.",
  icons: {
    icon: "/favicon.ico",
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
