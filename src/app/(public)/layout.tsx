import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-cream-ivory text-content-dark relative overflow-x-hidden">
      {/* Subtle organic ambient gradients */}
      <div className="bg-ambient-orb-1 -top-40 -left-40" />
      <div className="bg-ambient-orb-2 top-96 -right-48" />

      <Navbar />
      <main className="flex-1 relative z-10">{children}</main>
      <Footer />
    </div>
  );
}
