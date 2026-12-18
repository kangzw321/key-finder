import { Faq, Section, inline } from "@/components/Layout";

type Item = { title: string; body: string };
type HomeSection = { id: string; title: string; body: string; items?: Item[]; steps?: Item[] };

export function HomeSections({ sections, faq }: { sections: HomeSection[]; faq: { question: string; answer: string }[] }) {
  return <div className="kf-home-sections">
    {sections.map((section, index) => {
      if (section.id === "next-track") return <Section key={section.id} id={section.id} className="kf-closing" title={section.title}><p>{inline(section.body)}</p><p><a href="/camelot-wheel/">Read the Camelot Wheel guide</a></p><a className="kf-button" href="#tool">Analyze a song</a></Section>;
      return <Section key={section.id} id={section.id === "tool" ? "what-you-get" : section.id} title={section.title} className={index % 2 ? "kf-tone-section" : ""}>
        <div className="kf-section-lead">{inline(section.body)}</div>
        {section.steps ? <div className="kf-steps">{section.steps.map((step, stepIndex) => <article key={step.title}><span>{stepIndex + 1}</span><div><h3>{step.title}</h3><p>{inline(step.body)}</p></div></article>)}</div> : null}
        {section.items ? <div className="kf-feature-grid">{section.items.map((item) => <article key={item.title}><h3>{item.title}</h3><p>{inline(item.body)}</p></article>)}</div> : null}
      </Section>;
    })}
    <Section id="faq" title="Key Finder questions" className="kf-tone-section"><Faq items={faq} /></Section>
  </div>;
}
