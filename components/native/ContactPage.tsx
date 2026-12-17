import { inline } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { siteConfig as config } from "@/lib/site-config";
import copy from "@/content/contact.json";
import { uiStringsFor } from "@/lib/ui-strings";
import ContactForm from "./ContactForm";

export default function ContactPage() {
  return <><a className="kf-skip" href="#main-content">Skip to content</a><SiteHeader config={config} currentPath="/contact/" /><main id="main-content" tabIndex={-1} className="kf-contact-page">
    <section className="kf-page-hero kf-contact-hero"><div className="kf-shell"><div><h1>{copy.h1}</h1><p>{inline(copy.heroText)}</p></div><a className="kf-contact-address" href="mailto:support@keyfinder.app"><span>Email support</span><strong>support@keyfinder.app</strong></a></div></section>
    <div className="kf-shell kf-contact-layout">
      <section className="kf-contact-panel" aria-labelledby="send-message"><span className="kf-contact-mark" aria-hidden="true">↗</span><h2 id="send-message">Send a message</h2><p>Tell us what you were trying to do and include the file type when a song would not decode.</p><ContactForm strings={uiStringsFor("en")} /></section>
      <aside className="kf-contact-aside" aria-label="Support details">
        {copy.sections.map((section) => <section id={section.id} key={section.id}><h2>{section.title}</h2><p>{inline(section.body)}</p>{section.items ? <dl>{section.items.map((item) => <div key={item.title}><dt>{item.title}</dt><dd>{inline(item.body)}</dd></div>)}</dl> : null}</section>)}
      </aside>
    </div>
    <section className="kf-contact-return"><div className="kf-shell"><h2>Need a key rather than support?</h2><p>Your audio stays in your browser while Key Finder reads its harmony, tempo and Camelot position.</p><a className="kf-primary" href="/#tool">Analyze a song</a></div></section>
  </main><SiteFooter config={config} /></>;
}
