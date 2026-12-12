export const DEMO = Object.freeze({
  format: "8gb-local-ai.synthetic-audio",
  version: "1.0.0",
  modelGenerated: false,
  relatedPresetId: "sa3-small-sfx",
  durationSeconds: 1.5,
  sampleRate: 24000,
  channels: 1,
  seed: 48271,
  sweepHz: [150, 690],
  noiseSmoothing: 0.21,
  peakGain: 0.78,
});

export function synthesizeTransition(config = DEMO) {
  const frames = Math.round(config.durationSeconds * config.sampleRate);
  const wav = new DataView(new ArrayBuffer(44 + frames * 2));
  const ascii = (offset, label) => {
    for (let i = 0; i < label.length; i++) wav.setUint8(offset + i, label.charCodeAt(i));
  };
  ascii(0, "RIFF");
  wav.setUint32(4, wav.byteLength - 8, true);
  ascii(8, "WAVE");
  ascii(12, "fmt ");
  wav.setUint32(16, 16, true);
  wav.setUint16(20, 1, true);
  wav.setUint16(22, config.channels, true);
  wav.setUint32(24, config.sampleRate, true);
  wav.setUint32(28, config.sampleRate * 2, true);
  wav.setUint16(32, 2, true);
  wav.setUint16(34, 16, true);
  ascii(36, "data");
  wav.setUint32(40, frames * 2, true);
  let seed = config.seed;
  let smoothedNoise = 0;
  let phase = 0;
  for (let frame = 0; frame < frames; frame++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const noise = (seed / 0x100000000) * 2 - 1;
    smoothedNoise += config.noiseSmoothing * (noise - smoothedNoise);
    const progress = frame / (frames - 1);
    const sweep = config.sweepHz[0] + (config.sweepHz[1] - config.sweepHz[0]) * progress;
    phase += 2 * Math.PI * sweep / config.sampleRate;
    const envelope = Math.sin(Math.PI * progress) ** 2 * (0.3 + progress * 0.7);
    const sample = envelope * config.peakGain * (0.78 * smoothedNoise + 0.22 * Math.sin(phase));
    wav.setInt16(44 + frame * 2, Math.round(sample * 32767), true);
  }
  return new Blob([wav.buffer], { type: "audio/wav" });
}
