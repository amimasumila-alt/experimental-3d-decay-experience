// Procedural psychoacoustic audio engine — drones, infrasound, whispers, choir.
// All generated with the Web Audio API. No external assets.

class AudioEngine {
  ctx: AudioContext | null = null;
  master: GainNode | null = null;
  analyser: AnalyserNode | null = null;
  private freqData: Uint8Array | null = null;
  private droneNodes: OscillatorNode[] = [];
  private started = false;
  micLevel = 0;
  private micData: Uint8Array | null = null;
  private micAnalyser: AnalyserNode | null = null;

  init() {
    if (this.ctx) return;
    const Ctx =
      window.AudioContext || (window as any).webkitAudioContext;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.0001;
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
    this.master.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
  }

  async resume() {
    this.init();
    if (this.ctx && this.ctx.state === "suspended") {
      await this.ctx.resume();
    }
  }

  // Rising baroque swell ripped into a drone.
  start() {
    if (this.started || !this.ctx || !this.master) return;
    this.started = true;
    const now = this.ctx.currentTime;

    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(0.0001, now);
    this.master.gain.exponentialRampToValueAtTime(0.4, now + 2.2);
    this.master.gain.exponentialRampToValueAtTime(0.22, now + 5.5);

    // Tarnished drone chord (minor, detuned, decaying)
    const roots = [55, 58.27, 82.41, 110, 146.83];
    roots.forEach((f, i) => {
      const osc = this.ctx!.createOscillator();
      osc.type = i % 2 === 0 ? "sawtooth" : "triangle";
      osc.frequency.value = f;
      osc.detune.value = (Math.random() - 0.5) * 18;
      const g = this.ctx!.createGain();
      g.gain.value = 0.12 / roots.length;
      const filt = this.ctx!.createBiquadFilter();
      filt.type = "lowpass";
      filt.frequency.value = 600;
      filt.Q.value = 4;
      // slow LFO bending the drone downward (the swell ripped backward)
      const lfo = this.ctx!.createOscillator();
      lfo.frequency.value = 0.05 + Math.random() * 0.08;
      const lfoGain = this.ctx!.createGain();
      lfoGain.gain.value = 8;
      lfo.connect(lfoGain).connect(osc.detune);
      osc.connect(filt).connect(g).connect(this.master!);
      osc.start();
      lfo.start();
      this.droneNodes.push(osc);
    });

    // 19.5Hz infrasound pulse (primal dread)
    const infra = this.ctx.createOscillator();
    infra.frequency.value = 19.5;
    infra.type = "sine";
    const infraGain = this.ctx.createGain();
    infraGain.gain.value = 0.5;
    infra.connect(infraGain).connect(this.master);
    infra.start();
    this.droneNodes.push(infra);

    // warped child-choir layer (vowel-formant chords, very slow vibrato)
    const choirFreqs = [261.6, 329.6, 392.0];
    choirFreqs.forEach((f) => {
      const o = this.ctx!.createOscillator();
      o.type = "sine";
      o.frequency.value = f * 0.5;
      const g = this.ctx!.createGain();
      g.gain.value = 0.018;
      const vib = this.ctx!.createOscillator();
      vib.frequency.value = 4.5;
      const vibGain = this.ctx!.createGain();
      vibGain.gain.value = 6;
      vib.connect(vibGain).connect(o.frequency);
      const bp = this.ctx!.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1200;
      bp.Q.value = 6;
      o.connect(bp).connect(g).connect(this.master!);
      o.start();
      vib.start();
      this.droneNodes.push(o);
    });

    // granular static bed
    this.startStatic();
  }

  private startStatic() {
    if (!this.ctx || !this.master) return;
    const bufferSize = 2 * this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(
      1,
      bufferSize,
      this.ctx.sampleRate
    );
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++)
      data[i] = (Math.random() * 2 - 1) * 0.6;
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const ng = this.ctx.createGain();
    ng.gain.value = 0.02;
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 3000;
    noise.connect(hp).connect(ng).connect(this.master);
    noise.start();
  }

  // groan of collapsing steel — triggered on aggression / fracture
  groan(intensity = 1) {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(180 + Math.random() * 80, now);
    o.frequency.exponentialRampToValueAtTime(28, now + 1.4);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.25 * intensity, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
    const filt = this.ctx.createBiquadFilter();
    filt.type = "lowpass";
    filt.frequency.value = 900;
    filt.Q.value = 10;
    o.connect(filt).connect(g).connect(this.master);
    o.start(now);
    o.stop(now + 1.7);
  }

  // sharp electric jolt
  jolt() {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    o.type = "square";
    o.frequency.value = 2200 + Math.random() * 1800;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.12, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    o.connect(g).connect(this.master);
    o.start(now);
    o.stop(now + 0.09);
  }

  // vacuum all sound (recognition moment)
  vacuum() {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
  }

  restore() {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    this.master.gain.exponentialRampToValueAtTime(0.18, now + 3);
  }

  async enableMic(): Promise<boolean> {
    if (!this.ctx) return false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });
      const src = this.ctx.createMediaStreamSource(stream);
      this.micAnalyser = this.ctx.createAnalyser();
      this.micAnalyser.fftSize = 128;
      this.micData = new Uint8Array(this.micAnalyser.frequencyBinCount);
      src.connect(this.micAnalyser);
      return true;
    } catch {
      return false;
    }
  }

  // returns 0..1 spectral energy of the drone for visual reactivity
  level(): number {
    if (!this.analyser || !this.freqData) return 0;
    this.analyser.getByteFrequencyData(this.freqData as Uint8Array<ArrayBuffer>);
    let sum = 0;
    for (let i = 0; i < this.freqData.length; i++) sum += this.freqData[i];
    return sum / (this.freqData.length * 255);
  }

  bass(): number {
    if (!this.analyser || !this.freqData) return 0;
    this.analyser.getByteFrequencyData(this.freqData as Uint8Array<ArrayBuffer>);
    let sum = 0;
    const n = 8;
    for (let i = 0; i < n; i++) sum += this.freqData[i];
    return sum / (n * 255);
  }

  micEnergy(): number {
    if (!this.micAnalyser || !this.micData) return 0;
    this.micAnalyser.getByteFrequencyData(this.micData as Uint8Array<ArrayBuffer>);
    let sum = 0;
    for (let i = 0; i < this.micData.length; i++) sum += this.micData[i];
    this.micLevel = sum / (this.micData.length * 255);
    return this.micLevel;
  }
}

export const audio = new AudioEngine();
