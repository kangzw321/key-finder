/* Generated from the site's approved visual recipe. The layout kit owns
   geometry; this sheet and app/globals.css own the oxblood look. */
export const recipeStyles: string = `
:root {
  color-scheme: light;
  --background: #fffaf7;
  --surface: #fffaf7;
  --surface-alt: #f2e9e9;
  --text: #2b1d24;
  --muted: #69565f;
  --accent: #ffc65c;
  --on-accent: #311218;
  --secondary: #8b1e3f;
  --line: #d8c9ce;
  --radius: 24px;
}
html, body { background: var(--background); color: var(--text); }
html body { font-family: "Noto Sans", sans-serif; line-height: 1.65; }
h1, h2, h3, .brand { font-family: "DM Sans", sans-serif; font-weight: 700; letter-spacing: -.025em; }
::selection { background: var(--accent); color: var(--on-accent); }
a { text-underline-offset: .2em; }
.ss-primary { border: 0; border-radius: 12px; background: var(--accent); color: var(--on-accent); font-weight: 700; transition: background .2s ease, transform .2s ease; }
.ss-primary:hover { background: #f2b63e; transform: translateY(-2px); }
.ss-primary:active { background: #dba12e; transform: translateY(2px); }
.ss-primary[aria-disabled=true], .ss-primary:disabled { opacity: .62; cursor: not-allowed; }
.ss-secondary { border: 2px solid var(--secondary); border-radius: 12px; background: var(--surface); color: var(--text); transition: background .2s ease, transform .2s ease; }
.ss-secondary:hover { background: #ead4d9; transform: translateY(-2px); }
.ss-secondary:active { background: #dec0c8; transform: translateY(2px); }
.ss-drop { border: 2px solid var(--secondary); border-radius: 14px; background: var(--background); }
.ss-drop:hover, .ss-drop.drag-over { border: 3px solid var(--accent); background: var(--surface-alt); }
input, select, textarea { border: 2px solid var(--secondary); border-radius: 10px; background: var(--background); color: var(--text); }
input[type=range] { accent-color: var(--accent); }
:focus-visible { outline: 3px solid var(--secondary); outline-offset: 3px; }
.ss-faq { display: grid; gap: .75rem; }
.ss-faq details { border-bottom: 0; padding: 1rem 1.25rem; }
.result-key { color: var(--accent); }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; } }
`;
