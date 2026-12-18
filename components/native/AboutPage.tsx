import { inline } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import copy from "@/content/about.json";
import { siteConfig as config } from "@/lib/site-config";
import { ContentSections } from "./ContentSections";

export default function AboutPage() {
  return <><a className="kf-skip" href="#main-content">Skip to content</a><SiteHeader config={config} currentPath="/about/" /><main id="main-content" tabIndex={-1} className="kf-legal-page">
    <section className="kf-page-hero kf-pricing-hero" id="about"><div className="kf-shell"><h1>{copy.h1}</h1><p>{inline(copy.heroText)}</p><a className="kf-primary" href={copy.ctas[0].href}>{copy.ctas[0].label}</a></div></section>
    <ContentSections sections={copy.sections} variant="about" />
  </main><SiteFooter config={config} /></>;
}
