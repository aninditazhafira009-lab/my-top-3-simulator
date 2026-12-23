// js/supabase.js
const SUPABASE_URL = 'https://qvczkcrpfidzzdbnledz.supabase.co';
const SUPABASE_KEY = 'sb_publishable_r4AGFFoDS5mJnFXBgihiWw_4OjKwg3M';

let supabaseClient = null;
let currentUser = null;
let lastAuthError = null;

if (window.supabase && SUPABASE_KEY && !SUPABASE_KEY.startsWith('YOUR_')) {
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
}

async function ensureAuth() {
  if (!supabaseClient) return null;
  const { data: { session }, error: sessErr } = await supabaseClient.auth.getSession();
  if (sessErr) lastAuthError = sessErr.message;
  if (session?.user) {
    currentUser = session.user;
    return currentUser;
  }
  const { data, error } = await supabaseClient.auth.signInAnonymously();
  if (error) {
    lastAuthError = error.message;
    return null;
  }
  currentUser = data.user;
  return currentUser;
}

async function autoSave(table, payload) {
  localStorage.setItem(`mytop3_${table}`, JSON.stringify(payload));
  if (!supabaseClient) return { ok: true, mode: 'local' };
  const user = currentUser || await ensureAuth();
  if (!user) return { ok: false, mode: 'local', error: lastAuthError };

  const { error } = await supabaseClient
    .from(table)
    .upsert({ user_id: user.id, ...payload, updated_at: new Date().toISOString() });
  if (error) return { ok: false, error: error.message };
  return { ok: true, mode: 'cloud' };
}

async function autoLoad(table) {
  if (supabaseClient) {
    const user = currentUser || await ensureAuth();
    if (user) {
      const { data } = await supabaseClient
        .from(table)
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      if (data) return data;
    }
  }
  const raw = localStorage.getItem(`mytop3_${table}`);
  return raw ? JSON.parse(raw) : null;
}

async function resetProgress(table) {
  localStorage.removeItem(`mytop3_${table}`);
  if (supabaseClient) {
    const user = currentUser || await ensureAuth();
    if (user) {
      await supabaseClient.from(table).delete().eq('user_id', user.id);
    }
  }
}