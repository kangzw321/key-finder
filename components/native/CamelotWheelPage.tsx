import { inline } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import copy from "@/content/camelot-wheel.json";
import { siteConfig as config } from "@/lib/site-config";
import { ContentSections } from "./ContentSections";

export default function CamelotWheelPage() {
  return <><a className="kf-skip" href="#main-content">Skip to content</a><SiteHeader config={config} currentPath="/camelot-wheel/" /><main id="main-content" tabIndex={-1} className="kf-legal-page">
    <section className="kf-page-hero kf-pricing-hero" id="camelot-wheel-guide"><div className="kf-shell"><h1>{copy.title}</h1><p>{inline(copy.heroText)}</p></div></section>
    <ContentSections sections={copy.sections} variant="about" />
  </main><SiteFooter config={config} /></>;
}
