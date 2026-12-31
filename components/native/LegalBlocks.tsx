import type { PageSection } from "@/lib/content";
import { richText } from "./ContentSections";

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
        {lede ? <p className="oc-page-lede">{richText(lede)}</p> : null}
        {meta ? <p className="oc-page-meta">{meta}</p> : null}
      </div>
    </section>
  );
}

export function LegalBody({ sections }: { sections?: PageSection[] }) {
  const list = sections ?? [];
  return (
    <article className="oc-legal">
      {list.map((section) => (
        <section key={section.id} id={section.id} className="oc-section oc-legal-section">
          <div className="oc-wrap oc-legal-wrap">
            <div className="oc-legal-text">
              <h2>{section.title}</h2>
              {section.body
                ? section.body.split(/\n+/).map((p, i) => (
                    <p key={i} className="oc-prose">
                      {richText(p)}
                    </p>
                  ))
                : null}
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
                    <li key={i}>
                      <strong>{step.title}</strong>
                      {step.body ? <span> {richText(step.body)}</span> : null}
                    </li>
                  ))}
                </ol>
              ) : null}
              {section.table ? (
                <div className="oc-table-wrap">
                  <table className="oc-table">
                    {section.table.caption ? <caption>{section.table.caption}</caption> : null}
                    <thead>
                      <tr>
                        {section.table.columns.map((h, i) => (
                          <th key={i} scope="col">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {(section.table.rows ?? []).map((row, i) => (
                        <tr key={i}>
                          {row.cells.map((cell, j) =>
                            j === 0 ? (
                              <th key={j} scope="row">
                                {richText(cell)}
                              </th>
                            ) : (
                              <td key={j}>{richText(cell)}</td>
                            ),
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {section.table.lastCheckedAt ? (
                    <p className="oc-table-note">
                      Last checked{" "}
                      <time dateTime={section.table.lastCheckedAt}>{section.table.lastCheckedAt}</time>
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ))}
    </article>
  );
}
