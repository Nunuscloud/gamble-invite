// 효과음: 파일 없이 Web Audio로 합성. 브라우저 정책상 첫 탭 이후에만 소리가 난다
type Ctx = AudioContext & { master?: GainNode }
let AC: Ctx | null = null
export const sfxOn = () => localStorage.getItem('sfx') !== 'off'

function tone(f: number, t0: number, dur: number, type: OscillatorType = 'square', vol = 0.06, f2?: number) {
  const ac = AC!
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur)
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  // 폰 스피커에서도 들리게 키우고, 겹칠 때 찢어지지 않게 압축
  ac.master ??= (() => { const m = ac.createGain(), c = ac.createDynamicsCompressor(); m.gain.value = 5; m.connect(c).connect(ac.destination); return m })()
  o.connect(g).connect(ac.master); o.start(t); o.stop(t + dur + 0.02)
}
function ready() {
  if (!sfxOn()) return false
  AC ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
  if (AC.state === 'suspended') AC.resume()
  return true
}
export const sfx = {
  click: () => ready() && tone(1800, 0, 0.04, 'square', 0.15),
  tick: () => ready() && tone(2600, 0, 0.03, 'square', 0.18),
  coin: () => { if (ready()) { tone(988, 0, 0.08, 'square', 0.05); tone(1319, 0.07, 0.28, 'square', 0.05) } },
  lever: () => { if (ready()) { tone(220, 0, 0.16, 'sawtooth', 0.08, 70); tone(95, 0.14, 0.12, 'square', 0.07) } },
  jackpot: () => {
    if (!ready()) return
    ;[523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * 0.085, 0.2, 'square', 0.05))
    for (let i = 0; i < 16; i++) tone(1400 + Math.random() * 1600, 0.7 + i * 0.055, 0.1, 'triangle', 0.045)
  },
  // BGM 사이사이 깔리는 홀 소리: 쇠구슬이 핀을 타고 내려옴 / 동전 쏟아짐 / 릴 3개 멈춤
  balls: () => { if (ready()) for (let i = 0, t = 0; i < 22; i++, t += 0.03 + Math.random() * 0.05) tone(3000 + Math.random() * 2500, t, 0.03, 'triangle', 0.035) },
  payout: () => { if (ready()) for (let i = 0; i < 14; i++) { tone(988 + Math.random() * 400, i * 0.07, 0.08, 'square', 0.025); tone(1500 + Math.random() * 500, i * 0.07 + 0.035, 0.12, 'triangle', 0.02) } },
  reels: () => { if (ready()) [0, 0.28, 0.56].forEach((t, i) => { tone(140, t, 0.05, 'square', 0.04); tone(1047 * (i === 2 ? 1.5 : 1), t + 0.02, 0.18, 'square', 0.03) }) },
}
