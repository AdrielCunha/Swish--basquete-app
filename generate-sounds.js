const fs = require('fs');
const path = require('path');

const SAMPLE_RATE = 22050;
const outDir = path.join(__dirname, 'src', 'audio', 'assets');

function writeWav(filename, samples, sampleRate) {
  const numSamples = samples.length;
  const byteRate = sampleRate * 2;
  const blockAlign = 2;
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 30);
  buffer.writeUInt16LE(16, 32);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const val = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(val * 32767), 44 + i * 2);
  }

  fs.writeFileSync(path.join(outDir, filename), buffer);
  console.log(`  -> ${filename} (${numSamples} samples, ${(numSamples / sampleRate).toFixed(2)}s)`);
}

function generateSwish() {
  const dur = 0.3;
  const n = Math.floor(SAMPLE_RATE * dur);
  const samples = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.max(0, 0.25 * (1 - t / dur));
    const freq = 3000 - (3000 - 800) * (t / dur);
    const noise = (Math.random() * 2 - 1);
    const bpf = Math.sin(2 * Math.PI * freq * t);
    samples[i] = noise * bpf * env * 0.5;
  }
  writeWav('swish.wav', samples, SAMPLE_RATE);
}

function generateBounce() {
  const dur = 0.12;
  const n = Math.floor(SAMPLE_RATE * dur);
  const samples = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.max(0, 0.2 * (1 - t / dur));
    const freq = 400 * Math.pow(150 / 400, t / dur);
    samples[i] = Math.sin(2 * Math.PI * freq * t) * env;
  }
  writeWav('bounce.wav', samples, SAMPLE_RATE);
}

function generateWhoosh() {
  const dur = 0.2;
  const n = Math.floor(SAMPLE_RATE * dur);
  const samples = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.max(0, 0.15 * (1 - t / dur));
    const noise = (Math.random() * 2 - 1);
    const hp = t / dur;
    samples[i] = noise * env * hp;
  }
  writeWav('whoosh.wav', samples, SAMPLE_RATE);
}

function generateScore() {
  const dur = 0.3;
  const n = Math.floor(SAMPLE_RATE * dur);
  const samples = new Float32Array(n);
  const notes = [523, 659, 784];
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.max(0, 0.15 * (1 - t / dur));
    const noteIdx = Math.min(2, Math.floor(t / 0.08));
    const freq = notes[noteIdx];
    const tri = 2 * Math.abs(2 * ((freq * t) % 1) - 1) - 1;
    samples[i] = tri * env;
  }
  writeWav('score.wav', samples, SAMPLE_RATE);
}

function generateOnFire() {
  const dur = 0.5;
  const n = Math.floor(SAMPLE_RATE * dur);
  const samples = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    let val = 0;
    for (let j = 0; j < 3; j++) {
      const start = j * 0.08;
      const lt = t - start;
      if (lt >= 0 && lt < 0.2) {
        const env = Math.max(0, 0.12 * (1 - lt / 0.2));
        const freq0 = 300 + j * 200;
        const freq1 = 600 + j * 300;
        const freq = freq0 * Math.pow(freq1 / freq0, lt / 0.15);
        const tri = 2 * Math.abs(2 * ((freq * lt) % 1) - 1) - 1;
        val += tri * env;
      }
    }
    samples[i] = val;
  }
  writeWav('onfire.wav', samples, SAMPLE_RATE);
}

console.log('Generating sound effects...');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
generateSwish();
generateBounce();
generateWhoosh();
generateScore();
generateOnFire();
console.log('Done!');
