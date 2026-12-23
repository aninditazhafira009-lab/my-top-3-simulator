import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

const LOCAL_KEY = "mt3s_save_v1";

export const DEFAULT_SAVE = {
  player_name: "Anin",
  ui_theme: "pastel",
  active_room: "hub",
  warteg_day: 1,
  warteg_cash: 250000,
  warteg_rating: 5.0,
  sims_day: 1,
  sims_cash: 5000000,
  sims_relationship: 50,
  weird_realm: "air",
  weird_creature: "naga_api",
  weird_score: 0,
  payload: {
    sims: { energy: 80, hunger: 75, hygiene: 85, social: 70, room: "living", log: ["Pagi dimulai di rumah."] },
    warteg: { servedTotal: 0, history: [] }
  }
};

let client = null;
let userId = null;

export function getClient() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null;
  if (!client) client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return client;
}

export function readLocal() {
  try {
    const raw = JSON.parse(localStorage.getItem(LOCAL_KEY) || "{}");
    return { ...DEFAULT_SAVE, ...raw, payload: { ...DEFAULT_SAVE.payload, ...(raw.payload || {}) } };
  } catch {
    return structuredClone(DEFAULT_SAVE);
  }
}

export function writeLocal(data) {
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify(data)); } catch {}
}

export async function initSession() {
  const sb = getClient();
  if (!sb) return { mode: "local", data: readLocal() };
  try {
    let { data: { session } } = await sb.auth.getSession();
    if (!session) {
      const res = await sb.auth.signInAnonymously();
      session = res.data?.session || null;
    }
    if (!session?.user) return { mode: "local", data: readLocal() };
    userId = session.user.id;
    const { data: row } = await sb.from("player_saves").select("*").eq("user_id", userId).maybeSingle();
    if (!row) {
      const fresh = { user_id: userId, ...structuredClone(DEFAULT_SAVE) };
      await sb.from("player_saves").insert(fresh);
      writeLocal(fresh);
      return { mode: "supabase", data: fresh };
    }
    const merged = { ...DEFAULT_SAVE, ...row, payload: { ...DEFAULT_SAVE.payload, ...(row.payload || {}) } };
    writeLocal(merged);
    return { mode: "supabase", data: merged };
  } catch {
    return { mode: "local", data: readLocal() };
  }
}

export async function persistSave(partial) {
  const current = { ...readLocal(), ...partial, payload: { ...readLocal().payload, ...(partial.payload || {}) } };
  writeLocal(current);
  const sb = getClient();
  if (!sb || !userId) return { ok: true, mode: "local", data: current };
  const body = {
    player_name: current.player_name,
    ui_theme: current.ui_theme,
    active_room: current.active_room,
    warteg_day: current.warteg_day,
    warteg_cash: current.warteg_cash,
    warteg_rating: current.warteg_rating,
    sims_day: current.sims_day,
    sims_cash: current.sims_cash,
    sims_relationship: current.sims_relationship,
    weird_realm: current.weird_realm,
    weird_creature: current.weird_creature,
    weird_score: current.weird_score,
    payload: current.payload,
    updated_at: new Date().toISOString()
  };
  await sb.from("player_saves").update(body).eq("user_id", userId);
  return { ok: true, mode: "supabase", data: current };
}

export async function resetSave() {
  const fresh = structuredClone(DEFAULT_SAVE);
  writeLocal(fresh);
  const sb = getClient();
  if (sb && userId) {
    await sb.from("player_saves").update({ ...fresh, updated_at: new Date().toISOString() }).eq("user_id", userId);
  }
  return fresh;
}

export function applyTheme(theme) {
  document.body.classList.remove("theme-sunset", "theme-midnight");
  if (theme === "sunset") document.body.classList.add("theme-sunset");
  if (theme === "midnight") document.body.classList.add("theme-midnight");
}

export function showToast(msg) {
  let el = document.getElementById("toast");
  if (!el) { el = document.createElement("div"); el.id = "toast"; el.className = "toast"; document.body.appendChild(el); }
  el.textContent = msg; el.classList.add("show");
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("show"), 2300);
}
