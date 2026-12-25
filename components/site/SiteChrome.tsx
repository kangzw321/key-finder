"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Footer, Header } from "@/components/Layout";
import type { SiteConfig } from "@/lib/site-config";

export function SiteHeader({ config }: { config: SiteConfig; currentPath?: string }) {
  const pathname = usePathname() || "/";
  const links = config.nav.map((item) => {
    const current = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
    return <Link key={item.href} href={item.href} aria-current={current ? "page" : undefined}>{item.label}</Link>;
  });
  const more = (config.navGroups || []).map((group) => <details key={group.label}><summary>{group.label}</summary>{group.links.map((item) => {
    const current = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
    return <Link key={item.href} href={item.href} aria-current={current ? "page" : undefined}>{item.label}</Link>;
  })}</details>);
  return <Header className="kf-header" brand={<Link href="/" className="kf-brand"><img src={config.brandLogo || "/favicon.svg"} width="36" height="36" alt="" /><span>{config.brandName}</span></Link>} links={<>{links}</>} more={more} menuLabel="Menu" />;} width="36" height="36" alt="" /><span>{config.brandName}</span></Link>} links={<>{links}</>} menuLabel="Menu" />;
}

export function SiteFooter({ config }: { config: SiteConfig }) {
  return <Footer className="kf-footer" smallprint={<div className="kf-footer-bottom"><span>{config.footerNote}</span><span>Free on-device analysis · <a href="https://shipsite.ai" rel="noopener">Built with ShipSite</a></span></div>}>
    <div className="kf-footer-brand"><Link href="/" className="kf-brand"><img src={config.brandLogo || "/favicon.svg"} width="36" height="36" alt="" /><span>{config.brandName}</span></Link><p>Find a song’s key, BPM and compatible Camelot positions without uploading the audio.</p></div>
    {(config.footerGroups || []).map((group) => <nav key={group.title} aria-label={group.title}><h2>{group.title}</h2>{group.links.map((link) => <Link key={link.href} href={link.href}>{link.label}</Link>)}</nav>)}
  </Footer>;
}
