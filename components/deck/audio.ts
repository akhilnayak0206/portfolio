// Everything you hear is synthesised here with Web Audio, there are no sound files.
// Four layers, matching CHANNELS: 0 melody, 1 bass, 2 drums, 3 chords.

const CHORDS = [
  [57, 60, 64, 67], // Am7
  [50, 57, 60, 66], // D7
  [55, 59, 62, 66], // Gmaj7
  [52, 55, 59, 64], // Em7
];
const MELODY = [
  [76, 0, 0, 74, 0, 0, 72, 0, 69, 0, 0, 0, 72, 0, 74, 0],
  [78, 0, 0, 76, 0, 0, 74, 0, 72, 0, 0, 0, 69, 0, 0, 0],
  [74, 0, 0, 71, 0, 0, 74, 0, 78, 0, 0, 0, 76, 0, 74, 0],
  [71, 0, 0, 0, 67, 0, 0, 69, 71, 0, 0, 0, 0, 0, 0, 0],
];
const BASS = [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0];
const KICK = [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0];

const hz = (note: number) => 440 * Math.pow(2, (note - 69) / 12);

export class DeckAudio {
  private ctx: AudioContext | null = null;
  private bus: GainNode;
  private band: GainNode; // the music only, so it can be cut without cutting the buttons
  private volumeNode: GainNode;
  private analyser: AnalyserNode;
  private channels: GainNode[] = [];
  private hiss: GainNode;
  private noise: AudioBuffer;
  private samples: Uint8Array<ArrayBuffer>;
  private timer: ReturnType<typeof setInterval> | null = null;
  private step = 0;
  private nextTime = 0;
  private bpm = 92;
  private transpose = 0;
  private jamming = false;
  private volume = 0.6;
  private mix = [true, true, true, true];

  // Must first run inside a click or key press, browsers block audio otherwise.
  private ensure() {
    if (this.ctx) {
      if (this.ctx.state !== 'running') this.ctx.resume();
      return this.ctx;
    }
    const ctx = new AudioContext();
    this.ctx = ctx;
    this.bus = ctx.createGain();
    this.bus.gain.value = 0.8;
    const warmth = ctx.createBiquadFilter();
    warmth.type = 'lowpass';
    warmth.frequency.value = 5200;
    const glue = ctx.createDynamicsCompressor();
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 512;
    this.samples = new Uint8Array(this.analyser.fftSize);
    this.volumeNode = ctx.createGain();
    this.volumeNode.gain.value = this.volume;
    this.bus.connect(warmth).connect(glue).connect(this.analyser);
    this.analyser.connect(this.volumeNode).connect(ctx.destination);

    this.band = ctx.createGain();
    this.band.connect(this.bus);
    this.channels = this.mix.map((on) => {
      const gain = ctx.createGain();
      gain.gain.value = on ? 1 : 0;
      gain.connect(this.band);
      return gain;
    });

    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    const tape = ctx.createBufferSource();
    tape.buffer = this.noise;
    tape.loop = true;
    this.hiss = ctx.createGain();
    this.hiss.gain.value = 0;
    tape.connect(this.hiss).connect(this.bus);
    tape.start();
    return ctx;
  }

  private tone(out: AudioNode, type: OscillatorType, note: number, t: number, length: number, level: number) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = hz(note);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(level, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, t + length);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + length + 0.02);
  }

  private burst(out: AudioNode, t: number, length: number, level: number, cutoff: number) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = cutoff;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(level, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + length);
    src.connect(filter).connect(gain).connect(out);
    src.start(t, Math.random() * 0.5, length);
  }

  private kick(out: AudioNode, t: number) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    gain.gain.setValueAtTime(0.75, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + 0.27);
  }

  private playStep(step: number, t: number) {
    const s = step % 16;
    const bar = Math.floor(step / 16) % 4;
    const shift = this.transpose;

    if (this.jamming) {
      // Backing only. The visitor plays the rest of the band.
      if (s % 8 === 0) this.kick(this.band, t);
      if (s % 2 === 0) this.burst(this.band, t, 0.04, 0.09, 7500);
      return;
    }

    const [melody, bass, drums, chords] = this.channels;
    const note = MELODY[bar][s];
    if (note) this.tone(melody, 'triangle', note + shift, t, 0.45, 0.2);
    if (BASS[s]) {
      this.tone(bass, 'sawtooth', CHORDS[bar][0] - 24 + shift, t, 0.28, 0.24);
      // An octave up as well, because laptop and phone speakers can't play the low note.
      this.tone(bass, 'sawtooth', CHORDS[bar][0] - 12 + shift, t, 0.26, 0.22);
    }
    if (KICK[s]) this.kick(drums, t);
    if (s === 4 || s === 12) this.burst(drums, t, 0.16, 0.3, 1600);
    if (s % 2 === 0) this.burst(drums, t, 0.04, s % 4 ? 0.1 : 0.06, 7500);
    if (s === 0 || s === 6)
      CHORDS[bar].forEach((n) => this.tone(chords, 'triangle', n + shift, t, 0.9, 0.09));
    // A bright run up and down the chord, so this layer is easy to hear come and go.
    if (s % 2 === 0) this.tone(chords, 'triangle', CHORDS[bar][[0, 1, 2, 3, 2, 1, 2, 3][s / 2]] + 24 + shift, t, 0.3, 0.2);
  }

  private tick = () => {
    const sixteenth = 60 / this.bpm / 4;
    // After a background-tab pause, skip ahead instead of rushing old notes.
    if (!this.jamming && this.nextTime < this.ctx.currentTime - 0.2)
      this.nextTime = this.ctx.currentTime + 0.05;
    while (this.nextTime < this.ctx.currentTime + 0.12) {
      if (this.nextTime >= this.ctx.currentTime - 0.05)
        this.playStep(this.step, this.nextTime);
      this.nextTime += sixteenth;
      this.step++;
    }
  };

  private run(delay: number) {
    this.stop();
    const ctx = this.ensure();
    this.step = 0;
    this.nextTime = ctx.currentTime + delay;
    this.band.gain.setTargetAtTime(1, this.nextTime - 0.03, 0.005);
    this.hiss.gain.setTargetAtTime(0.006, ctx.currentTime, 0.1);
    this.timer = setInterval(this.tick, 25);
    return this.nextTime;
  }

  play(bpm: number, transpose: number, delay = 0.1) {
    this.jamming = false;
    this.bpm = bpm;
    this.transpose = transpose;
    this.run(delay);
  }

  startJam(bpm: number, delay: number) {
    this.ensure();
    this.jamming = true;
    this.bpm = bpm;
    this.transpose = 0;
    return this.run(delay);
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (!this.ctx) return;
    // Notes already queued or still ringing fade out now, so they never overlap what comes next.
    this.band.gain.cancelScheduledValues(this.ctx.currentTime);
    this.band.gain.setTargetAtTime(0, this.ctx.currentTime, 0.02);
    this.hiss.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
  }

  now() {
    return this.ctx ? this.ctx.currentTime : 0;
  }

  // The sound a caught note makes in the jam.
  hit(lane: number, step: number) {
    const t = this.now();
    const bar = Math.floor(step / 16) % 4;
    const chord = CHORDS[bar];
    if (lane === 0) {
      const inKey = [0, 2, 3, 1][(step / 2) % 4];
      this.tone(this.bus, 'triangle', chord[inKey] + 12, t, 0.5, 0.34);
    } else if (lane === 1) this.tone(this.bus, 'sawtooth', chord[0] - 24, t, 0.4, 0.34);
    else if (lane === 2) this.burst(this.bus, t, 0.18, 0.5, 1500);
    else chord.forEach((n) => this.tone(this.bus, 'sine', n, t, 0.9, 0.14));
  }

  miss() {
    this.tone(this.bus, 'square', 38, this.now(), 0.08, 0.06);
  }

  // Mechanical button and cassette noises.
  clunk(heavy = false) {
    const ctx = this.ensure();
    const t = ctx.currentTime;
    this.burst(this.bus, t, 0.03, 0.35, 2500);
    this.tone(this.bus, 'square', heavy ? 33 : 45, t, heavy ? 0.1 : 0.05, 0.25);
  }

  // A light switch click with no note in it, so it doesn't clash with the music.
  click() {
    this.burst(this.bus, this.ensure().currentTime, 0.02, 0.2, 3500);
  }

  setVolume(volume: number) {
    this.volume = volume;
    if (this.ctx) this.volumeNode.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.02);
  }

  setMix(mix: boolean[]) {
    this.mix = mix;
    this.channels.forEach((c, i) =>
      c.gain.setTargetAtTime(mix[i] ? 1 : 0, this.ctx.currentTime, 0.03)
    );
  }

  // 0 to 1, read before the volume control so the needles still move when muted.
  level() {
    if (!this.ctx) return 0;
    this.analyser.getByteTimeDomainData(this.samples);
    let sum = 0;
    for (const v of this.samples) sum += ((v - 128) / 128) ** 2;
    return Math.min(1, Math.sqrt(sum / this.samples.length) * 3.2);
  }

  close() {
    this.stop();
    this.ctx?.close();
    this.ctx = null;
    this.channels = [];
  }
}
