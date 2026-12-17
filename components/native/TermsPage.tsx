import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { siteConfig as config } from "@/lib/site-config";
import copy from "@/content/terms.json";
import { inline } from "@/components/Layout";
import { ContentSections } from "./ContentSections";

export default function TermsPage() {
  return <><a className="kf-skip" href="#main-content">Skip to content</a><SiteHeader config={config} currentPath="/terms/" /><main id="main-content" tabIndex={-1} className="kf-legal-page">
    <section className="kf-page-hero"><div className="kf-shell"><h1>{copy.h1}</h1><p>{inline(copy.heroText)}</p><nav className="kf-policy-index" aria-label="On this page">{copy.sections.map((section) => <a key={section.id} href={`#${section.id}`}>{section.title}</a>)}</nav></div></section>
    <ContentSections sections={copy.sections} variant="terms" />
    <section className="kf-legal-end"><div className="kf-shell"><h2>Ready to read a song?</h2><p>The free analyzer needs no account and keeps the file on your device.</p><a className="kf-primary" href="/#tool">Analyze a song</a></div></section>
  </main><SiteFooter config={config} /></>;
}
