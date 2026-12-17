import config from "@/lib/site-config.json";
import { uiStringsFor } from "@/lib/ui-strings";


function Brand() {
  return <a className="kf-brand" href="/" aria-label="Key Finder home"><img src={config.brandLogo} width="38" height="38" alt="" /><span>Key Finder</span></a>;
}

export function SiteHeader({ currentPath = "/" }: { currentPath?: string }) {
  const s = uiStringsFor("en");
  const links = config.nav.map((item) => <a key={item.href} href={item.href} aria-current={currentPath === item.href ? "page" : undefined}>{item.label}</a>);
  return <header className="kf-header"><div className="kf-shell kf-header-inner">
    <Brand />
    <nav className="kf-desktop-nav" aria-label="Main navigation">{links}<a href="/contact/" aria-current={currentPath === "/contact/" ? "page" : undefined}>Contact</a></nav>
    <details className="kf-menu"><summary aria-label={s.menu}><span /><span /><span /><b>{s.menu}</b></summary><div className="kf-menu-panel"><nav aria-label="Mobile navigation">{links}<a href="/contact/" aria-current={currentPath === "/contact/" ? "page" : undefined}>Contact</a></nav></div></details>
  </div></header>;
}

export function SiteFooter() {
  return <footer className="kf-footer"><div className="kf-shell">
    <div className="kf-footer-grid"><div className="kf-footer-brand"><Brand /><p>{config.footerNote}</p></div>
      {config.footerGroups.map((group) => <nav key={group.title} aria-label={group.title}><h2>{group.title}</h2>{group.links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}</nav>)}
    </div>
    <div className="kf-footer-bottom"><small>© {new Date().getFullYear()} Key Finder. Your audio stays yours.</small><a href="https://shipsite.ai" rel="noopener">Built with ShipSite</a></div>
  </div></footer>;
}
