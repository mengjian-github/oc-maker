"use client";
import { useEffect } from "react";
import { siteConfig } from "../lib/site-config";

type AnalyticsTags = {
  ga4?: string;
  clarity?: string;
  gtm?: string;
  cloudflare?: string | { token?: string } | null;
  plausible?: { src?: string; domain?: string } | null;
};

export function SiteAnalytics(): null {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const w = window as any;
    if (w.__shipsiteAnalyticsLoaded) return;
    const tags = (siteConfig as unknown as { analyticsTags?: AnalyticsTags }).analyticsTags;
    if (!tags || typeof tags !== "object") return;
    w.__shipsiteAnalyticsLoaded = true;
    const head = document.head;

    const append = (src: string, attrs: Record<string, string> = {}, async = true) => {
      const el = document.createElement("script");
      el.src = src;
      el.async = async;
      for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
      head.appendChild(el);
    };

    if (typeof tags.ga4 === "string" && tags.ga4) {
      w.dataLayer = w.dataLayer || [];
      w.gtag = function () {
        w.dataLayer.push(arguments);
      };
      w.gtag("js", new Date());
      w.gtag("config", tags.ga4);
      append("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(tags.ga4));
    }

    if (typeof tags.gtm === "string" && tags.gtm) {
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      append("https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(tags.gtm));
    }

    if (typeof tags.clarity === "string" && tags.clarity) {
      w.clarity = w.clarity || function () {
        (w.clarity.q = w.clarity.q || []).push(arguments);
      };
      append("https://www.clarity.ms/tag/" + encodeURIComponent(tags.clarity));
    }

    const cfToken = typeof tags.cloudflare === "string"
      ? tags.cloudflare
      : tags.cloudflare && typeof tags.cloudflare === "object" ? tags.cloudflare.token : undefined;
    if (typeof cfToken === "string" && cfToken) {
      append(
        "https://static.cloudflareinsights.com/beacon.min.js",
        { "data-cf-beacon": JSON.stringify({ token: cfToken }) },
      );
    }

    const plausible = tags.plausible;
    if (plausible && typeof plausible.src === "string" && plausible.src) {
      let valid = false;
      try {
        valid = new URL(plausible.src).protocol === "https:";
      } catch {
        valid = false;
      }
      if (valid) {
        append(
          plausible.src,
          typeof plausible.domain === "string" && plausible.domain ? { "data-domain": plausible.domain } : {},
        );
      }
    }
  }, []);
  return null;
}
