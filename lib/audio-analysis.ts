export type Mode = "major" | "minor";

export interface KeyCandidate {
  root: number;
  mode: Mode;
  key: string;
  camelot: string;
  score: number;
  share: number;
}

export interface AnalysisResult {
  key: string;
  relativeKey: string;
  camelot: string;
  openKey: string;
  bpm: number;
  durationSeconds: number;
  sampleRate: number;
  channels: number;
  keyConfidence: number;
  bpmConfidence: number;
  keyAlternatives: KeyCandidate[];
  compatible: Array<{ key: string; camelot: string; relation: string }>;
}

export interface AnalysisProgress {
  stage: "preparing" | "spectrum" | "tempo" | "complete";
  progress: number;
  message: string;
}

const NOTE_NAMES = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10];
const MAJOR_PROFILE = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const MINOR_PROFILE = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
const CAMELOT: Record<string, string> = {
  "C major": "8B", "G major": "9B", "D major": "10B", "A major": "11B", "E major": "12B", "B major": "1B",
  "G♭ major": "2B", "D♭ major": "3B", "A♭ major": "4B", "E♭ major": "5B", "B♭ major": "6B", "F major": "7B",
  "A minor": "8A", "E minor": "9A", "B minor": "10A", "G♭ minor": "11A", "D♭ minor": "12A", "A♭ minor": "1A",
  "E♭ minor": "2A", "B♭ minor": "3A", "F minor": "4A", "C minor": "5A", "G minor": "6A", "D minor": "7A",
};
const OPEN_KEYS: Record<string, string> = {
  "1A": "6m", "2A": "7m", "3A": "8m", "4A": "9m", "5A": "10m", "6A": "11m", "7A": "12m", "8A": "1m", "9A": "2m", "10A": "3m", "11A": "4m", "12A": "5m",
  "1B": "6d", "2B": "7d", "3B": "8d", "4B": "9d", "5B": "10d", "6B": "11d", "7B": "12d", "8B": "1d", "9B": "2d", "10B": "3d", "11B": "4d", "12B": "5d",
};
const RELATIONS = ["same slot", "relative", "one step clockwise", "one step counter-clockwise"];

export function keyLabel(root: number, mode: Mode): string {
  return `${NOTE_NAMES[((root % 12) + 12) % 12]} ${mode}`;
}

export function relativeKey(root: number, mode: Mode): string {
  return mode === "major" ? keyLabel(root + 9, "minor") : keyLabel(root + 3, "major");
}

export function camelotNeighbors(camelot: string): AnalysisResult["compatible"] {
  const match = /^(\d+)([AB])$/.exec(camelot);
  if (!match) return [];
  const number = Number(match[1]);
  const letter = match[2] as "A" | "B";
  const entries = Object.entries(CAMELOT);
  const find = (n: number, l: string) => entries.find(([, code]) => code === `${((n - 1 + 12) % 12) + 1}${l}`)?.[0] ?? "";
  return [
    { key: find(number, letter === "A" ? "B" : "A"), camelot: `${number}${letter === "A" ? "B" : "A"}`, relation: RELATIONS[1] },
    { key: find(number + 1, letter), camelot: `${(number % 12) + 1}${letter}`, relation: RELATIONS[2] },
    { key: find(number - 1, letter), camelot: `${((number - 2 + 12) % 12) + 1}${letter}`, relation: RELATIONS[3] },
  ];
}

function correlation(a: number[], b: number[]): number {
  const meanA = a.reduce((sum, n) => sum + n, 0) / a.length;
  const meanB = b.reduce((sum, n) => sum + n, 0) / b.length;
  let numerator = 0;
  let aa = 0;
  let bb = 0;
  for (let i = 0; i < a.length; i += 1) {
    const da = a[i] - meanA;
    const db = b[i] - meanB;
    numerator += da * db;
    aa += da * da;
    bb += db * db;
  }
  return aa && bb ? numerator / Math.sqrt(aa * bb) : 0;
}

function makeFft(size: number) {
  const levels = Math.log2(size);
  if (!Number.isInteger(levels)) throw new Error("FFT size must be a power of two");
  const reversed = new Uint32Array(size);
  for (let i = 0; i < size; i += 1) {
    let value = i;
    let out = 0;
    for (let bit = 0; bit < levels; bit += 1) {
      out = (out << 1) | (value & 1);
      value >>>= 1;
    }
    reversed[i] = out >>> 0;
  }
  const cos = new Float64Array(size / 2);
  const sin = new Float64Array(size / 2);
  for (let i = 0; i < size / 2; i += 1) {
    cos[i] = Math.cos((2 * Math.PI * i) / size);
    sin[i] = Math.sin((2 * Math.PI * i) / size);
  }
  return (real: Float64Array, imaginary: Float64Array) => {
    for (let i = 0; i < size; i += 1) {
      const j = reversed[i];
      if (j > i) {
        [real[i], real[j]] = [real[j], real[i]];
        [imaginary[i], imaginary[j]] = [imaginary[j], imaginary[i]];
      }
    }
    for (let block = 2; block <= size; block <<= 1) {
      const half = block >> 1;
      const stride = size / block;
      for (let start = 0; start < size; start += block) {
        for (let j = 0; j < half; j += 1) {
          const index = j * stride;
          const c = cos[index];
          const s = -sin[index];
          const even = start + j;
          const odd = even + half;
          const tr = real[odd] * c - imaginary[odd] * s;
          const ti = real[odd] * s + imaginary[odd] * c;
          real[odd] = real[even] - tr;
          imaginary[odd] = imaginary[even] - ti;
          real[even] += tr;
          imaginary[even] += ti;
        }
      }
    }
  };
}

function tempoFromEnvelope(envelope: number[], framesPerSecond: number): { bpm: number; confidence: number } {
  const mean = envelope.reduce((a, b) => a + b, 0) / Math.max(1, envelope.length);
  const centred = envelope.map((value) => Math.max(0, value - mean));
  const scores = new Float64Array(281);
  let bestBpm = 120;
  let best = 0;
  let second = 0;
  for (let bpm = 60; bpm <= 200; bpm += 0.5) {
    const lag = (60 * framesPerSecond) / bpm;
    let score = 0;
    let weight = 0;
    for (let multiple = 1; multiple <= 4; multiple += 1) {
      const shift = lag * multiple;
      const w = 1 / multiple;
      for (let i = 0; i + shift < centred.length; i += 1) {
        const low = Math.floor(i + shift);
        const fraction = i + shift - low;
        const interpolated = centred[low] * (1 - fraction) + (centred[low + 1] ?? 0) * fraction;
        score += centred[i] * interpolated * w;
        weight += w;
      }
    }
    const normalized = weight ? score / weight : 0;
    scores[Math.round((bpm - 60) * 2)] = normalized;
    if (normalized > best) {
      second = best;
      best = normalized;
      bestBpm = bpm;
    } else if (normalized > second) second = normalized;
  }
  const index = Math.round((bestBpm - 60) * 2);
  const left = scores[Math.max(0, index - 1)];
  const right = scores[Math.min(scores.length - 1, index + 1)];
  const denominator = left - 2 * best + right;
  if (Math.abs(denominator) > 1e-9) bestBpm += (0.25 * (left - right)) / denominator;
  bestBpm = Math.round(bestBpm * 10) / 10;
  if (bestBpm < 70) bestBpm *= 2;
  if (bestBpm > 180) bestBpm /= 2;
  const confidence = best > 0 ? Math.max(0, Math.min(100, Math.round(((best - second) / best) * 260))) : 0;
  return { bpm: Math.round(bestBpm * 10) / 10, confidence };
}

const yieldToBrowser = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

export async function analyzePcm(
  input: { samples: Float32Array; sampleRate: number; channels: number },
  onProgress: (progress: AnalysisProgress) => void,
  shouldCancel: () => boolean = () => false,
): Promise<AnalysisResult> {
  if (!input.samples.length || !Number.isFinite(input.sampleRate) || input.sampleRate <= 0) throw new Error("insufficient");
  const targetRate = Math.min(22050, input.sampleRate);
  const outputLength = Math.max(1, Math.floor((input.samples.length * targetRate) / input.sampleRate));
  const samples = input.sampleRate === targetRate ? input.samples : new Float32Array(outputLength);
  if (samples !== input.samples) {
    for (let i = 0; i < outputLength; i += 1) {
      const position = (i * input.sampleRate) / targetRate;
      const low = Math.floor(position);
      const fraction = position - low;
      samples[i] = input.samples[low] * (1 - fraction) + (input.samples[Math.min(low + 1, input.samples.length - 1)] ?? 0) * fraction;
    }
  }
  const durationSeconds = input.samples.length / input.sampleRate;
  if (durationSeconds < 0.75) throw new Error("insufficient");
  let sumSquares = 0;
  let peak = 0;
  const energyStride = Math.max(1, Math.floor(samples.length / 100000));
  let energyCount = 0;
  for (let i = 0; i < samples.length; i += energyStride) {
    sumSquares += samples[i] * samples[i];
    peak = Math.max(peak, Math.abs(samples[i]));
    energyCount += 1;
  }
  const rms = Math.sqrt(sumSquares / Math.max(1, energyCount));
  if (peak < 0.0001 || rms < 0.00005) throw new Error("insufficient");

  const size = 4096;
  const hop = 2048;
  const window = new Float64Array(size);
  for (let i = 0; i < size; i += 1) window[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (size - 1));
  const fft = makeFft(size);
  const chroma = new Float64Array(12);
  const envelope: number[] = [];
  let previousSpectrum = new Float64Array(size / 2);
  let frameCount = 0;
  onProgress({ stage: "spectrum", progress: 0.08, message: "Measuring pitch classes and rhythmic energy" });
  for (let offset = 0; offset + size <= samples.length; offset += hop) {
    if (shouldCancel()) throw new Error("cancelled");
    const real = new Float64Array(size);
    const imaginary = new Float64Array(size);
    let frameRms = 0;
    for (let i = 0; i < size; i += 1) {
      const sample = samples[offset + i];
      real[i] = sample * window[i];
      frameRms += sample * sample;
    }
    frameRms = Math.sqrt(frameRms / size);
    fft(real, imaginary);
    const spectrum = new Float64Array(size / 2);
    let flux = 0;
    if (frameRms > Math.max(0.0001, rms * 0.18)) {
      for (let bin = 1; bin < size / 2; bin += 1) {
        const magnitude = Math.hypot(real[bin], imaginary[bin]);
        spectrum[bin] = magnitude;
        flux += Math.max(0, magnitude - previousSpectrum[bin]);
        const frequency = (bin * targetRate) / size;
        if (frequency < 55 || frequency > 1760 || magnitude < 0.0001) continue;
        const midi = Math.round(69 + 12 * Math.log2(frequency / 440));
        if (midi < 33 || midi > 96) continue;
        const fundamentalStrength = magnitude / (1 + Math.abs(frequency - 440 * 2 ** ((midi - 69) / 12)) * 0.0002);
        chroma[((midi % 12) + 12) % 12] += fundamentalStrength;
        // Upper harmonics carry pitch evidence but should not overpower the fundamental.
        if (frequency < 900) chroma[((midi + 7) % 12 + 12) % 12] += fundamentalStrength * 0.04;
      }
    }
    envelope.push(flux / (size / 2));
    previousSpectrum = spectrum;
    frameCount += 1;
    if (frameCount % 24 === 0) {
      onProgress({ stage: "spectrum", progress: 0.08 + 0.64 * Math.min(1, offset / Math.max(1, samples.length - size)), message: "Reading harmony across the whole track" });
      await yieldToBrowser();
    }
  }
  if (frameCount < 3) throw new Error("insufficient");
  let chromaTotal = chroma.reduce((a, b) => a + b, 0);
  if (!chromaTotal) throw new Error("insufficient");
  const normalizedChroma = Array.from(chroma, (value) => value / chromaTotal);
  const candidates: KeyCandidate[] = [];
  for (let root = 0; root < 12; root += 1) {
    for (const mode of ["major", "minor"] as const) {
      const scale = mode === "major" ? MAJOR : MINOR;
      const profile = mode === "major" ? MAJOR_PROFILE : MINOR_PROFILE;
      const rotated = scale.map((_, index) => normalizedChroma[(root + scale[index]) % 12]);
      const score = correlation(rotated, profile);
      const key = keyLabel(root, mode);
      candidates.push({ root, mode, key, camelot: CAMELOT[key], score, share: 0 });
    }
  }
  candidates.sort((a, b) => b.score - a.score);
  const shifted = candidates.map((candidate) => Math.max(0, candidate.score - candidates[candidates.length - 1].score));
  const scoreTotal = shifted.reduce((a, b) => a + b, 0) || 1;
  candidates.forEach((candidate, index) => { candidate.share = shifted[index] / scoreTotal; });
  const winner = candidates[0];
  const keyConfidence = Math.max(1, Math.min(99, Math.round(48 + (winner.score - candidates[1].score) * 260 + winner.score * 35)));
  onProgress({ stage: "tempo", progress: 0.82, message: "Aligning beats and nearby keys" });
  await yieldToBrowser();
  const tempo = tempoFromEnvelope(envelope, targetRate / hop);
  const camelot = winner.camelot;
  onProgress({ stage: "complete", progress: 1, message: "Analysis complete" });
  return {
    key: winner.key,
    relativeKey: relativeKey(winner.root, winner.mode),
    camelot,
    openKey: OPEN_KEYS[camelot],
    bpm: tempo.bpm,
    durationSeconds,
    sampleRate: input.sampleRate,
    channels: input.channels,
    keyConfidence,
    bpmConfidence: tempo.confidence,
    keyAlternatives: candidates.slice(1, 4),
    compatible: camelotNeighbors(camelot),
  };
}

export function resultAsText(result: AnalysisResult, fileName: string): string {
  return [
    `Key Finder — ${fileName}`,
    `Key: ${result.key}`,
    `Relative key: ${result.relativeKey}`,
    `Camelot: ${result.camelot}`,
    `BPM: ${result.bpm}`,
    `Key confidence: ${result.keyConfidence}%`,
    `Compatible keys: ${result.compatible.map((item) => `${item.key} (${item.camelot})`).join(", ")}`,
  ].join("\n");
}
