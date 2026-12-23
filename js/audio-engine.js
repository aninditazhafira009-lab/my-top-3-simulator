class AudioSuite {
  constructor() { this.ctx = null; this.muted = localStorage.getItem("mt3s_muted") === "1"; }
  ensure() {
    if (this.muted) return null;
    if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; this.ctx = new AC(); }
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    return this.ctx;
  }
  setMuted(v) { this.muted = Boolean(v); localStorage.setItem("mt3s_muted", this.muted ? "1" : "0"); }
  click() { const c = this.ensure(); if (!c) return; const o = c.createOscillator(), g = c.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(660, c.currentTime); o.frequency.exponentialRampToValueAtTime(980, c.currentTime + 0.05); g.gain.setValueAtTime(0.07, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.06); o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + 0.06); }
  chop() { const c = this.ensure(); if (!c) return; const o = c.createOscillator(), g = c.createGain(); o.type = "square"; o.frequency.setValueAtTime(280, c.currentTime); o.frequency.exponentialRampToValueAtTime(90, c.currentTime + 0.07); g.gain.setValueAtTime(0.08, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.08); o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + 0.08); }
  sizzle(dur = 0.25) { const c = this.ensure(); if (!c) return; const len = Math.floor(c.sampleRate * dur); const buf = c.createBuffer(1, len, c.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.6)); const src = c.createBufferSource(); src.buffer = buf; const f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 3400; const g = c.createGain(); g.gain.value = 0.12; src.connect(f).connect(g).connect(c.destination); src.start(); }
  ping(app = "shopee") { const c = this.ensure(); if (!c) return; (app === "grab" ? [523, 659, 784] : [659, 880, 1175]).forEach((hz, i) => { const o = c.createOscillator(), g = c.createGain(); const t = c.currentTime + i * 0.08; o.frequency.setValueAtTime(hz, t); g.gain.setValueAtTime(0.07, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.16); }); }
  roar() { const c = this.ensure(); if (!c) return; const o = c.createOscillator(), g = c.createGain(); o.type = "sawtooth"; o.frequency.setValueAtTime(175, c.currentTime); o.frequency.exponentialRampToValueAtTime(42, c.currentTime + 0.6); const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 650; g.gain.setValueAtTime(0.16, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.62); o.connect(lp).connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + 0.65); }
}
export const audio = new AudioSuite();
export const KEYS = { name: "mt3s_player_name", theme: "mt3s_theme", warteg: "mt3s_warteg_v4", sims: "mt3s_sims_v4", dragon: "mt3s_dragon_v4" };
export function getPlayerName() { return localStorage.getItem(KEYS.name) || "Anin"; }
export function setPlayerName(n) { localStorage.setItem(KEYS.name, (n || "").trim() || "Anin"); }
export function getTheme() { return localStorage.getItem(KEYS.theme) || ""; }
export function setTheme(t) { localStorage.setItem(KEYS.theme, t || ""); }
export function loadState(k, fb) { try { const r = localStorage.getItem(k); return r ? { ...fb, ...JSON.parse(r) } : { ...fb }; } catch { return { ...fb }; } }
export function saveState(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
export function toast(msg) {
  let el = document.getElementById("mt3sToast");
  if (!el) { el = document.createElement("div"); el.id = "mt3sToast"; el.className = "toast"; document.body.appendChild(el); }
  el.textContent = msg; el.classList.add("show");
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("show"), 2400);
}
