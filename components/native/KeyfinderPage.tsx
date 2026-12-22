import { Fragment, type ReactNode } from "react";
import { Cards, Faq, inline as renderLinks } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import copy from "@/content/keyfinder.json";
import { siteConfig as config } from "@/lib/site-config";

function renderInline(text: string): ReactNode {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => part.startsWith("**") && part.endsWith("**")
    ? <strong key={index}>{renderLinks(part.slice(2, -2))}</strong>
    : <Fragment key={index}>{renderLinks(part)}</Fragment>);
}

export default function KeyfinderPage() {
  return <><a className="kf-skip" href="#main-content">Skip to content</a><SiteHeader config={config} currentPath="/keyfinder/" /><main id="main-content" tabIndex={-1} className="kf-legal-page">
    <section className="kf-page-hero" id="keyfinder"><div className="kf-shell"><h1>{copy.h1}</h1><p>{renderInline(copy.heroText)}</p>{copy.ctas.map((cta, index) => <a key={cta.href} className={index === 0 ? "kf-primary" : "kf-secondary"} href={cta.href}>{cta.label}</a>)}</div></section>
    {copy.sections.map((section, index) => <section className={`kf-policy-section${index % 2 ? " kf-policy-tone" : ""}`} id={section.id} key={section.id}><div className="kf-shell kf-policy-grid"><div className="kf-policy-heading"><h2>{section.title}</h2></div><div className="kf-policy-body kf-policy-copy"><p className="kf-policy-lead">{renderInline(section.body)}</p>{section.items?.length ? <Cards className="kf-policy-list">{section.items.map((item) => <article key={item.title}><h3>{item.title}</h3><p>{renderInline(item.body)}</p></article>)}</Cards> : null}</div></div></section>)}
    <section className="kf-policy-section" id="keyfinder-faq"><div className="kf-shell kf-policy-grid"><div className="kf-policy-heading"><h2>Keyfinder questions</h2></div><div className="kf-policy-copy"><Faq items={copy.faq} /><p>Related pages: <a href="/">Key Finder</a>, <a href="/camelot-wheel/">Camelot wheel guide</a>, <a href="/about/">About Key Finder</a> and <a href="/pricing/">Pricing</a>.</p></div></div></section>
  </main><SiteFooter config={config} /></>;
}
