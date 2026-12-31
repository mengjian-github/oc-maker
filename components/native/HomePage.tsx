import type { NativeRouteProps } from "./registry";
import { SiteHeader, SiteFooter, type SiteChromeProps } from "@/components/site/SiteChrome";
import { ContentSection, FaqList, SectionBody } from "./ContentSections";
import OcStudioTool from "./OcStudioTool";
import { uiStringsFor } from "@/lib/ui-strings";

function str(t: unknown, key: string, fallback: string): string {
  const rec = t as Record<string, unknown> | null;
  const v = rec ? rec[key] : undefined;
  return typeof v === "string" && v.length > 0 ? v : fallback;
}

export function HomePage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor((config as { language?: string }).language || "en");
  const chrome = config as unknown as SiteChromeProps["config"];
  const sections = content.sections ?? [];
  const faq = content.faq ?? [];
  const ctas = content.ctas ?? [];
  const primary = ctas.find((c) => c.primary) ?? ctas[0];
  const secondary = ctas.find((c) => !c.primary && c !== primary);

  return (
    <>
      <a className="ss-skip" href="#main">
        {str(t, "skipToMain", "Skip to content")}
      </a>
      <SiteHeader config={chrome} currentPath={route.path} />
      <main id="main">
        <section id="tool" className="oc-hero" aria-labelledby="oc-home-title">
          <div className="oc-wrap">
            <h1 id="oc-home-title" className="oc-hero-title">
              {content.h1}
            </h1>
            <OcStudioTool canvasLabel={str(t, "toolCanvasLabel", "Character preview")} />
            {content.heroText ? <p className="oc-hero-lede">{renderCopy(content.heroText)}</p> : null}
          </div>
        </section>

        <div className="oc-sections">
          {sections.map((raw, index) => {
            const section =
              raw.id === "tool" ? { ...raw, id: "how-the-studio-works" } : raw;
            if (index === 0 || section.id === "faq") {
              return <ContentSection key={section.id} section={section} />;
            }
            return (
              <details key={section.id} id={section.id} className="oc-fold oc-section">
                <summary>
                  <h2>{section.title}</h2>
                </summary>
                <div className="oc-wrap oc-fold-body">
                  <SectionBody section={section} />
                </div>
              </details>
            );
          })}
        </div>

        {faq.length > 0 ? (
          <section className="oc-section oc-faq-section" aria-labelledby="oc-home-faq">
            <div className="oc-wrap">
              <h2 id="oc-home-faq">{str(t, "faqTitle", "Questions")}</h2>
              <FaqList faq={faq} />
            </div>
          </section>
        ) : null}

        {primary ? (
          <section className="oc-closing" aria-labelledby="oc-home-closing">
            <div className="oc-wrap">
              <h2 id="oc-home-closing">{str(t, "closingTitle", "Start your character")}</h2>
              <div className="oc-closing-actions">
                <a className="oc-btn oc-btn-primary" href="#tool">
                  {primary.label}
                </a>
                {secondary ? (
                  <a className="oc-btn" href={secondary.href}>
                    {secondary.label}
                  </a>
                ) : null}
              </div>
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter config={chrome} />
    </>
  );
}


function renderCopy(value: string) {
  const text = String(value ?? "");
  const chunks = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g);
  return chunks.map((chunk, index) => {
    const bold = /^\*\*([^*]+)\*\*$/.exec(chunk);
    if (bold) return <strong key={index}>{bold[1]}</strong>;
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(chunk);
    if (!link) return chunk;
    const label = link[1];
    const href = link[2];
    if (href.startsWith("https://")) {
      return <a key={index} href={href} data-prose-link="" rel="nofollow noopener" target="_blank">{label}</a>;
    }
    return <a key={index} href={href} data-prose-link="">{label}</a>;
  });
}
