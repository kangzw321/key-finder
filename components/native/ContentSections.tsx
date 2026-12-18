import { inline } from "@/components/Layout";

export type ContentSection = { id: string; title: string; body: string; items?: { title: string; body: string }[]; steps?: { title: string; body: string }[]; table?: { caption?: string; columns: string[]; rows: { cells: string[] }[] } };

export function ContentSections({ sections, variant = "default" }: { sections: ContentSection[]; variant?: string }) {
  return <div className={`kf-policy-sections kf-policy-${variant}`}>
    {sections.map((section, index) => <section className={index % 2 ? "kf-policy-section kf-policy-tone" : "kf-policy-section"} id={section.id} key={section.id}>
      <div className="kf-shell kf-policy-grid">
        <div className="kf-policy-heading"><h2>{section.title}</h2></div>
        <div className="kf-policy-copy"><p className="kf-policy-lead">{inline(section.body)}</p>
          {section.table ? <div className="ss-scroll"><table>{section.table.caption ? <caption>{section.table.caption}</caption> : null}<thead><tr>{section.table.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead><tbody>{section.table.rows.map((row) => <tr key={row.cells[0]}>{row.cells.map((cell, index) => index === 0 ? <th key={cell} scope="row">{cell}</th> : <td key={`${row.cells[0]}-${index}`}>{cell}</td>)}</tr>)}</tbody></table></div> : null}
          {section.steps ? <ol className="kf-policy-steps">{section.steps.map((step) => <li key={step.title}><h3>{step.title}</h3><p>{inline(step.body)}</p></li>)}</ol> : null}
          {section.items ? <div className="kf-policy-items">{section.items.map((item) => <article key={item.title}><h3>{item.title}</h3><p>{inline(item.body)}</p></article>)}</div> : null}
        </div>
      </div>
    </section>)}
  </div>;
}
