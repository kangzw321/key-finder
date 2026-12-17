import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { siteConfig as config } from "@/lib/site-config";
import copy from "@/content/refund-policy.json";
import { inline } from "@/components/Layout";
import { ContentSections } from "./ContentSections";

export default function RefundPolicyPage() {
  return <><a className="kf-skip" href="#main-content">Skip to content</a><SiteHeader config={config} currentPath="/refund-policy/" /><main id="main-content" tabIndex={-1} className="kf-legal-page">
    <section className="kf-page-hero"><div className="kf-shell"><h1>{copy.h1}</h1><p>{inline(copy.heroText)}</p><a className="kf-primary" href="/contact/">Request refund help</a></div></section>
    <ContentSections sections={copy.sections} variant="refund" />
    <section className="kf-legal-end"><div className="kf-shell"><h2>Include the charge, never the card.</h2><p>Send the charge date, the plan name and what went wrong. Support can locate the payment without your card number.</p><a className="kf-primary" href="/contact/">Contact support</a></div></section>
  </main><SiteFooter config={config} /></>;
}
