// Sound effects (Web Audio): small synthesized sounds, plus a few recordings in public/sfx.

let ctx: AudioContext | null = null;
let muted = false;

function ac(): AudioContext | null {
  if (muted || typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function noise(duration: number, { freq = 2000, q = 0.8, type = "bandpass" as BiquadFilterType, gain = 0.15, attack = 0.005 } = {}) {
  const a = ac();
  if (!a) return;
  const len = Math.floor(a.sampleRate * duration);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 1.5;
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = a.createGain();
  const t = a.currentTime;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  src.connect(f).connect(g).connect(a.destination);
  src.start();
}

function tone(freq: number, duration: number, { type = "sine" as OscillatorType, gain = 0.06, delay = 0, slideTo }: { type?: OscillatorType; gain?: number; delay?: number; slideTo?: number } = {}) {
  const a = ac();
  if (!a) return;
  const o = a.createOscillator();
  const g = a.createGain();
  const t = a.currentTime + delay;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + duration);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + duration + 0.05);
}

// Recorded sounds, loaded once and kept decoded.
const buffers = new Map<string, Promise<AudioBuffer>>();

function loadBuffer(a: AudioContext, url: string): Promise<AudioBuffer> {
  let p = buffers.get(url);
  if (!p) {
    p = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.arrayBuffer();
      })
      .then((data) => a.decodeAudioData(data));
    p.catch(() => buffers.delete(url));
    buffers.set(url, p);
  }
  return p;
}

/** A recorded sound that can be stopped (with a short fade) before it ends. */
export interface SoundHandle {
  stop(fadeMs?: number): void;
}

interface LongSoundOptions {
  gain?: number;
  loop?: boolean;
  /** Start somewhere random in the file, so a long recording never sounds the same twice. */
  randomStart?: boolean;
  /** Squeeze the sound into a phone line: no deep bass, no bright highs. */
  phoneLine?: boolean;
  /** Playback speed; below 1 also lowers the voice. */
  rate?: number;
}

function longSound(url: string, { gain = 0.4, loop = false, randomStart = false, phoneLine = false, rate = 1 }: LongSoundOptions = {}): SoundHandle {
  const a = ac();
  let stopped = false;
  let src: AudioBufferSourceNode | null = null;
  let out: GainNode | null = null;
  if (a) {
    loadBuffer(a, url)
      .then((buffer) => {
        if (stopped) return;
        src = a.createBufferSource();
        src.buffer = buffer;
        src.loop = loop;
        src.playbackRate.value = rate;
        out = a.createGain();
        const t = a.currentTime;
        out.gain.setValueAtTime(0, t);
        out.gain.linearRampToValueAtTime(gain, t + 0.08);
        let node: AudioNode = src;
        if (phoneLine) {
          const low = a.createBiquadFilter();
          low.type = "highpass";
          low.frequency.value = 450;
          const high = a.createBiquadFilter();
          high.type = "lowpass";
          high.frequency.value = 2800;
          const nasal = a.createBiquadFilter();
          nasal.type = "peaking";
          nasal.frequency.value = 1500;
          nasal.Q.value = 1.2;
          nasal.gain.value = 6;
          node = node.connect(low).connect(high).connect(nasal);
        }
        node.connect(out).connect(a.destination);
        src.start(0, randomStart ? Math.random() * Math.max(0, buffer.duration - 3) : 0);
      })
      .catch(() => undefined);
  }
  return {
    stop(fadeMs = 250) {
      stopped = true;
      if (!a || !src || !out) return;
      const t = a.currentTime;
      out.gain.cancelScheduledValues(t);
      out.gain.setValueAtTime(out.gain.value, t);
      out.gain.linearRampToValueAtTime(0, t + fadeMs / 1000);
      src.stop(t + fadeMs / 1000 + 0.05);
    },
  };
}

async function playFile(url: string, gain: number) {
  const a = ac();
  if (!a) return;
  const buffer = await loadBuffer(a, url);
  const src = a.createBufferSource();
  src.buffer = buffer;
  // a little variety, so Minu does not sound like a machine
  src.playbackRate.value = 0.94 + Math.random() * 0.12;
  const g = a.createGain();
  g.gain.value = gain;
  src.connect(g).connect(a.destination);
  src.start();
}

// ---- Background music ---------------------------------------------------
// The first minute of the soundtrack, on a loop. Very quiet on purpose. Each
// minute fades into the next, so the loop point is never heard.

const MUSIC_URL = "/sfx/music-theme.mp3";
/** Kept as low as possible: the music should sit far behind everything else. */
export const MUSIC_VOLUME = 0.045;
const MUSIC_CROSSFADE = 3;
const MUSIC_FADE_IN = 4;

let musicWanted = false;
let musicTimer: number | undefined;
let musicLive: { src: AudioBufferSourceNode; gain: GainNode }[] = [];

function playMusicCopy(a: AudioContext, buffer: AudioBuffer, at: number, fadeIn: number) {
  const src = a.createBufferSource();
  src.buffer = buffer;
  const gain = a.createGain();
  const end = at + buffer.duration;
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(MUSIC_VOLUME, at + fadeIn);
  gain.gain.setValueAtTime(MUSIC_VOLUME, end - MUSIC_CROSSFADE);
  gain.gain.linearRampToValueAtTime(0, end);
  src.connect(gain).connect(a.destination);
  src.start(at);
  src.stop(end + 0.05);
  const node = { src, gain };
  musicLive.push(node);
  src.onended = () => (musicLive = musicLive.filter((n) => n !== node));
  // Queue the next minute a few seconds before this one starts fading out.
  const next = end - MUSIC_CROSSFADE;
  musicTimer = window.setTimeout(() => {
    if (musicWanted) playMusicCopy(a, buffer, next, MUSIC_CROSSFADE);
  }, Math.max(0, (next - a.currentTime - 5) * 1000));
}

function startMusic() {
  const a = ac();
  if (!a) return;
  // Browsers only allow sound after the player clicks: wait until audio runs.
  if (a.state !== "running") {
    const onChange = () => {
      if (a.state !== "running") return;
      a.removeEventListener("statechange", onChange);
      if (musicWanted && musicLive.length === 0) startMusic();
    };
    a.addEventListener("statechange", onChange);
    return;
  }
  loadBuffer(a, MUSIC_URL)
    .then((buffer) => {
      if (musicWanted && musicLive.length === 0) playMusicCopy(a, buffer, a.currentTime + 0.1, MUSIC_FADE_IN);
    })
    .catch(() => undefined);
}

function stopMusic() {
  window.clearTimeout(musicTimer);
  if (!ctx) return;
  const t = ctx.currentTime;
  for (const { src, gain } of musicLive) {
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(gain.gain.value, t);
    gain.gain.linearRampToValueAtTime(0, t + 1);
    src.stop(t + 1.05);
  }
  musicLive = [];
}

export const music = {
  /** Play or stop the soundtrack. Safe to call often; it only acts on a change. */
  setEnabled(on: boolean) {
    if (on === musicWanted) return;
    musicWanted = on;
    if (on) startMusic();
    else stopMusic();
  },
  /** Call on the player's first click: lets the browser start audio. */
  unlock() {
    if (musicWanted) ac();
  },
};

export const sfx = {
  setMuted(m: boolean) {
    muted = m;
  },
  click() {
    noise(0.03, { freq: 3500, type: "highpass", gain: 0.12 });
  },
  key() {
    noise(0.025, { freq: 2600, q: 2, gain: 0.05 });
  },
  paper() {
    noise(0.28, { freq: 1800, q: 0.6, gain: 0.12, attack: 0.04 });
    setTimeout(() => noise(0.18, { freq: 3200, q: 0.9, gain: 0.06, attack: 0.02 }), 90);
  },
  thunk() {
    tone(90, 0.18, { type: "sine", gain: 0.12, slideTo: 50 });
    noise(0.08, { freq: 400, type: "lowpass", gain: 0.1 });
  },
  powerOn() {
    tone(55, 0.9, { type: "sine", gain: 0.08, slideTo: 60 });
    noise(0.5, { freq: 300, type: "lowpass", gain: 0.08, attack: 0.02 });
    tone(14800, 1.6, { type: "sine", gain: 0.006, delay: 0.2 });
  },
  powerOff() {
    tone(300, 0.35, { type: "sine", gain: 0.05, slideTo: 40 });
  },
  discover() {
    tone(523.25, 0.5, { type: "triangle", gain: 0.05 });
    tone(783.99, 0.7, { type: "triangle", gain: 0.045, delay: 0.12 });
  },
  error() {
    tone(150, 0.16, { type: "square", gain: 0.03 });
  },
  ring() {
    for (let i = 0; i < 2; i++) {
      tone(440, 0.35, { type: "sine", gain: 0.035, delay: i * 0.45 });
      tone(480, 0.35, { type: "sine", gain: 0.035, delay: i * 0.45 });
    }
  },
  stamp() {
    noise(0.12, { freq: 250, type: "lowpass", gain: 0.25 });
    tone(70, 0.15, { gain: 0.12 });
  },
  /** The phone ringing (recording). Stop it when Ammi Slimane picks up. */
  phoneRing(): SoundHandle {
    return longSound("/sfx/phone-ring.mp3", { gain: 0.45 });
  },
  /** Ammi Slimane's voice down the phone line: gibberish, looped while his words appear. */
  babble(rate = 1): SoundHandle {
    return longSound("/sfx/slimane-babble.mp3", { gain: 0.55, loop: true, randomStart: true, phoneLine: true, rate });
  },
  /** A cat's meow: its recording (La Sonothèque), or a synthesized meow in its own voice if the file is missing. */
  meow(file = "/sfx/minu-meow.wav", voice?: { pitch: number; length: number }) {
    void playFile(file, 0.35).catch(() => sfx.synthMeow(voice));
  },
  /** A small synthesized "meow": the pitch rises then falls, and the vowel moves from "ee" to "ow". */
  synthMeow(voice: { pitch: number; length: number } = { pitch: 560, length: 0.66 }) {
    const a = ac();
    if (!a) return;
    const t = a.currentTime;
    const len = voice.length * (0.94 + Math.random() * 0.18);
    const base = voice.pitch * (0.93 + Math.random() * 0.16);
    const o = a.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(base * 0.85, t);
    o.frequency.linearRampToValueAtTime(base * 1.35, t + len * 0.35);
    o.frequency.exponentialRampToValueAtTime(base * 0.7, t + len);
    const vib = a.createOscillator();
    const vibGain = a.createGain();
    vib.frequency.value = 7;
    vibGain.gain.value = 9;
    vib.connect(vibGain).connect(o.frequency);
    const mouth = a.createBiquadFilter();
    mouth.type = "bandpass";
    mouth.Q.value = 4;
    mouth.frequency.setValueAtTime(2300, t);
    mouth.frequency.linearRampToValueAtTime(1500, t + len * 0.4);
    mouth.frequency.exponentialRampToValueAtTime(700, t + len);
    const soft = a.createBiquadFilter();
    soft.type = "lowpass";
    soft.frequency.value = 3800;
    const g = a.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.06);
    g.gain.setValueAtTime(0.22, t + len * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(mouth).connect(soft).connect(g).connect(a.destination);
    o.start(t);
    vib.start(t);
    o.stop(t + len + 0.05);
    vib.stop(t + len + 0.05);
  },
};
