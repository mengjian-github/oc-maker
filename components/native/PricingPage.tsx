import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { ContentSections, FaqList, richText } from "./ContentSections";
import { PricingPlans } from "./PricingPlans";
import type { NativeRouteProps } from "./registry";

export function PricingPage({ route, content, config }: NativeRouteProps) {
  const sections = content.sections ?? [];
  const plansSection = sections.find((s) => s.id === "plans");
  // Paid value plus the tool-made verifiable sample renders before the plan cards.
  const trustSection = sections.find((s) => s.id === "trust");
  const rest = sections.filter((s) => s.id !== "plans" && s.id !== "faq" && s.id !== "trust");
  const faqSection = sections.find((s) => s.id === "faq");

  return (
    <>
      <a className="ss-skip" href="#main">
        Skip to content
      </a>
      <SiteHeader config={config as never} currentPath={route.path} />
      <main id="main" className="oc-main">
        <section className="oc-page-head">
          <div className="oc-wrap">
            <h1 className="oc-page-title">{content.h1}</h1>
            {content.heroText ? <p className="oc-lede">{richText(content.heroText)}</p> : null}
          </div>
        </section>

        {trustSection ? <ContentSections sections={[trustSection]} /> : null}

        {plansSection ? <PricingPlans section={plansSection} /> : null}

        <ContentSections sections={rest} />

        {content.faq && content.faq.length ? (
          <section id="faq" className="oc-section">
            <div className="oc-wrap">
              <h2>{faqSection?.title ?? "Billing questions"}</h2>
              {faqSection?.body ? <p className="oc-prose">{richText(faqSection.body)}</p> : null}
              <FaqList faq={content.faq} />
            </div>
          </section>
        ) : null}

        <section className="oc-closing">
          <div className="oc-wrap">
            <a className="oc-btn oc-btn-primary" href="/#tool">
              Open the OC maker
            </a>
          </div>
        </section>
      </main>
      <SiteFooter config={config as never} />
    </>
  );
}
