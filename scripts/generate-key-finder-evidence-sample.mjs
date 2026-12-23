import { mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

// Reproducible evidence fixture for growth record strat-2026-12-23-a7f7ecbe.
// An original eight-bar D-minor phrase at 96 BPM; no samples or recordings.
const sampleRate = 44100;
const bpm = 96;
const beatSeconds = 60 / bpm;
const bars = 8;
const durationSeconds = bars * 4 * beatSeconds;
const frameCount = Math.round(sampleRate * durationSeconds);
const pcm = new Float32Array(frameCount);
let seed = 0x4b465f44;
const random = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 0x100000000 * 2 - 1;
};
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const addTone = (start, length, midi, gain, kind = "pluck") => {
  const first = Math.round(start * sampleRate);
  const count = Math.min(Math.round(length * sampleRate), frameCount - first);
  const frequency = hz(midi);
  for (let i = 0; i < count; i += 1) {
    const t = i / sampleRate;
    const attack = Math.min(1, t / 0.008);
    const release = Math.min(1, (count - i) / (sampleRate * 0.06));
    const envelope = kind === "bass"
      ? attack * release * Math.exp(-2.2 * t / length)
      : attack * release * Math.exp(-3.8 * t / length);
    const phase = 2 * Math.PI * frequency * t;
    const wave = Math.sin(phase) + 0.32 * Math.sin(2 * phase) + 0.14 * Math.sin(3 * phase);
    pcm[first + i] += gain * envelope * wave;
  }
};
const addDrum = (start, kind) => {
  const length = kind === "hat" ? 0.075 : kind === "snare" ? 0.16 : 0.22;
  const first = Math.round(start * sampleRate);
  const count = Math.min(Math.round(length * sampleRate), frameCount - first);
  let previousNoise = 0;
  for (let i = 0; i < count; i += 1) {
    const t = i / sampleRate;
    const noise = random();
    let value;
    if (kind === "kick") {
      const phase = 2 * Math.PI * (48 * t + 42 * 0.018 * (1 - Math.exp(-t / 0.018)));
      value = Math.sin(phase) * Math.exp(-18 * t) * 0.62;
    } else if (kind === "snare") {
      value = (noise * 0.65 + Math.sin(2 * Math.PI * 185 * t) * 0.35) * Math.exp(-22 * t) * 0.23;
    } else {
      const highPassed = noise - previousNoise;
      previousNoise = noise;
      value = highPassed * Math.exp(-48 * t) * 0.075;
    }
    pcm[first + i] += value;
  }
};

// D minor harmony: | Dm | Bb | Gm | A | Dm | Gm | Bb A | Dm |.
const chords = [
  { root: 38, notes: [50, 53, 57] },
  { root: 34, notes: [46, 50, 53] },
  { root: 31, notes: [43, 46, 50] },
  { root: 33, notes: [45, 49, 52] },
  { root: 38, notes: [50, 53, 57] },
  { root: 31, notes: [43, 46, 50] },
  { root: 34, notes: [46, 50, 53] },
  { root: 38, notes: [50, 53, 57] },
];
const melody = [
  [62, 65, 69, 65], [62, 65, 70, 69], [62, 67, 70, 67], [61, 64, 69, 64],
  [62, 65, 69, 74], [70, 67, 62, 67], [65, 62, 61, 64], [62, 62, 62, 62],
];
for (let bar = 0; bar < bars; bar += 1) {
  const barStart = bar * 4 * beatSeconds;
  const chord = chords[bar];
  for (let beat = 0; beat < 4; beat += 1) {
    const start = barStart + beat * beatSeconds;
    addDrum(start, "kick");
    if (beat === 1 || beat === 3) addDrum(start, "snare");
    addDrum(start, "hat");
    addDrum(start + beatSeconds / 2, "hat");
    addTone(start, beatSeconds * 0.8, beat % 2 === 0 ? chord.root : chord.root + 7, 0.22, "bass");
    addTone(start + 0.025, beatSeconds * 0.72, melody[bar][beat], 0.115);
    for (const note of chord.notes) addTone(start + 0.012, beatSeconds * 0.9, note, 0.075);
  }
  if (bar === 6) {
    // The second half of bar seven moves from B-flat to the A dominant.
    for (const note of [45, 49, 52]) addTone(barStart + 2 * beatSeconds, 2 * beatSeconds, note, 0.065);
  }
}
// Final tonic reinforcement; the buffer remains exactly 20.000 seconds long.
addTone(7 * 4 * beatSeconds, 4 * beatSeconds - 0.02, 38, 0.18, "bass");

let peak = 0;
for (const sample of pcm) peak = Math.max(peak, Math.abs(sample));
const scale = 0.82 / Math.max(peak, 0.82);
const dataSize = frameCount * 2;
const wav = Buffer.alloc(44 + dataSize);
wav.write("RIFF", 0);
wav.writeUInt32LE(36 + dataSize, 4);
wav.write("WAVE", 8);
wav.write("fmt ", 12);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(sampleRate, 24);
wav.writeUInt32LE(sampleRate * 2, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(dataSize, 40);
for (let i = 0; i < frameCount; i += 1) {
  const fade = Math.min(1, (frameCount - i) / (sampleRate * 0.05));
  wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, pcm[i] * scale * fade)) * 32767), 44 + i * 2);
}
mkdirSync("public/audio", { recursive: true });
const filename = "public/audio/key-finder-d-minor-96.wav";
writeFileSync(filename, wav);
console.log(JSON.stringify({ filename, sha256: createHash("sha256").update(wav).digest("hex"), bytes: wav.length, sampleRate, channels: 1, bitsPerSample: 16, bpm, beatSeconds, durationSeconds, key: "D minor", chords: "Dm | Bb | Gm | A | Dm | Gm | Bb A | Dm" }, null, 2));
