// js/supabase.js
const SUPABASE_URL = 'https://qvczkcrpfidzzdbnledz.supabase.co';
const SUPABASE_KEY = 'sb_publishable_r4AGFFoDS5mJnFXBgihiWw_4OjKwg3M';

// Isi dengan Project URL & Anon Key dari Supabase kamu (Settings -> API)
// Jika belum diisi, game tetap jalan normal memakai Auto-Save LocalStorage!
export const SUPABASE_URL = "";
export const SUPABASE_ANON_KEY = "";

let supabaseClient = null;
let currentUserId = null;

export async function initCloud() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !window.supabase) {
    return { mode: "local", user: { id: "local-player" } };
  }
  try {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const { data: sessionData } = await supabaseClient.auth.getSession();
    if (!sessionData?.session) {
      const { data, error } = await supabaseClient.auth.signInAnonymously();
      if (error) throw error;
      currentUserId = data.user.id;
    } else {
      currentUserId = sessionData.session.user.id;
    }
    return { mode: "supabase", user: { id: currentUserId } };
  } catch (err) {
    console.warn("Supabase fallback ke localStorage:", err.message);
    return { mode: "local", user: { id: "local-player" } };
  }
}

export function getPlayerName() {
  return localStorage.getItem("mt3s_player_name") || "Anin";
}

export function setPlayerName(name) {
  localStorage.setItem("mt3s_player_name", name.trim() || "Anin");
}

export async function saveGame(roomKey, payload) {
  const localKey = `mt3s_save_${roomKey}`;
  const fullData = {
    room_key: roomKey,
    player_name: getPlayerName(),
    day_number: payload.day_number ?? 1,
    money: payload.money ?? 0,
    rating: payload.rating ?? 5.0,
    state: payload.state ?? {},
    updated_at: new Date().toISOString()
  };

  localStorage.setItem(localKey, JSON.stringify(fullData));

  if (supabaseClient && currentUserId) {
    await supabaseClient.from("game_saves").upsert({
      user_id: currentUserId,
      ...fullData
    }, { onConflict: "user_id,room_key" });
  }
  return fullData;
}

export async function loadGame(roomKey) {
  const localKey = `mt3s_save_${roomKey}`;
  if (supabaseClient && currentUserId) {
    const { data } = await supabaseClient
      .from("game_saves")
      .select("*")
      .eq("user_id", currentUserId)
      .eq("room_key", roomKey)
      .maybeSingle();
    if (data) {
      localStorage.setItem(localKey, JSON.stringify(data));
      return data;
    }
  }
  const raw = localStorage.getItem(localKey);
  return raw ? JSON.parse(raw) : null;
}

export async function resetGame(roomKey) {
  localStorage.removeItem(`mt3s_save_${roomKey}`);
  if (supabaseClient && currentUserId) {
    await supabaseClient
      .from("game_saves")
      .delete()
      .eq("user_id", currentUserId)
      .eq("room_key", roomKey);
  }
}