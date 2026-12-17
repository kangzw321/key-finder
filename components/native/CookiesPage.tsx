import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { siteConfig as config } from "@/lib/site-config";
import copy from "@/content/cookies.json";
import { inline } from "@/components/Layout";
import { ContentSections } from "./ContentSections";

export default function CookiesPage() {
  return <><a className="kf-skip" href="#main-content">Skip to content</a><SiteHeader config={config} currentPath="/cookies/" /><main id="main-content" tabIndex={-1} className="kf-legal-page">
    <section className="kf-page-hero kf-cookie-hero"><div className="kf-shell"><h1>{copy.h1}</h1><p>{inline(copy.heroText)}</p><div className="kf-cookie-status"><span aria-hidden="true">✓</span><strong>No advertising or cross-site tracking cookies</strong></div></div></section>
    <ContentSections sections={copy.sections} variant="cookies" />
    <section className="kf-legal-end"><div className="kf-shell"><h2>Your browser is the cookie control.</h2><p>Read the storage and deletion steps above, then analyze audio locally without creating an account.</p><a className="kf-primary" href="/#tool">Open Key Finder</a></div></section>
  </main><SiteFooter config={config} /></>;
}
