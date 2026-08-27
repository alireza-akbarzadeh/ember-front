import type { Metadata } from "next";

import { LegalPage } from "../legal-page";

export const metadata: Metadata = {
  title: "Terms & Conditions — Ember",
  robots: { index: false, follow: false },
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms & Conditions">
      <p>
        These terms haven&rsquo;t been published yet. They need to be written for Ember by someone
        who can stand behind them, so there is nothing here to agree to in detail.
      </p>
      <p>
        If you need the current position before you order, email{" "}
        <a href="mailto:support@ember.example" className="font-medium text-ember hover:underline">
          support@ember.example
        </a>
        .
      </p>
    </LegalPage>
  );
}
