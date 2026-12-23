export const KEYS = {
  name: "mt3s_name",
  theme: "mt3s_theme",
  warteg: "mt3s_warteg_v8",
  sims: "mt3s_sims_v8",
  dragon: "mt3s_dragon_v8"
};

export const getPlayerName = () => localStorage.getItem(KEYS.name) || "Anin";
export const setPlayerName = (v) => localStorage.setItem(KEYS.name, (v || "").trim() || "Anin");
export const getTheme = () => localStorage.getItem(KEYS.theme) || "";
export const setTheme = (v) => localStorage.setItem(KEYS.theme, v || "");

export function loadState(key, fallback) {
  try { return { ...fallback, ...JSON.parse(localStorage.getItem(key) || "{}") }; }
  catch { return { ...fallback }; }
}
export function saveState(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}

export function toast(msg) {
  let el = document.getElementById("toast");
  if (!el) { el = document.createElement("div"); el.id = "toast"; el.className = "toast"; document.body.appendChild(el); }
  el.textContent = msg; el.classList.add("show");
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("show"), 2300);
}

let ctx = null;
function beep(freq = 520, dur = 0.08, type = "triangle", gainVal = 0.06) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.value = gainVal; o.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + dur);
  } catch {}
}
export const audio = {
  click: () => beep(640, 0.05, "sine", 0.05),
  chop: () => beep(210, 0.07, "square", 0.05),
  sizzle: () => beep(980, 0.14, "sawtooth", 0.03),
  coin: () => { beep(880, 0.08, "triangle", 0.06); setTimeout(() => beep(1174, 0.12, "triangle", 0.06), 75); }
};
