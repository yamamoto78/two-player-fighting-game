// Duel Arena — synthesized sound effects, no audio files.
//
// Every sound is a short WebAudio oscillator burst built at run time, so
// the game ships no samples and makes no network request. Audio starts
// only after the first user gesture, as browsers require.
export class SoundBank {
  constructor() {
    this.context = null;
    this.master = null;
    this.enabled = true;
  }

  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') void this.context.resume();
      return;
    }
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return;
    this.context = new AudioContext();
    this.master = this.context.createGain();
    this.master.gain.value = 0.25;
    this.master.connect(this.context.destination);
  }

  // One shaped tone: frequency slides from `fromHz` to `toHz` over
  // `seconds`, through a gain envelope that attacks fast and decays.
  tone(fromHz, toHz, seconds, type, volume) {
    if (!this.context || !this.enabled) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(fromHz, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, toHz), now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  }

  // A burst of filtered noise, for impacts and whooshes.
  noise(seconds, volume, filterHz) {
    if (!this.context || !this.enabled) return;
    const now = this.context.currentTime;
    const length = Math.max(1, Math.floor(this.context.sampleRate * seconds));
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterHz;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(now);
  }

  punchHit() {
    this.tone(180, 55, 0.12, 'square', 0.5);
    this.noise(0.1, 0.4, 900);
  }

  blockHit() {
    this.tone(420, 320, 0.08, 'triangle', 0.35);
    this.noise(0.06, 0.2, 2400);
  }

  fireballCast() {
    this.tone(520, 140, 0.28, 'sawtooth', 0.28);
    this.noise(0.22, 0.18, 1600);
  }

  fireballHit() {
    this.tone(240, 60, 0.18, 'sawtooth', 0.45);
    this.noise(0.16, 0.35, 1200);
  }

  jump() {
    this.tone(280, 520, 0.12, 'sine', 0.18);
  }

  roundEnd() {
    this.tone(392, 392, 0.16, 'triangle', 0.3);
    setTimeout(() => this.tone(523, 523, 0.22, 'triangle', 0.3), 150);
    setTimeout(() => this.tone(659, 659, 0.34, 'triangle', 0.3), 300);
  }
}
