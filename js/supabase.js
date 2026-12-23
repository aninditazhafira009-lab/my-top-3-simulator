export const SUPABASE_URL = "";
export const SUPABASE_ANON_KEY = "";
let supabaseClient = null, currentUserId = null;
export async function initCloud() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !window.supabase) return { mode: "local" };
  try {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const { data: s } = await supabaseClient.auth.getSession();
    if (!s?.session) { const { data, error } = await supabaseClient.auth.signInAnonymously(); if (error) throw error; currentUserId = data.user.id; }
    else currentUserId = s.session.user.id;
    return { mode: "supabase" };
  } catch { return { mode: "local" }; }
}
export function getPlayerName() { return localStorage.getItem("mt3s_player_name") || "Anin"; }
export function setPlayerName(n) { localStorage.setItem("mt3s_player_name", (n || "").trim() || "Anin"); }
export async function saveGame(roomKey, payload) {
  const data = { room_key: roomKey, player_name: getPlayerName(), day_number: payload.day_number ?? 1, money: payload.money ?? 0, rating: payload.rating ?? 5.0, state: payload.state ?? {}, updated_at: new Date().toISOString() };
  localStorage.setItem("mt3s_save_" + roomKey, JSON.stringify(data));
  if (supabaseClient && currentUserId) await supabaseClient.from("game_saves").upsert({ user_id: currentUserId, ...data }, { onConflict: "user_id,room_key" });
  return data;
}
export async function loadGame(roomKey) {
  if (supabaseClient && currentUserId) {
    const { data } = await supabaseClient.from("game_saves").select("*").eq("user_id", currentUserId).eq("room_key", roomKey).maybeSingle();
    if (data) { localStorage.setItem("mt3s_save_" + roomKey, JSON.stringify(data)); return data; }
  }
  const raw = localStorage.getItem("mt3s_save_" + roomKey);
  return raw ? JSON.parse(raw) : null;
}
export async function resetGame(roomKey) {
  localStorage.removeItem("mt3s_save_" + roomKey);
  if (supabaseClient && currentUserId) await supabaseClient.from("game_saves").delete().eq("user_id", currentUserId).eq("room_key", roomKey);
}
