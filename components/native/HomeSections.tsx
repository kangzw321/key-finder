import { Faq, Section, inline } from "@/components/Layout";

export type HomeSection = {
  id: string;
  title: string;
  body: string;
  features?: { title: string; body: string }[];
  steps?: { title: string; body: string }[];
  tableHeadings?: string[];
  readings?: { label: string; value: string; note: string }[];
  observation?: string;
  downloadLabel?: string;
  licenseLabel?: string;
};

function SectionVisual({ id }: { id: string }) {
  if (id === "what-you-get") {
    return <figure className="kf-section-visual">
      <svg viewBox="0 0 420 142" role="img" aria-label="A key result with its Camelot position and neighbouring keys">
        <rect x="1" y="1" width="418" height="140" rx="12" fill="#102a33" stroke="#45616a" />
        <text x="22" y="30" fill="#b6c9cd" fontSize="12">DETECTED KEY</text>
        <text x="22" y="72" fill="#ffffff" fontSize="30" fontWeight="700">C major</text>
        <rect x="22" y="88" width="62" height="30" rx="15" fill="#77e0d5" />
        <text x="53" y="108" textAnchor="middle" fill="#102a33" fontSize="15" fontWeight="700">8B</text>
        <text x="202" y="30" fill="#b6c9cd" fontSize="12">COMPATIBLE NEIGHBOURS</text>
        <g fontSize="14" fontWeight="700" textAnchor="middle">
          <rect x="202" y="46" width="58" height="58" rx="29" fill="#294751" /><text x="231" y="81" fill="#ffffff">7B</text>
          <rect x="272" y="46" width="58" height="58" rx="29" fill="#77e0d5" /><text x="301" y="81" fill="#102a33">8B</text>
          <rect x="342" y="46" width="58" height="58" rx="29" fill="#294751" /><text x="371" y="81" fill="#ffffff">9B</text>
        </g>
      </svg>
      <figcaption>One result connects the key, Camelot code and useful neighbours.</figcaption>
    </figure>;
  }
  if (id === "how-it-works") {
    return <figure className="kf-section-visual">
      <svg viewBox="0 0 420 142" role="img" aria-label="The local analysis path from audio file to musical result">
        <rect x="1" y="1" width="418" height="140" rx="12" fill="#102a33" stroke="#45616a" />
        <g fontSize="12" fontWeight="700" textAnchor="middle">
          <rect x="18" y="40" width="82" height="58" rx="10" fill="#294751" /><text x="59" y="65" fill="#ffffff">AUDIO</text><text x="59" y="83" fill="#b6c9cd">decode</text>
          <rect x="120" y="40" width="82" height="58" rx="10" fill="#294751" /><text x="161" y="65" fill="#ffffff">PITCH</text><text x="161" y="83" fill="#b6c9cd">profile</text>
          <rect x="222" y="40" width="82" height="58" rx="10" fill="#294751" /><text x="263" y="65" fill="#ffffff">TEMPO</text><text x="263" y="83" fill="#b6c9cd">beats</text>
          <rect x="324" y="40" width="78" height="58" rx="10" fill="#77e0d5" /><text x="363" y="65" fill="#102a33">KEY</text><text x="363" y="83" fill="#102a33">+ BPM</text>
        </g>
        <g stroke="#77e0d5" strokeWidth="2"><path d="M102 69h14m-5-5 5 5-5 5" /><path d="M204 69h14m-5-5 5 5-5 5" /><path d="M306 69h14m-5-5 5 5-5 5" /></g>
      </svg>
      <figcaption>Your browser turns the file into pitch and tempo evidence.</figcaption>
    </figure>;
  }
  if (id === "limits") {
    return <figure className="kf-section-visual">
      <svg viewBox="0 0 420 142" role="img" aria-label="A browser analysis path with no server upload">
        <rect x="1" y="1" width="418" height="140" rx="12" fill="#102a33" stroke="#45616a" />
        <rect x="22" y="28" width="376" height="88" rx="10" fill="#193842" stroke="#66878e" />
        <circle cx="42" cy="46" r="4" fill="#f2c477" /><circle cx="55" cy="46" r="4" fill="#77e0d5" />
        <text x="76" y="51" fill="#b6c9cd" fontSize="12">YOUR BROWSER · ON THIS DEVICE</text>
        <text x="42" y="83" fill="#ffffff" fontSize="17" fontWeight="700">audio file</text>
        <path d="M135 78h54m-7-6 7 6-7 6" stroke="#77e0d5" strokeWidth="2" />
        <text x="204" y="83" fill="#ffffff" fontSize="17" fontWeight="700">local analysis</text>
        <text x="337" y="103" textAnchor="middle" fill="#77e0d5" fontSize="12" fontWeight="700">0 SERVER UPLOADS</text>
      </svg>
      <figcaption>The free scan runs locally; a larger file changes the estimate, not the destination.</figcaption>
    </figure>;
  }
  return <figure className="kf-section-visual">
    <svg viewBox="0 0 420 142" role="img" aria-label="Example CSV and JSON result exports">
      <rect x="1" y="1" width="418" height="140" rx="12" fill="#102a33" stroke="#45616a" />
      <rect x="20" y="20" width="180" height="102" rx="9" fill="#193842" />
      <text x="34" y="43" fill="#77e0d5" fontSize="12" fontWeight="700">CSV</text>
      <text x="34" y="65" fill="#ffffff" fontSize="11">key,camelot,bpm</text><text x="34" y="84" fill="#b6c9cd" fontSize="11">C major,8B,120</text><text x="34" y="103" fill="#b6c9cd" fontSize="11">mode,confidence</text>
      <rect x="220" y="20" width="180" height="102" rx="9" fill="#193842" />
      <text x="234" y="43" fill="#77e0d5" fontSize="12" fontWeight="700">JSON</text>
      <text x="234" y="65" fill="#ffffff" fontSize="11">&#123; &quot;camelot&quot;: &quot;8B&quot;,</text><text x="234" y="84" fill="#b6c9cd" fontSize="11">&quot;bpm&quot;: 120 &#125;</text><text x="234" y="103" fill="#b6c9cd" fontSize="11">portable result data</text>
    </svg>
    <figcaption>Spreadsheet-ready CSV and structured JSON preserve the result.</figcaption>
  </figure>;
}

export function HomeSections({ sections, faq }: { sections: HomeSection[]; faq: { question: string; answer: string }[] }) {
  return <div className="kf-home-sections">
    {sections.map((section, index) => {
      if (section.id === "next-track") return <Section key={section.id} id={section.id} className="kf-closing" title={section.title}><p>{inline(section.body)}</p><p><a href="/camelot-wheel/">Read the Camelot Wheel guide</a> · <a href="/keyfinder/">Read the Keyfinder guide</a></p><a className="kf-button" href="#tool">Analyze a song</a></Section>;
      if (section.id === "licensed-sample-test") return <Section key={section.id} id={section.id} className="kf-tone-section" title={section.title}>
        <div className="kf-section-lead">{inline(section.body)}</div>
        <div className="kf-steps">{section.steps?.map((step, index) => <article key={step.title}><span>{index + 1}</span><div><h3>{step.title}</h3><p>{inline(step.body)}</p></div></article>)}</div>
        <div className="ss-scroll" tabIndex={0}><table><thead><tr>{section.tableHeadings?.map((heading) => <th scope="col" key={heading}>{heading}</th>)}</tr></thead><tbody>{section.readings?.map((reading) => <tr key={reading.label}><th scope="row">{reading.label}</th><td><strong>{reading.value}</strong></td><td>{reading.note}</td></tr>)}</tbody></table></div>
        <p>{inline(section.observation ?? "")}</p>
        <p><a className="kf-secondary" href="/audio/key-finder-d-minor-96.wav" download>{section.downloadLabel}</a></p>
        <p><a href="/audio/key-finder-d-minor-96-LICENSE.txt">{section.licenseLabel}</a></p>
      </Section>;
      if (section.id === "suspicious-readings") return <Section key={section.id} id={section.id} title={section.title}>
        <div className="kf-section-lead">{inline(section.body)}</div>
        <div className="kf-feature-grid">{section.features?.map((item) => <article key={item.title}><h3>{item.title}</h3><p>{inline(item.body)}</p></article>)}</div>
      </Section>;
      return <section className={`ss-section ${index % 2 ? "kf-tone-section" : ""}`} id={section.id} key={section.id}>
        <div className="ss-wrap">
          <div className="kf-section-heading">
            <div><h2>{section.title}</h2><div className="kf-section-lead">{inline(section.body)}</div></div>
            <SectionVisual id={section.id} />
          </div>
          {section.features ? <div className="kf-feature-grid">{section.features.map((feature) => <article key={feature.title}><h3>{feature.title}</h3><p>{inline(feature.body)}</p></article>)}</div> : null}
          {section.steps ? <div className="kf-steps">{section.steps.map((step, stepIndex) => <article key={step.title}><span>{stepIndex + 1}</span><div><h3>{step.title}</h3><p>{inline(step.body)}</p></div></article>)}</div> : null}
        </div>
      </section>;
    })}
    <Section id="faq" title="Key Finder questions" className="kf-tone-section"><Faq items={faq} /></Section>
  </div>;
}
