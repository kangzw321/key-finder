import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { siteConfig as config } from "@/lib/site-config";
import copy from "@/content/refund.json";
import { inline } from "@/components/Layout";
import { ContentSections } from "./ContentSections";

export default function RefundPage() {
  return <><a className="kf-skip" href="#main-content">Skip to content</a><SiteHeader config={config} currentPath="/refund/" /><main id="main-content" tabIndex={-1} className="kf-legal-page kf-refund-alias">
    <section className="kf-page-hero"><div className="kf-shell"><h1>{copy.h1}</h1><p>{inline(copy.heroText)}</p><a className="kf-primary" href="/contact/">Start a refund request</a><p className="kf-small">This is the same refund and cancellation policy published at <a href="/refund-policy/">Refund Policy</a>.</p></div></section>
    <ContentSections sections={copy.sections} variant="refund" />
    <section className="kf-legal-end"><div className="kf-shell"><h2>One message is enough to start.</h2><p>Include the charge date and the email used for the purchase. Never send card details.</p><a className="kf-primary" href="/contact/">Contact Key Finder</a></div></section>
  </main><SiteFooter config={config} /></>;
}
