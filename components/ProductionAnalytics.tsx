"use client";

import { useEffect } from "react";
import { siteConfig } from "@/lib/site-config";

type Clarity = ((...args: unknown[]) => void) & { q?: unknown[] };
type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  clarity?: Clarity;
};

function appendScript(src: string, attributes: Record<string, string> = {}, defer = false) {
  const absoluteSrc = new URL(src, document.baseURI).href;
  const alreadyLoaded = Array.from(document.head.querySelectorAll("script[src]")).some(
    (script) => (script as HTMLScriptElement).src === absoluteSrc,
  );
  if (alreadyLoaded) return;

  const script = document.createElement("script");
  script.src = src;
  script.async = !defer;
  script.defer = defer;
  for (const [name, value] of Object.entries(attributes)) script.setAttribute(name, value);
  document.head.appendChild(script);
}

export function ProductionAnalytics(): null {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const tags = siteConfig.analyticsTags;
    if (!tags) return;

    const analyticsWindow = window as AnalyticsWindow;

    if (typeof tags.ga4 === "string" && tags.ga4.trim()) {
      const id = tags.ga4.trim();
      analyticsWindow.dataLayer = analyticsWindow.dataLayer || [];
      analyticsWindow.gtag = function () {
        analyticsWindow.dataLayer!.push(arguments);
      };
      analyticsWindow.gtag("js", new Date());
      analyticsWindow.gtag("config", id);
      appendScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`);
    }

    if (typeof tags.clarity === "string" && tags.clarity.trim()) {
      const clarity: Clarity = function () {
        (analyticsWindow.clarity!.q = analyticsWindow.clarity!.q || []).push(arguments);
      };
      analyticsWindow.clarity = analyticsWindow.clarity || clarity;
      appendScript(`https://www.clarity.ms/tag/${encodeURIComponent(tags.clarity.trim())}`);
    }

    if (typeof tags.gtm === "string" && tags.gtm.trim()) {
      analyticsWindow.dataLayer = analyticsWindow.dataLayer || [];
      analyticsWindow.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      appendScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(tags.gtm.trim())}`);
    }

    if (typeof tags.cloudflare === "string" && tags.cloudflare.trim()) {
      appendScript("https://static.cloudflareinsights.com/beacon.min.js", {
        "data-cf-beacon": JSON.stringify({ token: tags.cloudflare.trim() }),
      });
    }

    if (
      typeof tags.plausible?.src === "string" &&
      typeof tags.plausible.domain === "string" &&
      tags.plausible.domain.trim()
    ) {
      try {
        const plausible = new URL(tags.plausible.src);
        if (plausible.protocol === "https:") {
          appendScript(tags.plausible.src, { "data-domain": tags.plausible.domain.trim() }, true);
        }
      } catch {
        // Invalid analytics configuration must never interfere with the site.
      }
    }
  }, []);

  return null;
}
