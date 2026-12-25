import { Faq, Section, inline } from "@/components/Layout";

export type HomeSection = {
  id: string;
  title: string;
  body: string;
  items?: { title: string; body: string }[];
  features?: { title: string; body: string }[];
  steps?: { title: string; body: string }[];
};

function SectionVisual({ id }: { id: string }) {
  if (id === "what-you-get") {
    return <figure className="kf-section-visual">
      <svg viewBox="0 0 420 142" role="img" aria-label="An example key result with its Camelot position and compatible neighbouring keys">
        <rect width="420" height="142" rx="14" fill="#70223c" />
        <text x="22" y="30" fill="#f6dfe7" fontSize="13">Key result</text>
        <text x="22" y="72" fill="#fff7ed" fontSize="30" fontWeight="700">C major</text>
        <rect x="22" y="88" width="62" height="30" rx="15" fill="#ffd166" />
        <text x="53" y="108" textAnchor="middle" fill="#32101e" fontSize="15" fontWeight="700">8B</text>
        <text x="202" y="30" fill="#f6dfe7" fontSize="13">Compatible neighbours</text>
        <g fontSize="14" fontWeight="700" textAnchor="middle">
          <circle cx="231" cy="76" r="29" fill="#9b536a" /><text x="231" y="81" fill="#fff7ed">7B</text>
          <circle cx="301" cy="76" r="29" fill="#ffd166" /><text x="301" y="81" fill="#32101e">8B</text>
          <circle cx="371" cy="76" r="29" fill="#9b536a" /><text x="371" y="81" fill="#fff7ed">9B</text>
        </g>
      </svg>
      <figcaption>One result connects the key, Camelot code and useful neighbours.</figcaption>
    </figure>;
  }
  if (id === "how-it-works") {
    return <figure className="kf-section-visual">
      <svg viewBox="0 0 420 142" role="img" aria-label="The local analysis path from audio file to musical result">
        <rect width="420" height="142" rx="14" fill="#70223c" />
        <g fontSize="13" fontWeight="700" textAnchor="middle">
          <rect x="18" y="40" width="82" height="58" rx="10" fill="#8b435b" /><text x="59" y="66" fill="#fff7ed">Audio</text><text x="59" y="85" fill="#f6dfe7">decode</text>
          <rect x="120" y="40" width="82" height="58" rx="10" fill="#8b435b" /><text x="161" y="66" fill="#fff7ed">Pitch</text><text x="161" y="85" fill="#f6dfe7">profile</text>
          <rect x="222" y="40" width="82" height="58" rx="10" fill="#8b435b" /><text x="263" y="66" fill="#fff7ed">Tempo</text><text x="263" y="85" fill="#f6dfe7">beats</text>
          <rect x="324" y="40" width="78" height="58" rx="10" fill="#ffd166" /><text x="363" y="66" fill="#32101e">Key</text><text x="363" y="85" fill="#32101e">+ BPM</text>
        </g>
        <g stroke="#ffd166" strokeWidth="2"><path d="M104 69h10" /><path d="M206 69h10" /><path d="M308 69h10" /></g>
      </svg>
      <figcaption>Your browser turns the file into pitch and tempo evidence.</figcaption>
    </figure>;
  }
  if (id === "limits") {
    return <figure className="kf-section-visual">
      <svg viewBox="0 0 420 142" role="img" aria-label="A browser analysis path with no server upload">
        <rect width="420" height="142" rx="14" fill="#70223c" />
        <rect x="22" y="28" width="376" height="88" rx="10" fill="#8b435b" />
        <text x="42" y="55" fill="#f6dfe7" fontSize="13">On this device</text>
        <text x="42" y="88" fill="#fff7ed" fontSize="17" fontWeight="700">audio file → local analysis</text>
        <text x="378" y="103" textAnchor="end" fill="#ffd166" fontSize="13" fontWeight="700">No file upload</text>
      </svg>
      <figcaption>The free scan runs locally; a larger file changes the estimate, not the destination.</figcaption>
    </figure>;
  }
  return null;
}

function StandardSection({ section, index }: { section: HomeSection; index: number }) {
  const entries = section.items ?? section.features;
  return <section className={`ss-section ${index % 2 ? "kf-tone-section" : ""}`} id={section.id}>
    <div className="ss-wrap">
      <div className="kf-section-heading">
        <div><h2>{section.title}</h2><div className="kf-section-lead">{inline(section.body)}</div></div>
        <SectionVisual id={section.id} />
      </div>
      {entries ? <div className="kf-feature-grid">{entries.map((entry) => <article key={entry.title}><h3>{entry.title}</h3><p>{inline(entry.body)}</p></article>)}</div> : null}
      {section.steps ? <div className="kf-steps">{section.steps.map((step, stepIndex) => <article key={step.title}><span>{stepIndex + 1}</span><div><h3>{step.title}</h3><p>{inline(step.body)}</p></div></article>)}</div> : null}
    </div>
  </section>;
}

export function HomeSections({ sections, faq }: { sections: HomeSection[]; faq: { question: string; answer: string }[] }) {
  const closing = sections.at(-1);
  const standard = sections.slice(0, -1);
  return <div className="kf-home-sections">
    {standard.map((section, index) => <StandardSection key={section.id} section={section} index={index} />)}
    <Section id="faq" title="Key Finder questions" className="kf-tone-section"><Faq items={faq} /></Section>
    {closing ? <Section key={closing.id} id={closing.id} className="kf-closing" title={closing.title}><p>{inline(closing.body)}</p><a className="kf-button" href="#tool">Analyze a song</a></Section> : null}
  </div>;
}
