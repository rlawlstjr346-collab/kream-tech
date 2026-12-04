// Web Audio keyboard sound synthesis — no samples, everything is generated live.
// topre  : 러버돔 + 스프링의 둥글고 낮은 "보글/thock" (짧은 저역 바디 + 부드러운 바닥 충돌)
// linear : 기계식 리니어의 밝은 바닥 타격 "clack" (고역 트랜지언트 + 하우징 공진)

export type SwitchProfile = 'topre' | 'linear';

let ctx: AudioContext | null = null;
let noiseBuf: AudioBuffer | null = null;

function audio(): AudioContext {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC({ latencyHint: 'interactive' });
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function noise(c: AudioContext): AudioBuffer {
  if (noiseBuf && noiseBuf.sampleRate === c.sampleRate) return noiseBuf;
  const len = Math.floor(c.sampleRate * 0.12);
  noiseBuf = c.createBuffer(1, len, c.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuf;
}

/** small per-key variation so repeated strokes don't sound robotic */
function jitter(seed: number, amt: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return 1 + (x - Math.floor(x) - 0.5) * amt;
}

export function playKey(profile: SwitchProfile, keySeed = 0, isSpace = false) {
  const c = audio();
  const t = c.currentTime + 0.001;
  const out = c.createGain();
  out.gain.value = 0.55;
  out.connect(c.destination);

  // 1) body: pitched thump
  const body = c.createOscillator();
  const bodyGain = c.createGain();
  body.type = 'sine';
  const base = (profile === 'topre' ? 150 : 260) * jitter(keySeed, 0.18) * (isSpace ? 0.72 : 1);
  body.frequency.setValueAtTime(base * 1.6, t);
  body.frequency.exponentialRampToValueAtTime(base, t + 0.018);
  bodyGain.gain.setValueAtTime(0.0001, t);
  bodyGain.gain.exponentialRampToValueAtTime(profile === 'topre' ? 0.9 : 0.55, t + 0.003);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, t + (profile === 'topre' ? 0.075 : 0.05));
  body.connect(bodyGain).connect(out);
  body.start(t);
  body.stop(t + 0.1);

  // 2) bottom-out click: filtered noise burst
  const n = c.createBufferSource();
  n.buffer = noise(c);
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = (profile === 'topre' ? 1100 : 3600) * jitter(keySeed + 7, 0.25);
  bp.Q.value = profile === 'topre' ? 0.9 : 1.4;
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = profile === 'topre' ? 2600 : 9000;
  const nGain = c.createGain();
  nGain.gain.setValueAtTime(0.0001, t);
  nGain.gain.exponentialRampToValueAtTime(profile === 'topre' ? 0.45 : 0.85, t + 0.0015);
  nGain.gain.exponentialRampToValueAtTime(0.0001, t + (profile === 'topre' ? 0.035 : 0.028));
  n.connect(bp).connect(lp).connect(nGain).connect(out);
  n.start(t);
  n.stop(t + 0.06);

  // 3) release / housing ring (linear only has the brighter spring ping)
  if (profile === 'linear') {
    const ring = c.createOscillator();
    const rg = c.createGain();
    ring.type = 'triangle';
    ring.frequency.value = 1850 * jitter(keySeed + 3, 0.1);
    rg.gain.setValueAtTime(0.0001, t + 0.004);
    rg.gain.exponentialRampToValueAtTime(0.06, t + 0.006);
    rg.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    ring.connect(rg).connect(out);
    ring.start(t);
    ring.stop(t + 0.05);
  }
}

/** four-stroke demo burst (Q · W · E · Space rhythm) for the 28px ♪ 타건음 pill */
export function playDemo(profile: SwitchProfile) {
  [0, 110, 190, 300].forEach((ms, i) => setTimeout(() => playKey(profile, i * 3 + 1, i === 3), ms));
}
