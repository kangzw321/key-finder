"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { track } from "@/lib/shipsite-events";
import type { SiteConfig } from "@/lib/site-config";
import type { PageContent } from "@/lib/content";
import type { uiStringsFor } from "@/lib/ui-strings";
import { PrimaryAction, ToolFrame } from "@/components/Layout";
import { analyzePcm, resultAsText, type AnalysisResult, type AnalysisProgress } from "@/lib/audio-analysis";

type Strings = ReturnType<typeof uiStringsFor>;
type ToolState = "empty" | "ready" | "working" | "result" | "error";

function Wheel({ result }: { result: AnalysisResult }) {
  const cells = useMemo(() => {
    const current = Number.parseInt(result.camelot, 10);
    const letter = result.camelot.slice(-1);
    return Array.from({ length: 12 }, (_, index) => {
      const number = ((current + index - 1 + 12) % 12) + 1;
      return { number, code: `${number}${letter}`, angle: index * 30 - 90 };
    });
  }, [result.camelot]);
  const compatible = new Set(result.compatible.map((item) => item.camelot));
  return (
    <figure className="kf-wheel-figure" aria-label={`${result.camelot} Camelot wheel with compatible neighbouring keys`}>
      <svg className="kf-wheel" viewBox="0 0 300 300" role="img" aria-labelledby="kf-wheel-title kf-wheel-desc">
        <title id="kf-wheel-title">{result.key}, {result.camelot}</title>
        <desc id="kf-wheel-desc">The detected key is in the centre. Compatible relative and adjacent keys are highlighted around the dial.</desc>
        <circle cx="150" cy="150" r="137" fill="#462c3d" stroke="#9fd8cb" strokeWidth="2" />
        <circle cx="150" cy="150" r="76" fill="#321f2b" stroke="#654457" strokeWidth="2" />
        {cells.map((cell) => {
          const radians = (cell.angle * Math.PI) / 180;
          const x = 150 + Math.cos(radians) * 106;
          const y = 150 + Math.sin(radians) * 106;
          const active = cell.code === result.camelot;
          const near = compatible.has(cell.code);
          return (
            <g key={cell.code}>
              <circle cx={x} cy={y} r={active ? 23 : 19} fill={active ? "#ffd166" : near ? "#9fd8cb" : "#56394b"} stroke={active || near ? "#fff7ed" : "#9c7b8e"} strokeWidth="2" />
              <text x={x} y={y + 5} textAnchor="middle" fontSize={active ? 17 : 14} fontWeight="700" fill={active || near ? "#321f2b" : "#fff7ed"}>{cell.code}</text>
            </g>
          );
        })}
        <text x="150" y="139" textAnchor="middle" fontSize="13" fill="#e1cbd8">Detected key</text>
        <text x="150" y="167" textAnchor="middle" fontSize="23" fontWeight="750" fill="#fff7ed">{result.key}</text>
        <text x="150" y="190" textAnchor="middle" fontSize="14" fontWeight="700" fill="#ffd166">{result.camelot} · {result.openKey}</text>
      </svg>
      <figcaption>Camelot neighbours for this result: relative, +1 and −1.</figcaption>
    </figure>
  );
}

function Player({ url, strings }: { url: string; strings: Strings }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      try { await audio.play(); setPlaying(true); } catch { setPlaying(false); }
    } else { audio.pause(); setPlaying(false); }
  };
  return (
    <div className="kf-player" data-playback>
      <audio
        ref={audioRef}
        src={url}
        preload="metadata"
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
        onEnded={() => setPlaying(false)}
      />
      <button className="kf-play" type="button" onClick={toggle} aria-label={playing ? strings.pause : strings.play} aria-pressed={playing} title={`${strings.play} / ${strings.pause}`}>
        <span aria-hidden="true">{playing ? "Ⅱ" : "▶"}</span><span>{playing ? strings.pause : strings.play}</span>
      </button>
      <label className="kf-seek">
        <span className="sr-only">{strings.seek}</span>
        <input
          aria-label={strings.seek}
          type="range"
          min="0"
          max={duration || 1}
          step="0.01"
          value={Math.min(time, duration || 1)}
          onChange={(event) => {
            const next = Number(event.target.value);
            if (audioRef.current) audioRef.current.currentTime = next;
            setTime(next);
          }}
        />
      </label>
      <output className="kf-time">{Math.floor(time / 60)}:{Math.floor(time % 60).toString().padStart(2, "0")}</output>
    </div>
  );
}

export default function KeyFinderTool({ strings }: { content?: PageContent; config?: SiteConfig; strings: Strings }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const activeRunRef = useRef(0);
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState("");
  const [state, setState] = useState<ToolState>("empty");
  const [error, setError] = useState("");
  const [errorCode, setErrorCode] = useState("");
  const [progress, setProgress] = useState<AnalysisProgress>({ stage: "preparing", progress: 0, message: strings.preparing });
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [over, setOver] = useState(false);

  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  useEffect(() => () => { activeRunRef.current += 1; }, []);

  const choose = (next: File | null) => {
    activeRunRef.current += 1;
    setError("");
    setErrorCode("");
    setResult(null);
    setCopied(false);
    if (!next) {
      setFile(null);
      setUrl("");
      setState("empty");
      return;
    }
    if (next.size > 100 * 1024 * 1024) {
      setFile(null);
      setUrl("");
      setState("error");
      setErrorCode("too_large");
      setError(strings.tooLarge);
      return;
    }
    setFile(next);
    setUrl(URL.createObjectURL(next));
    setState("ready");
    void run(next);
  };

  const run = async (targetFile: File | null = file) => {
    if (!targetFile) {
      setError("");
      setErrorCode("");
      setState("empty");
      inputRef.current?.click();
      return;
    }
    const runId = ++activeRunRef.current;
    setState("working");
    setError("");
    setErrorCode("");
    setResult(null);
    setCopied(false);
    setProgress({ stage: "preparing", progress: 0.02, message: strings.preparing });
    try {
      const buffer = await targetFile.arrayBuffer();
      if (activeRunRef.current !== runId) return;
      const AudioContextClass = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) throw new Error("decode");
      const context = new AudioContextClass();
      let decoded: AudioBuffer;
      try { decoded = await context.decodeAudioData(buffer.slice(0)); } catch { await context.close(); throw new Error("decode"); }
      if (decoded.duration > 600) { await context.close(); throw new Error("tooLong"); }
      const samples = new Float32Array(decoded.length);
      for (let channel = 0; channel < decoded.numberOfChannels; channel += 1) {
        const data = decoded.getChannelData(channel);
        for (let index = 0; index < data.length; index += 1) samples[index] += data[index] / decoded.numberOfChannels;
      }
      const originalRate = decoded.sampleRate;
      const channels = decoded.numberOfChannels;
      await context.close();
      if (activeRunRef.current !== runId) return;
      setProgress({ stage: "spectrum", progress: 0.06, message: strings.spectrum });
      const next = await analyzePcm({ samples, sampleRate: originalRate, channels }, (update) => {
        if (activeRunRef.current !== runId) return;
        setProgress({ ...update, message: update.stage === "tempo" ? strings.tempo : update.stage === "complete" ? "Analysis complete" : strings.spectrum });
      }, () => activeRunRef.current !== runId);
      if (activeRunRef.current !== runId) return;
      setResult(next);
      setState("result");
      requestAnimationFrame(() => {
        if (activeRunRef.current === runId) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    } catch (cause) {
      if (activeRunRef.current !== runId) return;
      const code = cause instanceof Error ? cause.message : "analysis";
      const knownCode = ["decode", "insufficient", "tooLong", "cancelled"].includes(code) ? code : "analysis";
      setError(knownCode === "decode" ? strings.decodeError : knownCode === "insufficient" ? strings.insufficient : knownCode === "tooLong" ? strings.tooLong : strings.analysisError);
      setErrorCode(knownCode === "tooLong" ? "too_long" : knownCode);
      setState("error");
    }
  };

  const download = (kind: "txt" | "csv") => {
    if (!result || !file) return;
    const text = kind === "txt" ? resultAsText(result, file.name) : [
      "file,key,relative_key,camelot,open_key,bpm,key_confidence,bpm_confidence,duration_seconds",
      [file.name, result.key, result.relativeKey, result.camelot, result.openKey, result.bpm, result.keyConfidence, result.bpmConfidence, result.durationSeconds.toFixed(2)].map((value) => `"${String(value).replaceAll('"', '""')}"`).join(","),
    ].join("\n");
    const blob = new Blob([text], { type: kind === "csv" ? "text/csv;charset=utf-8" : "text/plain;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = `${file.name.replace(/\.[^.]+$/, "")}-key-finder.${kind}`;
    anchor.click();
    track("export", { format: kind }, { kit: false });
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  };

  const primaryLabel = state === "working" ? strings.analyzing : file ? strings.analyze : strings.selectFile;
  const status = state === "working" ? progress.message : state === "result" ? `${result?.key} · ${result?.camelot} · ${result?.bpm} BPM` : file ? `${file.name} · ${(file.size / 1024 / 1024).toFixed(1)} MB` : state === "error" ? error : "MP3, WAV, M4A, AAC, OGG or FLAC";
  const working = state === "working";

  return (
    <div data-capability="local-audio-key-analysis" data-operation="tool-spec" data-state={state === "empty" ? "idle" : state} data-error={state === "error" ? errorCode || "analysis" : undefined}>
    <ToolFrame
      label={strings.localAnalysis}
      state={state === "empty" || state === "ready" ? "idle" : state}
      error={errorCode}
      className={`kf-tool kf-state-${state}`}
    >
      <div className={`kf-workspace${result ? " has-result" : ""}`}>
        <div className="kf-input-column">
          <input ref={inputRef} id="kf-file" className="kf-file-input" type="file" accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.flac" disabled={working} data-primary-upload="true" data-tool-input="audio-file" aria-label="Choose an audio file" onChange={(event) => choose(event.target.files?.[0] ?? null)} />
          <div
            className="ss-drop kf-dropzone"
            data-over={over || undefined}
            onDragOver={(event) => { event.preventDefault(); if (!working) setOver(true); }}
            onDragLeave={() => setOver(false)}
            onDrop={(event) => {
              event.preventDefault();
              setOver(false);
              if (!working) choose(event.dataTransfer.files?.[0] ?? null);
            }}
          >
            <label
              className="kf-choose"
              htmlFor="kf-file"
              role="button"
              tabIndex={working ? -1 : 0}
              aria-disabled={working || undefined}
              onKeyDown={(event) => {
                if (!working && (event.key === "Enter" || event.key === " ")) {
                  event.preventDefault();
                  inputRef.current?.click();
                }
              }}
            >{file ? "Choose a different song" : "Choose an audio file"}</label>
            <span className="kf-hint">{file ? `${file.name} · ${(file.size / 1024 / 1024).toFixed(1)} MB` : "or choose an audio file from your device"}</span>
          </div>
          {working ? (
            <div className="kf-progress" data-state="working" role="status" aria-label="Analysis progress">
              <div className="kf-progress-heading"><strong>{progress.message}</strong><span>{Math.round(progress.progress * 100)}%</span></div>
              <div className="kf-progress-track" role="progressbar" aria-label={strings.analyzing} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress.progress * 100)}>
                <span style={{ width: `${Math.max(2, progress.progress * 100)}%` }} />
              </div>
              <p>Reading the whole track on this device. Keep this tab open.</p>
            </div>
          ) : null}
          {!result && !working ? (
            <div className="kf-ready-notes" role="group" aria-label="What the analysis returns">
              <span><strong>Key</strong> major or minor</span>
              <span><strong>BPM</strong> 60–200 detection</span>{" · "}
              <span><strong>Camelot</strong> plus 3 compatible keys</span>
            </div>
          ) : null}
          <div className="kf-primary-row">
            <PrimaryAction type="button" className="kf-analyze-button" data-jtbd-action="analyze" aria-disabled={working || undefined} aria-busy={working} onClick={() => { if (!working) void run(); }}>
              {primaryLabel}
            </PrimaryAction>
            {file ? <span className="kf-primary-hint">{strings.local}</span> : null}
          </div>
          {state === "error" && error ? (
            <div className="kf-error-panel" data-tool-output="local-audio-key-analysis" data-state="error">
              <p className="kf-error" role="alert">{error}</p>
              <button className="kf-retry" type="button" onClick={() => {
                activeRunRef.current += 1;
                if (url) URL.revokeObjectURL(url);
                setFile(null);
                setResult(null);
                setUrl("");
                setState("empty");
                setError("");
                setErrorCode("");
                setCopied(false);
                if (inputRef.current) {
                  inputRef.current.value = "";
                  inputRef.current.focus();
                }
              }}>Choose another</button>
            </div>
          ) : null}
        </div>
        {result && file ? (
          <div className="kf-result" ref={resultRef} data-tool-output="local-audio-key-analysis" data-state="success" tabIndex={-1}>
            <div className="kf-result-actions">
              <button type="button" className="kf-secondary" data-shipsite-export data-tool-download onClick={() => download("csv")}>Export CSV</button>
              <button type="button" className="kf-secondary" data-shipsite-export data-tool-download onClick={() => download("txt")}>Export TXT</button>
              <button type="button" className="kf-copy" onClick={async () => { await navigator.clipboard.writeText(resultAsText(result, file.name)); setCopied(true); }}>{copied ? "Copied" : "Copy result"}</button>
            </div>
            {result.notice === "insufficient" ? (
              <p className="kf-analysis-note" role="status">Too little usable audio was decoded for a musical estimate. C major and 120 BPM are neutral local defaults, not measured content.</p>
            ) : result.notice === "short" ? (
              <p className="kf-analysis-note" role="status">This track is very short, so its key and tempo estimates may be unreliable.</p>
            ) : null}
            <div className="kf-result-summary">
              <div className="kf-key-lockup"><span>Detected key</span><strong>{result.key}</strong><small>{result.keyConfidence}% key confidence</small></div>
              <div className="kf-readouts">
                <div><span>Camelot</span><strong>{result.camelot}</strong><small>{result.openKey} Open Key</small></div>
                <div><span>Tempo</span><strong>{`${result.bpm} BPM`}</strong><small>{result.bpmConfidence}% confidence</small></div>
                <div><span>Relative</span><strong>{result.relativeKey}</strong><small>shares the key signature</small></div>
                <div><span>Duration</span><strong>{Math.floor(result.durationSeconds / 60)}:{Math.floor(result.durationSeconds % 60).toString().padStart(2, "0")}</strong><small>decoded audio</small></div>
              </div>
              <Player url={url} strings={strings} />
            </div>
            <Wheel result={result} />
            <div className="kf-compatible">
              <h3>Keys that mix smoothly</h3>
              <ul>{result.compatible.map((item) => <li key={item.camelot}><strong>{item.camelot}</strong><span>{item.key}</span><small>{item.relation}</small></li>)}</ul>
            </div>
            <details className="kf-alternatives">
              <summary>Alternative key readings</summary>
              <ul>{result.keyAlternatives.map((item) => <li key={item.key}><span>{item.key} · {item.camelot}</span><strong>{Math.round(item.share * 100)}%</strong></li>)}</ul>
            </details>
            <p className="kf-local-note">{strings.local} Need saved history and batch exports? <a href="/pricing/">See Pro and Studio</a>.</p>
          </div>
        ) : null}
      </div>
    </ToolFrame>
    </div>
  );
}
