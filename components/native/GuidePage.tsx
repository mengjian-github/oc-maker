import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { ContentSections, FaqList, richText } from "./ContentSections";
import type { NativeRouteProps } from "./registry";

export function GuidePage({ route, content, config }: NativeRouteProps) {
  const sections = content.sections ?? [];
  const faqSection = sections.find((s) => s.id === "faq");
  const rest = sections.filter((s) => s.id !== "faq");
  const ctas = content.ctas ?? [];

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

        <ContentSections sections={rest} />

        {content.faq && content.faq.length ? (
          <section id="faq" className="oc-section">
            <div className="oc-wrap">
              <h2>{faqSection?.title ?? "Questions about making an OC"}</h2>
              {faqSection?.body ? <p className="oc-prose">{richText(faqSection.body)}</p> : null}
              <FaqList faq={content.faq} />
            </div>
          </section>
        ) : null}

        <section className="oc-closing">
          <div className="oc-wrap">
            <div className="oc-cta-row">
              {ctas.map((cta, index) => (
                <a
                  key={index}
                  className={`oc-btn ${cta.primary ? "oc-btn-primary" : "oc-btn-secondary"}`}
                  href={cta.href}
                >
                  {cta.label}
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter config={config as never} />
    </>
  );
}
