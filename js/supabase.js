export const SUPABASE_URL = "";
export const SUPABASE_ANON_KEY = "";
let client = null, uid = null;
export async function initCloud() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !window.supabase) return { mode: "local" };
  try {
    client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const { data: s } = await client.auth.getSession();
    if (!s?.session) { const { data, error } = await client.auth.signInAnonymously(); if (error) throw error; uid = data.user.id; }
    else uid = s.session.user.id;
    return { mode: "supabase" };
  } catch { return { mode: "local" }; }
}
export function getPlayerName() { return localStorage.getItem("mt3s_player_name") || "Anin"; }
export function setPlayerName(n) { localStorage.setItem("mt3s_player_name", (n || "").trim() || "Anin"); }
export async function saveGame(room, payload) {
  const data = { room_key: room, player_name: getPlayerName(), day_number: payload.day_number ?? 1, money: payload.money ?? 0, rating: payload.rating ?? 5.0, state: payload.state ?? {}, updated_at: new Date().toISOString() };
  localStorage.setItem("mt3s_save_" + room, JSON.stringify(data));
  if (client && uid) await client.from("game_saves").upsert({ user_id: uid, ...data }, { onConflict: "user_id,room_key" });
  return data;
}
export async function loadGame(room) {
  if (client && uid) {
    const { data } = await client.from("game_saves").select("*").eq("user_id", uid).eq("room_key", room).maybeSingle();
    if (data) { localStorage.setItem("mt3s_save_" + room, JSON.stringify(data)); return data; }
  }
  const raw = localStorage.getItem("mt3s_save_" + room);
  return raw ? JSON.parse(raw) : null;
}
export async function resetGame(room) {
  localStorage.removeItem("mt3s_save_" + room);
  if (client && uid) await client.from("game_saves").delete().eq("user_id", uid).eq("room_key", room);
}
