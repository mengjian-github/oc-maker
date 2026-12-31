import type { ReactNode } from "react";
import type { PageSection } from "@/lib/content";

export type FaqItem = { question: string; answer: string };

/** Turn approved copy into React nodes: [label](href), **bold**. */
export function richText(text: string): ReactNode {
  if (!text) return null;
  const nodes: ReactNode[] = [];
  const linkRe = /\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  const pushText = (chunk: string) => {
    if (!chunk) return;
    const parts = chunk.split(/(\*\*[^*]+\*\*)/g);
    for (const part of parts) {
      if (!part) continue;
      if (part.startsWith("**") && part.endsWith("**")) {
        nodes.push(<strong key={`b${key++}`}>{part.slice(2, -2)}</strong>);
      } else {
        nodes.push(part);
      }
    }
  };
  while ((m = linkRe.exec(text))) {
    pushText(text.slice(last, m.index));
    const href = m[2];
    const external = /^https?:\/\//.test(href);
    nodes.push(
      <a
        key={`a${key++}`}
        href={href}
        {...(external ? { rel: "noopener noreferrer", target: "_blank" } : {})}
      >
        {m[1]}
      </a>,
    );
    last = m.index + m[0].length;
  }
  pushText(text.slice(last));
  return nodes;
}

export function SectionBody({ section }: { section: PageSection }) {
  return (
    <>
            {section.body
              ? section.body.split(/\n+/).map((p, i) => (
                  <p key={i} className="oc-prose">
                    {richText(p)}
                  </p>
                ))
              : null}
            {section.steps && section.steps.length ? (
              <ol className="oc-steps">
                {section.steps.map((step, i) => (
                  <li key={i}>
                    <h3>{step.title}</h3>
                    {step.body ? <p>{richText(step.body)}</p> : null}
                  </li>
                ))}
              </ol>
            ) : null}
            {section.items && section.items.length ? (
              <ul className="oc-items">
                {section.items.map((item, i) => (
                  <li key={i}>
                    <h3>{item.title}</h3>
                    <p>{richText(item.body)}</p>
                  </li>
                ))}
              </ul>
            ) : null}
            {section.table ? (
              <div>
                <div className="oc-table-wrap">
                  <table className="oc-table">
                    {section.table.caption ? <caption>{section.table.caption}</caption> : null}
                    {section.table.columns ? (
                      <thead>
                        <tr>
                          {section.table.columns.map((col, i) => (
                            <th key={i} scope="col">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                    ) : null}
                    <tbody>
                      {(section.table.rows ?? []).map((row, ri) => (
                        <tr key={ri}>
                          {row.cells.map((cell, ci) =>
                            ci === 0 ? (
                              <th key={ci} scope="row">
                                {richText(cell)}
                              </th>
                            ) : (
                              <td key={ci}>{richText(cell)}</td>
                            ),
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {section.table.lastCheckedAt ? (
                  <p className="oc-table-note">
                    Last checked{" "}
                    <time dateTime={section.table.lastCheckedAt}>{section.table.lastCheckedAt}</time>
                  </p>
                ) : null}
              </div>
            ) : null}
    </>
  );
}

export function ContentSection({ section }: { section: PageSection }) {
  return (
    <section id={section.id} className="oc-section">
      <div className="oc-wrap">
        {section.title ? <h2>{section.title}</h2> : null}
        <SectionBody section={section} />
      </div>
    </section>
  );
}

export function ContentSections({ sections }: { sections: PageSection[] }) {
  return (
    <div className="oc-sections">
      {sections.map((section) => (
        <ContentSection key={section.id} section={section} />
      ))}
    </div>
  );
}

export function FaqList({ faq }: { faq: FaqItem[] }) {
  if (!faq.length) return null;
  return (
    <div className="oc-faq">
      {faq.map((item, i) => (
        <div key={i} className="oc-faq-item">
          <h3 className="oc-faq-q">{item.question}</h3>
          <p>{richText(item.answer)}</p>
        </div>
      ))}
    </div>
  );
}
