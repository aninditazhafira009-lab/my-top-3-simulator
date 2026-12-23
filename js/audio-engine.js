import * as THREE from "three";
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

export const KEYS = {
  name: "mt3s_name",
  theme: "mt3s_theme",
  warteg: "mt3s_warteg_v10",
  sims: "mt3s_sims_v10",
  dragon: "mt3s_dragon_v10"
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
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), 2300);
}

window.addEventListener("error", (e) => {
  const b = document.getElementById("errBanner");
  if (b) { b.textContent = "Error: " + (e.message || "Runtime error"); b.style.display = "block"; }
});

let sbClient = null;
export async function syncCloud(room, patch) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return;
  try {
    if (!sbClient) sbClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    let { data: { session } } = await sbClient.auth.getSession();
    if (!session) {
      const r = await sbClient.auth.signInAnonymously();
      session = r.data?.session || null;
    }
    if (!session?.user) return;
    await sbClient.from("player_saves").upsert({
      user_id: session.user.id,
      player_name: getPlayerName(),
      active_room: room,
      payload: patch,
      updated_at: new Date().toISOString()
    }, { onConflict: "user_id" });
  } catch {}
}

let actx = null;
function tone(f, d, t = "sine", gVal = 0.05) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = t; o.frequency.value = f; g.gain.value = gVal;
    o.connect(g); g.connect(actx.destination);
    o.start(); o.stop(actx.currentTime + d);
  } catch {}
}
export const audio = {
  click: () => tone(640, 0.05, "sine", 0.04),
  chop: () => tone(210, 0.07, "square", 0.045),
  sizzle: () => tone(990, 0.14, "sawtooth", 0.025),
  coin: () => { tone(880, 0.08); setTimeout(() => tone(1174, 0.12), 75); }
};

function makeFaceTexture(eyeColor = "#1e1b4b", blush = true) {
  const cv = document.createElement("canvas");
  cv.width = 256; cv.height = 128;
  const cx = cv.getContext("2d");
  cx.fillStyle = "#fde2cf";
  cx.fillRect(0, 0, 256, 128);
  for (const x of [76, 180]) {
    cx.fillStyle = eyeColor;
    cx.beginPath(); cx.ellipse(x, 62, 18, 24, 0, 0, Math.PI * 2); cx.fill();
    cx.fillStyle = "#ffffff";
    cx.beginPath(); cx.arc(x - 5, 52, 7, 0, Math.PI * 2); cx.fill();
    cx.beginPath(); cx.arc(x + 6, 70, 3.5, 0, Math.PI * 2); cx.fill();
    if (blush) {
      cx.fillStyle = "rgba(255,105,155,0.45)";
      cx.beginPath(); cx.ellipse(x + (x < 128 ? 24 : -24), 80, 12, 6, 0, 0, Math.PI * 2); cx.fill();
    }
  }
  cx.strokeStyle = "#9f1239"; cx.lineWidth = 4; cx.lineCap = "round";
  cx.beginPath(); cx.arc(128, 86, 11, 0.15 * Math.PI, 0.85 * Math.PI); cx.stroke();
  return new THREE.CanvasTexture(cv);
}

export function makeAnimeCharacter({
  shirt = 0xffffff,
  hair = 0x2b1d4a,
  eye = "#1e1b4b",
  jacket = null,
  apron = null,
  label = "",
  scale = 1
} = {}) {
  const g = new THREE.Group();
  const matBody = new THREE.MeshToonMaterial({ color: jacket || shirt });
  const matSkin = new THREE.MeshToonMaterial({ color: 0xfde2cf });
  const matHair = new THREE.MeshToonMaterial({ color: hair });
  const matPants = new THREE.MeshToonMaterial({ color: 0x1e293b });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.56, 6, 12), matBody);
  torso.position.y = 1.28;
  g.add(torso);

  if (apron) {
    const ap = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.72, 0.36), new THREE.MeshToonMaterial({ color: apron }));
    ap.position.set(0, 1.2, 0.1);
    g.add(ap);
  }

  const head = new THREE.Group();
  head.position.y = 2.15;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 22), matSkin);
  skull.scale.set(1.04, 0.98, 0.98);
  head.add(skull);

  const facePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.28),
    new THREE.MeshBasicMaterial({ map: makeFaceTexture(eye, true), transparent: true })
  );
  facePlane.position.set(0, -0.02, 0.415);
  head.add(facePlane);

  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.46, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.68), matHair);
  hairCap.position.set(0, 0.06, -0.04);
  head.add(hairCap);

  for (let i = -2; i <= 2; i++) {
    const bang = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 6), matHair);
    bang.rotation.x = Math.PI - 0.22;
    bang.position.set(i * 0.13, 0.24, 0.38);
    head.add(bang);
  }

  if (jacket) {
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.5, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.65), new THREE.MeshToonMaterial({ color: jacket }));
    helm.position.set(0, 0.1, 0.02);
    head.add(helm);
  }
  g.add(head);

  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.44, 4, 8), matSkin);
  armL.position.set(-0.44, 1.38, 0);
  const armR = armL.clone();
  armR.position.x = 0.44;
  const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.56, 4, 8), matPants);
  legL.position.set(-0.17, 0.44, 0);
  const legR = legL.clone();
  legR.position.x = 0.17;
  g.add(armL, armR, legL, legR);

  if (label) {
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 60;
    const cx = cv.getContext("2d");
    cx.fillStyle = "rgba(15,23,42,0.88)";
    cx.fillRect(8, 8, 240, 44);
    cx.fillStyle = "#fde047";
    cx.font = "bold 21px sans-serif";
    cx.textAlign = "center";
    cx.fillText(label, 128, 38);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true }));
    sp.scale.set(2.4, 0.56, 1);
    sp.position.y = 3.05;
    g.add(sp);
  }

  g.scale.setScalar(scale);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData = { head, armL, armR, legL, legR, walk: 0 };
  return g;
}

export function animateAnimeWalk(char, speed, t) {
  if (!char?.userData) return;
  const { head, armL, armR, legL, legR } = char.userData;
  const amp = Math.min(1, speed);
  legL.rotation.x = Math.sin(t * 10) * 0.65 * amp;
  legR.rotation.x = -Math.sin(t * 10) * 0.65 * amp;
  armL.rotation.x = -Math.sin(t * 10) * 0.55 * amp;
  armR.rotation.x = Math.sin(t * 10) * 0.55 * amp;
  head.rotation.y = Math.sin(t * 2.2) * 0.14;
  char.position.y += Math.abs(Math.sin(t * 10)) * 0.015 * amp;
}
