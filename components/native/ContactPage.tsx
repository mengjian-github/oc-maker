import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { ContentSections, richText } from "./ContentSections";
import ContactForm from "./ContactForm";
import type { NativeRouteProps } from "./registry";

export function ContactPage({ route, content, config }: NativeRouteProps) {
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
        <section className="oc-section oc-section-contact" id="contact-form">
          <div className="oc-wrap">
            <ContactForm />
          </div>
        </section>
        <ContentSections sections={content.sections ?? []} />
      </main>
      <SiteFooter config={config as never} />
    </>
  );
}
