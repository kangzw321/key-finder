import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const filename = "public/audio/key-finder-d-minor-96.wav";
const wav = readFileSync(filename);
const expectedSha256 = "0dd04ec7ab8ee2b014f679299ffb4e0f86a03ef08deaaca875e9246473c57268";
const actualSha256 = createHash("sha256").update(wav).digest("hex");
const sampleRate = wav.readUInt32LE(24);
const channels = wav.readUInt16LE(22);
const bitsPerSample = wav.readUInt16LE(34);
const dataBytes = wav.readUInt32LE(40);
const frames = dataBytes / (channels * bitsPerSample / 8);
const durationSeconds = frames / sampleRate;
const checks = {
  riff: wav.toString("ascii", 0, 4) === "RIFF" && wav.toString("ascii", 8, 12) === "WAVE",
  sha256: actualSha256 === expectedSha256,
  format: sampleRate === 44100 && channels === 1 && bitsPerSample === 16,
  duration: durationSeconds === 20,
  bytes: wav.length === 1764044,
  knownScore: "D minor: Dm | Bb | Gm | A | Dm | Gm | Bb A | Dm; final tonic D",
  knownBeatTiming: "32 quarter-note attacks at n * 0.625 seconds; 60 / 0.625 = 96 BPM",
  observedBaseline: "D-flat minor 65%; relative E major; 12A / 5m; 96 BPM 95%; 20.00 seconds",
  independentComparison: "Known D minor does not match primary D-flat minor; observed 96 BPM and 20.00 seconds match the score",
};
if (Object.entries(checks).some(([key, value]) => ["riff", "sha256", "format", "duration", "bytes"].includes(key) && value !== true)) {
  console.error(JSON.stringify({ filename, actualSha256, sampleRate, channels, bitsPerSample, durationSeconds, bytes: wav.length, checks }, null, 2));
  process.exit(1);
}
console.log(JSON.stringify({ filename, sha256: actualSha256, sampleRate, channels, bitsPerSample, durationSeconds, bytes: wav.length, checks }, null, 2));
