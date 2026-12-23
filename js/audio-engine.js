class AudioSuite {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem("mt3s_muted") === "1";
  }
  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    return this.ctx;
  }
  setMuted(v) {
    this.muted = Boolean(v);
    localStorage.setItem("mt3s_muted", this.muted ? "1" : "0");
  }
  click() {
    const ctx = this.ensure(); if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(680, ctx.currentTime); o.frequency.exponentialRampToValueAtTime(980, ctx.currentTime + 0.05);
    g.gain.setValueAtTime(0.07, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.06);
  }
  chop() {
    const ctx = this.ensure(); if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "square"; o.frequency.setValueAtTime(290, ctx.currentTime); o.frequency.exponentialRampToValueAtTime(95, ctx.currentTime + 0.07);
    g.gain.setValueAtTime(0.09, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.08);
  }
  sizzle(dur = 0.28) {
    const ctx = this.ensure(); if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.6));
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 3400;
    const g = ctx.createGain(); g.gain.value = 0.13;
    src.connect(f).connect(g).connect(ctx.destination); src.start();
  }
  step() {
    const ctx = this.ensure(); if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(140, ctx.currentTime); o.frequency.exponentialRampToValueAtTime(68, ctx.currentTime + 0.045);
    g.gain.setValueAtTime(0.035, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.05);
  }
  orderPing(app = "shopee") {
    const ctx = this.ensure(); if (!ctx) return;
    const seq = app === "grab" ? [523.25, 659.25, 783.99] : [659.25, 880, 1318.5];
    seq.forEach((hz, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      const t = ctx.currentTime + i * 0.08;
      o.frequency.setValueAtTime(hz, t); g.gain.setValueAtTime(0.075, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.16);
    });
  }
  roar() {
    const ctx = this.ensure(); if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(175, ctx.currentTime); o.frequency.exponentialRampToValueAtTime(42, ctx.currentTime + 0.65);
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 680;
    g.gain.setValueAtTime(0.18, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.68);
    o.connect(lp).connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.7);
  }
}
export const audio = new AudioSuite();

export const KEYS = {
  quality: "mt3s_quality",
  warteg: "mt3s_warteg_v3",
  sims: "mt3s_sims_v3",
  dragon: "mt3s_dragon_v3"
};
export function getQuality() { return localStorage.getItem(KEYS.quality) === "medium" ? "medium" : "high"; }
export function setQuality(q) { localStorage.setItem(KEYS.quality, q === "medium" ? "medium" : "high"); }
export function pixelRatio() { return getQuality() === "high" ? Math.min(devicePixelRatio || 1, 2) : 1; }
export function loadState(key, fallback) {
  try { const r = localStorage.getItem(key); return r ? { ...fallback, ...JSON.parse(r) } : { ...fallback }; } catch { return { ...fallback }; }
}
export function saveState(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }
export function toast(msg) {
  let el = document.getElementById("mt3sToast");
  if (!el) { el = document.createElement("div"); el.id = "mt3sToast"; el.className = "toast"; document.body.appendChild(el); }
  el.textContent = msg; el.classList.add("show");
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("show"), 2400);
}
