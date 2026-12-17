import { Faq, inline } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { siteConfig as config } from "@/lib/site-config";
import copy from "@/content/pricing.json";
import { uiStringsFor } from "@/lib/ui-strings";
import PricingPlans from "./PricingPlans";
import { ContentSections } from "./ContentSections";

export default function PricingPage() {
  const monthly = copy.sections.find((section) => section.id === "monthly-plans")!;
  const annual = copy.sections.find((section) => section.id === "annual-plans")!;
  const rest = copy.sections.filter((section) => !["monthly-plans", "annual-plans", "compare"].includes(section.id));
  return <><a className="kf-skip" href="#main-content">Skip to content</a><SiteHeader config={config} currentPath="/pricing/" /><main id="main-content" tabIndex={-1} className="kf-pricing-page">
    <section className="kf-page-hero kf-pricing-hero"><div className="kf-shell"><h1>{copy.h1}</h1><p>{inline(copy.heroText)}</p><a className="kf-primary" href="/#tool">{copy.ctas[0].label}</a><span className="kf-launch-note">Free analysis is available now. Pro and Studio are coming soon; there is nothing to buy today.</span></div></section>
    <section className="kf-pricing-plans" aria-label="Plans"><div className="kf-shell"><PricingPlans monthly={monthly} annual={annual} strings={uiStringsFor("en")} /></div></section>
    <ContentSections sections={rest} variant="pricing" />
    <section className="kf-policy-section kf-policy-tone" id="pricing-faq"><div className="kf-shell kf-reading"><h2>Questions before you choose</h2><Faq items={copy.faq} /></div></section>
  </main><SiteFooter config={config} /></>;
}
