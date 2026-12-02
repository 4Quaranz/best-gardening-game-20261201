// Synthesized garden sounds: no audio files, just WebAudio oscillators and
// filtered noise. The context is created on the first user gesture, and M
// silences everything.

export function createAudio() {
  let context = null;
  let muted = false;
  let noiseBuffer = null;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
      const length = context.sampleRate;
      noiseBuffer = context.createBuffer(1, length, context.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    } catch {
      context = null;
    }
    return context;
  }

  function tone(freq, seconds, type, volume, when = 0) {
    const ctx = ensure();
    if (!ctx || muted) return;
    const start = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.05);
  }

  function noise(seconds, volume, filterFreq) {
    const ctx = ensure();
    if (!ctx || muted || !noiseBuffer) return;
    const start = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, start);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start(start);
    source.stop(start + seconds + 0.05);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    plant() {
      tone(320, 0.12, 'sine', 0.12);
      tone(480, 0.1, 'sine', 0.08, 0.06);
    },
    water() {
      noise(0.45, 0.1, 1800);
    },
    harvest() {
      tone(660, 0.12, 'triangle', 0.12);
      tone(880, 0.14, 'triangle', 0.12, 0.08);
      tone(1320, 0.2, 'triangle', 0.1, 0.16);
    },
    coin() {
      tone(1046, 0.1, 'sine', 0.1);
      tone(1568, 0.16, 'sine', 0.08, 0.07);
    },
    weed() {
      tone(220, 0.08, 'square', 0.05);
    },
    pest() {
      tone(180, 0.25, 'sawtooth', 0.06);
      tone(140, 0.25, 'sawtooth', 0.05, 0.1);
    },
    denied() {
      tone(160, 0.15, 'square', 0.07);
    },
    season() {
      [523, 659, 784, 1046].forEach((freq, i) => tone(freq, 0.18, 'triangle', 0.1, i * 0.09));
    },
    dayEnd() {
      tone(392, 0.15, 'triangle', 0.09);
      tone(523, 0.2, 'triangle', 0.09, 0.12);
    },
  };
}
