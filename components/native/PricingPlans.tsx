"use client";

import { useEffect, useState } from "react";
import type { PageSection } from "@/lib/content";
import { richText } from "./ContentSections";

type PlanItem = { title: string; body: string };

type Plan = {
  itemIndex: number;
  tier: string;
  offer: string;
  cta: string;
  period: "free" | "monthly" | "annual" | "once";
  big: string;
  was?: string;
  term: string;
  featured?: boolean;
};

// First-party funnel steps (Plausible): the paid plan cards are the paywall.
const FUNNEL_KEY = "shipsite_funnel:";
type PlausibleFn = (name: string, options?: { props?: Record<string, string> }) => void;
const funnelPageFired = new Map<string, number>();

function trackFunnel(name: string): void {
  if (typeof window === "undefined") return;
  let store: Storage | null = null;
  try { store = window.sessionStorage; } catch { /* the in-page map below */ }
  let previous = 0;
  try { previous = Number(store?.getItem(FUNNEL_KEY + name) || 0); } catch { previous = funnelPageFired.get(name) ?? 0; }
  const now = Date.now();
  if (name === "paywall_viewed" ? previous > 0 : now - previous < 2000) return;
  try { store?.setItem(FUNNEL_KEY + name, String(now)); } catch { funnelPageFired.set(name, now); }
  const plausible = (window as unknown as { plausible?: PlausibleFn }).plausible;
  if (typeof plausible === "function") plausible(name, { props: { moment: "page" } });
}

const PLANS: Plan[] = [
  {
    itemIndex: 0,
    tier: "free",
    offer: "free",
    cta: "Open the free tool",
    period: "free",
    big: "$0",
    term: "no account needed",
  },
  {
    itemIndex: 1,
    tier: "pro",
    offer: "pro-intro",
    cta: "Get Pro \u2014 $1.99 first month",
    period: "monthly",
    big: "$1.99",
    was: "$4.99",
    term: "first month, then $4.99/month",
    featured: true,
  },
  {
    itemIndex: 2,
    tier: "pro-annual",
    offer: "pro-annual",
    cta: "Get Pro yearly",
    period: "annual",
    big: "$4.17/mo",
    term: "billed $49.99/year \u00b7 save $9.89",
  },
  {
    itemIndex: 3,
    tier: "studio",
    offer: "studio",
    cta: "Get Studio",
    period: "monthly",
    big: "$9.99/mo",
    term: "billed monthly",
  },
  {
    itemIndex: 4,
    tier: "studio-annual",
    offer: "studio-annual",
    cta: "Get Studio yearly",
    period: "annual",
    big: "$8.33/mo",
    term: "billed $99.99/year \u00b7 save $19.89",
  },
  {
    itemIndex: 5,
    tier: "pro-pass",
    offer: "pro-pass",
    cta: "Get the 7-Day Pass",
    period: "once",
    big: "$2.99",
    term: "one payment, 7 days of Pro",
  },
];

function splitName(title: string): string {
  const dash = title.indexOf(" \u2014 ");
  return dash > 0 ? title.slice(0, dash) : title;
}

function PlanCard({ item, plan }: { item: PlanItem; plan: Plan }) {
  const paid = plan.period !== "free";
  const name = splitName(item.title) || plan.tier;
  return (
    <li
      className={`oc-plan${plan.featured ? " is-featured" : ""}`}
      data-plan={plan.tier}
      data-period={plan.period}
    >
      <h3 className="oc-plan-name">{name}</h3>
      <p className="oc-plan-price">
        <span className="oc-price-big">{plan.big}</span>
        {plan.was ? (
          <span className="oc-price-was">
            <span className="oc-sr">Regular price </span>
            {plan.was}
          </span>
        ) : null}
        <span className="oc-price-term">{plan.term}</span>
      </p>
      <p className="oc-plan-body">{richText(item.body)}</p>
      {paid ? (
        <a
          className={plan.featured ? "oc-btn oc-btn-primary oc-plan-cta" : "oc-btn oc-plan-cta"}
          href={`/api/pay/checkout?plan=${encodeURIComponent(plan.tier)}`}
          data-shipsite-checkout
          data-product={plan.tier}
          data-shipsite-cta
          data-shipsite-moment="page"
          data-shipsite-offer={plan.offer}
        >
          {plan.cta}
        </a>
      ) : (
        <a className="oc-btn oc-plan-cta" href="/#tool">
          {plan.cta}
        </a>
      )}
    </li>
  );
}

export function PricingPlans({ section }: { section: PageSection }) {
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");
  useEffect(() => {
    const grid = document.querySelector<HTMLElement>(".oc-plan-grid");
    if (!grid) return;
    let io: IntersectionObserver | null = null;
    const view = () => trackFunnel("paywall_viewed");
    const paid = Array.from(grid.querySelectorAll("a[data-shipsite-checkout]")).map((link) => link.closest("li") ?? link);
    if (typeof IntersectionObserver === "function" && paid.length) {
      io = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) { view(); io?.disconnect(); }
      }, { threshold: 0.4 });
      paid.forEach((card) => io?.observe(card));
    } else view();
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target?.closest("a[data-shipsite-checkout]")) return;
      trackFunnel("purchase_clicked");
      trackFunnel("checkout_started");
    };
    grid.addEventListener("click", onClick);
    return () => { io?.disconnect(); grid.removeEventListener("click", onClick); };
  }, []);
  const items = section.items ?? [];
  const at = (i: number): PlanItem => items[i] ?? { title: "", body: "" };

  return (
    <section id={section.id} className="oc-section oc-pricing-plans">
      <div className="oc-wrap">
        <h2>{section.title}</h2>
        {section.body ? <p className="oc-prose oc-pricing-lede">{richText(section.body)}</p> : null}

        <div className="oc-billing-toggle" role="group" aria-label="Billing period">
          <button
            type="button"
            aria-pressed={billing === "monthly"}
            onClick={() => setBilling("monthly")}
          >
            Monthly
          </button>
          <button
            type="button"
            aria-pressed={billing === "annual"}
            onClick={() => setBilling("annual")}
          >
            Yearly
          </button>
        </div>

        <ul className="oc-plan-grid" data-billing={billing}>
          {PLANS.map((p) => (
            <PlanCard key={p.tier} item={at(p.itemIndex)} plan={p} />
          ))}
        </ul>
      </div>
    </section>
  );
}
