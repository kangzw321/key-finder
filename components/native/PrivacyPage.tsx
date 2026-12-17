import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { siteConfig as config } from "@/lib/site-config";
import copy from "@/content/privacy.json";
import { inline } from "@/components/Layout";
import { ContentSections } from "./ContentSections";

export default function PrivacyPage() {
  return <><a className="kf-skip" href="#main-content">Skip to content</a><SiteHeader config={config} currentPath="/privacy/" /><main id="main-content" tabIndex={-1} className="kf-legal-page">
    <section className="kf-page-hero kf-privacy-hero"><div className="kf-shell"><h1>{copy.h1}</h1><p>{inline(copy.heroText)}</p><div className="kf-local-proof"><strong>Your audio stays yours.</strong><span>Local analysis decodes and measures the song in this browser. It does not upload the file.</span></div></div></section>
    <ContentSections sections={copy.sections} variant="privacy" />
    <section className="kf-legal-end"><div className="kf-shell"><h2>Have a privacy question?</h2><p>Send the details through our contact form or email support@keyfinder.app.</p><a className="kf-primary" href="/contact/">Contact Key Finder</a></div></section>
  </main><SiteFooter config={config} /></>;
}
