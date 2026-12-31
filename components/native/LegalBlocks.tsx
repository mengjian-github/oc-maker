import type { PageContent, Section } from "@/lib/content";
import { richText } from "./ContentSections";

export type LegalPageProps = {
  content: PageContent;
  eyebrow?: string;
};

export function PageTitleBand({
  h1,
  lede,
  meta,
}: {
  h1: string;
  lede?: string;
  meta?: string;
}) {
  return (
    <section className="oc-page-head">
      <div className="oc-wrap">
        <h1 className="oc-page-title">{h1}</h1>
        {lede ? <p className="oc-page-lede">{lede}</p> : null}
        {meta ? <p className="oc-page-meta">{meta}</p> : null}
      </div>
    </section>
  );
}

export function LegalBody({ sections }: { sections?: Section[] }) {
  const list = sections ?? [];
  return (
    <>
      {list.map((section) => (
        <section key={section.id} id={section.id} className="oc-section oc-legal-section">
          <div className="oc-wrap oc-legal-wrap">
            <h2>{section.title}</h2>
            {section.body ? <p className="oc-prose">{richText(section.body)}</p> : null}
            {section.items && section.items.length > 0 ? (
              <dl className="oc-legal-list">
                {section.items.map((item, i) => (
                  <div key={i} className="oc-legal-item">
                    <dt>{item.title}</dt>
                    <dd>{richText(item.body)}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {section.steps && section.steps.length > 0 ? (
              <ol className="oc-steps">
                {section.steps.map((step, i) => (
                  <li key={i}>{richText(typeof step === "string" ? step : step.body ?? "")}</li>
                ))}
              </ol>
            ) : null}
            {section.table ? (
              <div className="oc-table-wrap">
                <table>
                  {section.table.headers ? (
                    <thead>
                      <tr>
                        {section.table.headers.map((h, i) => (
                          <th key={i} scope="col">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                  ) : null}
                  <tbody>
                    {(section.table.rows ?? []).map((row, i) => (
                      <tr key={i}>
                        {row.map((cell, j) => (
                          <td key={j}>{richText(cell)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
        </section>
      ))}
    </>
  );
}
