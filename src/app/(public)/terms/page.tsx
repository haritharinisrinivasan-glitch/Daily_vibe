import React from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div>
        <Badge variant="sage" className="mb-2">Terms &amp; Conditions</Badge>
        <h1 className="text-3xl font-extrabold text-content-dark">Terms of Service</h1>
        <p className="text-xs text-content-muted mt-1">Last updated: November 2026</p>
      </div>

      <Card variant="glass" className="p-6 sm:p-8 space-y-6 text-sm text-content-dark leading-relaxed">
        <section>
          <h2 className="text-base font-bold text-olive-deep mb-2">1. Agreement to Terms</h2>
          <p className="text-xs text-content-muted leading-relaxed">
            By creating an account or using Daily Vibe, you agree to these Terms of Service. If you do not agree, please do not use the application.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-olive-deep mb-2">2. Wellness &amp; Non-Medical Disclaimer</h2>
          <p className="text-xs text-content-muted leading-relaxed">
            Daily Vibe is a self-care, lifestyle, and habit productivity companion. It is NOT a clinical medical service, psychological diagnostic tool, or substitute for professional medical advice. Always seek advice from licensed healthcare providers regarding medical or mental health conditions.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-olive-deep mb-2">3. User Conduct</h2>
          <p className="text-xs text-content-muted leading-relaxed">
            You agree not to misuse the service, upload malicious files, attempt unauthorized access, or violate applicable laws.
          </p>
        </section>
      </Card>
    </div>
  );
}
