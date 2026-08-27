import type { Metadata } from "next";

import { LegalPage } from "../legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy — Ember",
  robots: { index: false, follow: false },
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        This policy hasn&rsquo;t been published yet. What the app collects today is what you type
        into it: your name, email, an optional phone number, and the delivery details attached to an
        order.
      </p>
      <p>
        For anything more specific, email{" "}
        <a href="mailto:support@ember.example" className="font-medium text-ember hover:underline">
          support@ember.example
        </a>
        .
      </p>
    </LegalPage>
  );
}
