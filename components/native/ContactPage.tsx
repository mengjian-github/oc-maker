import { SiteHeader, SiteFooter, type SiteChromeProps } from "@/components/site/SiteChrome";
import { ContentSections, richText } from "./ContentSections";
import { ContactForm } from "./ContactForm";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";

export function ContactPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor((config as { language?: string }).language || "en");
  const chrome = config as unknown as SiteChromeProps["config"];
  return (
    <>
      <a className="ss-skip" href="#main">
        {t.skipToContent}
      </a>
      <SiteHeader config={chrome} currentPath={route.path} />
      <main id="main" className="oc-main">
        <section className="oc-page-head">
          <div className="oc-wrap">
            <h1 className="oc-page-title">{content.h1}</h1>
            {content.heroText ? <p className="oc-lede">{richText(content.heroText)}</p> : null}
          </div>
        </section>
        <section className="oc-section oc-section-contact" id="contact-form">
          <div className="oc-wrap">
            <ContactForm t={t} />
          </div>
        </section>
        <ContentSections sections={content.sections ?? []} />
      </main>
      <SiteFooter config={chrome} />
    </>
  );
}
