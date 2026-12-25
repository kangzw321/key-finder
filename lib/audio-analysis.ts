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
  notice?: "short" | "insufficient";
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

// Tempo needs a much shorter analysis window than harmony. Long chroma frames
// smear percussive attacks (at 8 kHz a 4096-sample frame is about half a beat),
// which can make the half-tempo autocorrelation look stronger than the beat.
async function spectralFluxEnvelope(samples: Float32Array, sampleRate: number): Promise<{ values: number[]; hop: number }> {
  const size = 1024;
  const hop = 256;
  const bins = size / 2;
  const values: number[] = [];
  const previous = new Float64Array(bins);
  const window = new Float64Array(size);
  for (let index = 0; index < size; index += 1) {
    window[index] = 0.5 - 0.5 * Math.cos((2 * Math.PI * index) / (size - 1));
  }
  const fft = makeFft(size);
  let frameCount = 0;
  for (let offset = 0; offset + size <= samples.length; offset += hop) {
    const real = new Float64Array(size);
    const imaginary = new Float64Array(size);
    for (let index = 0; index < size; index += 1) real[index] = samples[offset + index] * window[index];
    fft(real, imaginary);
    let flux = 0;
    let energy = 0;
    // Logarithmic magnitudes keep loud low notes from drowning out attacks in
    // the rest of the spectrum. Ignore DC and the poorly resolved lowest bin.
    for (let bin = 2; bin < bins; bin += 1) {
      const frequency = (bin * sampleRate) / size;
      if (frequency > Math.min(5000, sampleRate * 0.48)) break;
      const magnitude = Math.log1p(12 * Math.hypot(real[bin], imaginary[bin]));
      const difference = magnitude - previous[bin];
      if (difference > 0) flux += difference * difference;
      energy += magnitude * magnitude;
      previous[bin] = magnitude;
    }
    values.push(energy > 1e-8 ? flux / Math.sqrt(energy) : 0);
    frameCount += 1;
    if (frameCount % 64 === 0) await yieldToBrowser();
  }
  // Remove slow changes in loudness while retaining positive attack peaks.
  const radius = Math.max(2, Math.round((sampleRate / hop) * 0.35));
  return {
    values: values.map((value, index) => {
      const start = Math.max(0, index - radius);
      const end = Math.min(values.length, index + radius + 1);
      let mean = 0;
      for (let at = start; at < end; at += 1) mean += values[at];
      return Math.max(0, value - mean / (end - start));
    }),
    hop,
  };
}

function tempoFromEnvelope(envelope: number[], framesPerSecond: number): { bpm: number; confidence: number } {
  if (envelope.length < framesPerSecond * 2) return { bpm: 120, confidence: 0 };
  const mean = envelope.reduce((sum, value) => sum + value, 0) / envelope.length;
  const centred = envelope.map((value) => value - mean);
  const energy = centred.reduce((sum, value) => sum + value * value, 0);
  if (energy < 1e-12) return { bpm: 120, confidence: 0 };

  // Normalised, interpolated autocorrelation avoids favouring long lags merely
  // because fewer frame pairs contribute to them. Integer BPM candidates keep
  // exact tempi (such as 120) from drifting to a neighbouring fractional bin.
  const autocorrelation = (lag: number): number => {
    if (lag < 1 || lag >= centred.length - 2) return 0;
    let dot = 0;
    let leftEnergy = 0;
    let rightEnergy = 0;
    for (let i = 0; i + lag < centred.length; i += 1) {
      const position = i + lag;
      const low = Math.floor(position);
      const fraction = position - low;
      const right = centred[low] * (1 - fraction) + (centred[low + 1] ?? 0) * fraction;
      dot += centred[i] * right;
      leftEnergy += centred[i] * centred[i];
      rightEnergy += right * right;
    }
    const denominator = Math.sqrt(leftEnergy * rightEnergy);
    return denominator ? Math.max(0, dot / denominator) : 0;
  };

  const scores: Array<{ bpm: number; score: number }> = [];
  for (let bpm = 60; bpm <= 200; bpm += 1) {
    const lag = (60 * framesPerSecond) / bpm;
    const pulse = autocorrelation(lag);
    const score = (
      pulse
      + autocorrelation(lag * 2) * 0.55
      + autocorrelation(lag * 3) * 0.3
      + autocorrelation(lag / 2) * 0.18
    ) * (1 - 0.06 * Math.abs(Math.log2(bpm / 120)));
    scores.push({ bpm, score });
  }
  scores.sort((a, b) => b.score - a.score || a.bpm - b.bpm);
  let best = scores[0];
  // A bar-length peak often narrowly outranks the beat in short clips. Prefer
  // the musically useful faster octave when the two are nearly equivalent.
  if (best.bpm < 90) {
    const double = scores.find((entry) => entry.bpm === best.bpm * 2);
    if (double && double.score >= best.score * 0.9) best = double;
  }
  const second = scores.find((entry) => entry.bpm !== best.bpm) ?? best;
  const confidence = best.score > 0
    ? Math.max(0, Math.min(95, Math.round(best.score * 42 + ((best.score - second.score) / best.score) * 180)))
    : 0;
  return { bpm: best.bpm, confidence };
}

const yieldToBrowser = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

function insufficientAnalysis(
  input: { samples: Float32Array; sampleRate: number; channels: number },
  onProgress: (progress: AnalysisProgress) => void,
): AnalysisResult {
  onProgress({ stage: "complete", progress: 1, message: "Local analysis complete." });
  return {
    key: "C major",
    relativeKey: relativeKey(0, "major"),
    camelot: CAMELOT["C major"],
    openKey: OPEN_KEYS["8B"],
    bpm: 120,
    durationSeconds: input.samples.length / input.sampleRate,
    sampleRate: input.sampleRate,
    channels: input.channels,
    keyConfidence: 0,
    bpmConfidence: 0,
    notice: "insufficient",
    keyAlternatives: [],
    compatible: camelotNeighbors("8B"),
  };
}

export async function analyzePcm(
  input: { samples: Float32Array; sampleRate: number; channels: number },
  onProgress: (progress: AnalysisProgress) => void,
  shouldCancel: () => boolean = () => false,
): Promise<AnalysisResult> {
  if (!Number.isFinite(input.sampleRate) || input.sampleRate <= 0) throw new Error("insufficient");
  if (!input.samples.length) return insufficientAnalysis(input, onProgress);
  const targetRate = Math.min(22050, input.sampleRate);
  const outputLength = Math.max(1, Math.floor((input.samples.length * targetRate) / input.sampleRate));
  let samples = input.sampleRate === targetRate ? input.samples : new Float32Array(outputLength);
  if (samples !== input.samples) {
    for (let i = 0; i < outputLength; i += 1) {
      const position = (i * input.sampleRate) / targetRate;
      const low = Math.floor(position);
      const fraction = position - low;
      samples[i] = input.samples[low] * (1 - fraction) + (input.samples[Math.min(low + 1, input.samples.length - 1)] ?? 0) * fraction;
    }
  }
  const durationSeconds = input.samples.length / input.sampleRate;
  const size = 4096;
  const hop = Math.max(256, 2 ** Math.round(Math.log2(targetRate * 0.1)));
  const minimumAnalysisLength = Math.max(Math.ceil(targetRate * 0.75), size + 2 * hop, 1024 + 11 * 256);
  if (samples.length < minimumAnalysisLength) {
    const padded = new Float32Array(minimumAnalysisLength);
    padded.set(samples);
    samples = padded;
  }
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
  if (peak < 0.0001 || rms < 0.00005) return insufficientAnalysis(input, onProgress);

  // Chroma windows are deliberately long for pitch resolution, so tempo gets
  // its own short-window spectral-flux envelope instead of sharing them.
  const tempoEnvelope = await spectralFluxEnvelope(samples, targetRate);
  const envelope = tempoEnvelope.values;
  const tempoHop = tempoEnvelope.hop;

  const window = new Float64Array(size);
  for (let i = 0; i < size; i += 1) window[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (size - 1));
  const fft = makeFft(size);
  const chroma = new Float64Array(12);
  let frameCount = 0;
  const firstMidi = 36;
  const lastMidi = 96;
  const harmonicWeights = [1, 0.48, 0.3, 0.2, 0.14, 0.1];
  const harmonicOffsets = [12, 19, 24, 28, 31];
  const sampleMagnitude = (spectrum: Float64Array, frequency: number) => {
    const centre = Math.round((frequency * size) / targetRate);
    if (centre < 1 || centre >= spectrum.length - 1) return 0;
    return Math.max(spectrum[centre - 1], spectrum[centre], spectrum[centre + 1]);
  };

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
    for (let bin = 1; bin < spectrum.length; bin += 1) spectrum[bin] = Math.hypot(real[bin], imaginary[bin]);

    if (frameRms > Math.max(0.0001, rms * 0.12)) {
      const salience = new Float64Array(lastMidi - firstMidi + 1);
      for (let midi = firstMidi; midi <= lastMidi; midi += 1) {
        const fundamental = 440 * 2 ** ((midi - 69) / 12);
        let weighted = 0;
        let weightTotal = 0;
        for (let harmonic = 1; harmonic <= harmonicWeights.length; harmonic += 1) {
          const frequency = fundamental * harmonic;
          if (frequency >= targetRate * 0.46) break;
          const weight = harmonicWeights[harmonic - 1];
          weighted += sampleMagnitude(spectrum, frequency) * weight;
          weightTotal += weight;
        }
        if (weightTotal > 0) salience[midi - firstMidi] = weighted / weightTotal;
      }

      // Discount peaks already explained by a stronger lower note's harmonic
      // series instead of turning those peaks into independent fifths/thirds.
      const adjusted = new Float64Array(salience.length);
      for (let index = 0; index < salience.length; index += 1) {
        let harmonicEvidence = 0;
        for (let h = 0; h < harmonicOffsets.length; h += 1) {
          const lower = index - harmonicOffsets[h];
          if (lower >= 0) harmonicEvidence += salience[lower] * harmonicWeights[h + 1] * 0.65;
        }
        adjusted[index] = Math.max(0, salience[index] - harmonicEvidence);
      }
      let framePeak = 0;
      for (const value of adjusted) framePeak = Math.max(framePeak, value);
      if (framePeak > 0) {
        const frameWeight = Math.min(1, Math.max(0.12, frameRms / (rms + 1e-9)));
        for (let index = 0; index < adjusted.length; index += 1) {
          chroma[(firstMidi + index) % 12] += (adjusted[index] / framePeak) ** 1.5 * frameWeight;
        }
      }
    }
    frameCount += 1;
    if (frameCount % 24 === 0) {
      onProgress({ stage: "spectrum", progress: 0.08 + 0.64 * Math.min(1, offset / Math.max(1, samples.length - size)), message: "Reading harmony across the whole track" });
      await yieldToBrowser();
    }
  }
  if (frameCount < 3 || envelope.length < 12) return insufficientAnalysis(input, onProgress);
  const chromaTotal = chroma.reduce((a, b) => a + b, 0);
  if (!chromaTotal) return insufficientAnalysis(input, onProgress);
  const normalizedChroma = Array.from(chroma, (value) => value / chromaTotal);
  const candidates: KeyCandidate[] = [];
  for (let root = 0; root < 12; root += 1) {
    for (const mode of ["major", "minor"] as const) {
      const scale = mode === "major" ? MAJOR : MINOR;
      const profile = mode === "major" ? MAJOR_PROFILE : MINOR_PROFILE;
      // Compare all twelve pitch classes, not only scale tones: the non-scale
      // entries carry the evidence that separates relative major and minor.
      const rotated = Array.from({ length: 12 }, (_, index) => normalizedChroma[(root + index) % 12]);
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
  const tempo = tempoFromEnvelope(envelope, targetRate / tempoHop);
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
