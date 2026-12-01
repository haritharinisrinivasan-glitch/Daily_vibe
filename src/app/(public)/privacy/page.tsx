import React from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ShieldCheck } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div>
        <Badge variant="sage" className="mb-2">Legal &amp; Privacy</Badge>
        <h1 className="text-3xl font-extrabold text-content-dark">Privacy Policy</h1>
        <p className="text-xs text-content-muted mt-1">Last updated: November 2026</p>
      </div>

      <Card variant="glass" className="p-6 sm:p-8 space-y-6 text-sm text-content-dark leading-relaxed">
        <section>
          <h2 className="text-base font-bold text-olive-deep mb-2">1. Your Privacy is Sacred</h2>
          <p className="text-xs text-content-muted leading-relaxed">
            Daily Vibe collects only the minimum necessary information required to operate your account and personal lifestyle tools (your name, email address, and encrypted password). We never sell your personal data or lifestyle history to third-party advertisers.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-olive-deep mb-2">2. Private Lifestyle Data</h2>
          <p className="text-xs text-content-muted leading-relaxed">
            Your personal journals, mood entries, and habit records are strictly private to your authenticated account. Database queries strictly isolate records by user ID, ensuring no cross-user exposure.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-olive-deep mb-2">3. Media Uploads &amp; Cloudinary</h2>
          <p className="text-xs text-content-muted leading-relaxed">
            When you attach photos to your journal or upload a profile picture, images are handled using signed, secure upload URLs. Only verified image formats (JPEG, PNG, WebP) under 5MB are accepted.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-olive-deep mb-2">4. Data Retention &amp; Deletion</h2>
          <p className="text-xs text-content-muted leading-relaxed">
            You may request complete deletion of your account and all associated records (tasks, mood history, habits, journal entries) at any time from your account settings.
          </p>
        </section>
      </Card>
    </div>
  );
}
