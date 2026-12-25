import copy from "@/content/home.json";
import { HeroTool, inline } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { siteConfig as config } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";
import KeyFinderTool from "./KeyFinderTool";
import { HomeSections } from "./HomeSections";

export default function HomePage() {
  return <><a className="kf-skip" href="#main-content">Skip to content</a><SiteHeader config={config} currentPath="/" /><main id="main-content" tabIndex={-1}>
    <HeroTool id="tool" title={copy.h1}>
      <KeyFinderTool strings={uiStringsFor("en")} />
    </HeroTool>
    <div className="kf-tool-lede kf-shell"><p>{inline(copy.heroText)}</p></div>
    <HomeSections sections={copy.sections} faq={copy.faq} />
  </main><SiteFooter config={config} /></>;
}
