import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { ContentSections, FaqList, richText } from "./ContentSections";
import { encodeState, SAMPLE_STATE } from "@/lib/oc-studio";
import type { NativeRouteProps } from "./registry";

export function FullBodyOcMakerPage({ route, content, config }: NativeRouteProps) {
  const sections = content.sections ?? [];
  const trySection = sections.find((s) => s.id === "try-it");
  const rest = sections.filter((s) => s.id !== "try-it");
  const presetHref = `/?c=${encodeURIComponent(encodeState(SAMPLE_STATE))}#tool`;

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

        {trySection ? (
          <section id={trySection.id} className="oc-section">
            <div className="oc-wrap">
              <h2>{trySection.title}</h2>
              {trySection.body
                ? trySection.body.split(/\n+/).map((p, i) => (
                    <p key={i} className="oc-prose">
                      {richText(p)}
                    </p>
                  ))
                : null}
              <div className="oc-closing-actions">
                <a className="oc-btn oc-btn-primary" href="/#tool">
                  Open the OC maker
                </a>
                <a className="oc-btn" href="/how-to-make-an-oc/">
                  Read the step-by-step OC guide
                </a>
                <a className="oc-btn" href={presetHref}>
                  Load the example preset
                </a>
              </div>
            </div>
          </section>
        ) : null}

        {content.faq && content.faq.length ? (
          <section id="faq" className="oc-section">
            <div className="oc-wrap">
              <h2>Questions about the full-body OC maker</h2>
              <FaqList faq={content.faq} />
            </div>
          </section>
        ) : null}

        <section className="oc-closing">
          <div className="oc-wrap">
            <div className="oc-closing-actions">
              <a className="oc-btn oc-btn-primary" href="/#tool">
                Open the OC maker
              </a>
              <a className="oc-btn" href="/how-to-make-an-oc/">
                Read the step-by-step OC guide
              </a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter config={config as never} />
    </>
  );
}
