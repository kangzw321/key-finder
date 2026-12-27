import { Faq, inline } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import copy from "@/content/camelot-wheel.json";
import { siteConfig as config } from "@/lib/site-config";
import { ContentSections } from "./ContentSections";

export default function CamelotWheelPage() {
  return <><a className="kf-skip" href="#main-content">Skip to content</a><SiteHeader config={config} currentPath="/camelot-wheel/" /><main id="main-content" tabIndex={-1} className="kf-legal-page">
    <section className="kf-page-hero kf-pricing-hero" id="camelot-wheel-guide"><div className="kf-shell"><h1>{copy.title}</h1><p>{inline(copy.heroText)}</p><div className="kf-export">{copy.ctas.map((cta, index) => <a key={cta.href} className={index === 0 ? "kf-primary" : "kf-secondary"} href={cta.href}>{cta.label}</a>)}</div></div></section>
    <ContentSections sections={copy.sections} variant="about" />
    <section className="kf-policy-section kf-policy-tone" id="camelot-faq"><div className="kf-shell kf-reading"><h2>Camelot Wheel questions</h2><Faq items={copy.faq} /><p>Related pages: <a href="/keyfinder/">Keyfinder guide</a>, <a href="/">Key Finder</a>, <a href="/about/">About Key Finder</a> and <a href="/pricing/">Pricing</a>.</p></div></section>
  </main><SiteFooter config={config} /></>;
}
