import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { audio, KEYS, loadState, saveState, toast } from "./audio-engine.js";
import { makeScaleTexture } from "./procedural-textures.js";

const ROSTER = [
  { id: "nightfury", realm: "air", kind: "dragon", name: "Naga Night Fury", color: 0x0f172a, accent: 0x38bdf8, wing: 0x1e293b, y: 26, speed: 34 },
  { id: "unicorn", realm: "air", kind: "unicorn", name: "Unicorn Bersayap", color: 0xf8fafc, accent: 0xe879f9, wing: 0xf5d0fe, y: 22, speed: 29 },
  { id: "titan", realm: "land", kind: "titan", name: "Titan", color: 0x475569, accent: 0xf97316, wing: null, y: 3.5, speed: 18 },
  { id: "pegasus", realm: "land", kind: "dragon", name: "Pegasus", color: 0xffffff, accent: 0xfde047, wing: 0xe2e8f0, y: 4.5, speed: 31 },
  { id: "kraken", realm: "water", kind: "kraken", name: "Kraken", color: 0x581c87, accent: 0xa855f7, wing: null, y: -12, speed: 22 },
  { id: "megalodon", realm: "water", kind: "shark", name: "Megalodon", color: 0x1e293b, accent: 0x38bdf8, wing: null, y: -13, speed: 33 }
];

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.2, 1200);
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(innerWidth, innerHeight);
document.getElementById("stage3d").appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.enablePan = false;
addEventListener("resize", () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });
scene.add(new THREE.HemisphereLight(0xbae6fd, 0x1e293b, 1.25)); const dl = new THREE.DirectionalLight(0xfffbeb, 1.85); dl.position.set(120, 180, 90); scene.add(dl);

const landW = new THREE.Group();
const valley = new THREE.Mesh(new THREE.PlaneGeometry(700, 700, 32, 32), new THREE.MeshStandardMaterial({ color: 0x3f6212 })); valley.rotation.x = -Math.PI / 2; landW.add(valley);
for (let i = 0; i < 48; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(4 + (i % 4), 15, 7), new THREE.MeshStandardMaterial({ color: 0x166534 })); tr.position.set(Math.sin(i * 19.3) * 180, 7.5, Math.cos(i * 13.7) * 180); landW.add(tr); }
const temple = new THREE.Mesh(new THREE.BoxGeometry(26, 15, 26), new THREE.MeshStandardMaterial({ color: 0x78716c })); temple.position.set(0, 7.5, -100); landW.add(temple);
scene.add(landW);

const airW = new THREE.Group();
for (let i = 0; i < 20; i++) { const isl = new THREE.Mesh(new THREE.ConeGeometry(16 + (i % 10), 28, 7), new THREE.MeshStandardMaterial({ color: 0x4d7c0f })); isl.rotation.x = Math.PI; isl.position.set(Math.cos(i * 2.1) * 165, 12 + (i % 5) * 10, Math.sin(i * 2.1) * 165); airW.add(isl); }
for (let i = 0; i < 28; i++) { const cl = new THREE.Mesh(new THREE.SphereGeometry(9 + (i % 6), 12, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72 })); cl.scale.set(1.8, 0.7, 1.2); cl.position.set((Math.random() - 0.5) * 320, 34 + Math.random() * 24, (Math.random() - 0.5) * 320); airW.add(cl); }
scene.add(airW);

const waterW = new THREE.Group();
const bed = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshStandardMaterial({ color: 0x0f766e })); bed.rotation.x = -Math.PI / 2; bed.position.y = -34; waterW.add(bed);
const wreck = new THREE.Mesh(new THREE.BoxGeometry(30, 9, 11), new THREE.MeshStandardMaterial({ color: 0x451a03 })); wreck.position.set(-42, -29, -70); wreck.rotation.z = 0.22; waterW.add(wreck);
for (let i = 0; i < 42; i++) { const cr = new THREE.Mesh(new THREE.ConeGeometry(2.5 + (i % 4), 8 + (i % 5), 6), new THREE.MeshStandardMaterial({ color: [0xf472b6, 0xfbbf24, 0x2dd4bf][i % 3] })); cr.position.set((Math.random() - 0.5) * 240, -30, (Math.random() - 0.5) * 240); waterW.add(cr); }
const fishG = new THREE.Group(); for (let i = 0; i < 40; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.8, 5), new THREE.MeshStandardMaterial({ color: 0xfbbf24 })); f.rotation.x = Math.PI / 2; f.position.set((Math.random() - 0.5) * 180, -8 - Math.random() * 14, (Math.random() - 0.5) * 180); fishG.add(f); }
waterW.add(fishG); scene.add(waterW);

function build(s) {
  const g = new THREE.Group();
  const tex = makeScaleTexture(THREE, "#" + s.color.toString(16).padStart(6, "0"), "#" + s.accent.toString(16).padStart(6, "0"));
  const bm = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.34, metalness: 0.2 });
  const am = new THREE.MeshStandardMaterial({ color: s.accent, emissive: s.accent, emissiveIntensity: 0.45 });
  if (s.kind === "kraken") {
    const m = new THREE.Mesh(new THREE.SphereGeometry(3.4, 22, 18), bm); m.scale.y = 1.45; m.position.y = 2.6; g.add(m);
    const arms = []; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const t = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.16, 11.5, 8), am); t.position.set(Math.cos(a) * 2.8, -1.2, Math.sin(a) * 2.8); t.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); g.add(t); arms.push(t); }
    g.userData.arms = arms;
  } else if (s.kind === "shark") {
    const h = new THREE.Mesh(new THREE.ConeGeometry(2.7, 13.5, 16), bm); h.rotation.x = Math.PI / 2; g.add(h);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(1.4, 4.2, 4), am); fin.position.set(0, 2.5, -1); g.add(fin);
  } else {
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.6, 6.2, 8, 14), bm); torso.rotation.x = Math.PI / 2; g.add(torso);
    const head = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.5, 3.2), bm); head.position.set(0, 2.1, 4.6); g.add(head);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(1.1, 8, 8), am); tail.rotation.x = -Math.PI / 2; tail.position.set(0, 0.3, -7.2); g.add(tail);
    if (s.wing) { const wm = new THREE.MeshStandardMaterial({ color: s.wing, side: THREE.DoubleSide }); const l = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.22, 4.2), wm); l.position.set(-5.8, 1.2, 0.5); const r = l.clone(); r.position.x = 5.8; g.add(l, r); g.userData.wings = [l, r]; }
    if (s.kind === "unicorn") { const horn = new THREE.Mesh(new THREE.ConeGeometry(0.28, 2.8, 10), am); horn.position.set(0, 3.7, 5.2); horn.rotation.x = 0.45; g.add(horn); }
    if (s.kind === "titan") g.scale.setScalar(2.2);
  }
  return g;
}

let state = loadState(KEYS.dragon, { realm: "air", creature: "Naga Night Fury", id: "nightfury", score: 0 });
let realm = state.realm, spec = ROSTER.find((r) => r.id === state.id) || ROSTER[0];
let player = build(spec); player.position.set(0, spec.y, 0); scene.add(player);

function setRealm(r) { realm = r; landW.visible = r === "land"; airW.visible = r === "air"; waterW.visible = r === "water"; scene.background = new THREE.Color(r === "water" ? 0x053b54 : r === "land" ? 0x7dd3fc : 0x0b1d3a); scene.fog = new THREE.FogExp2(r === "water" ? 0x075985 : 0x38bdf8, r === "water" ? 0.0085 : 0.0022); }
function renderList() { const el = document.getElementById("creatureList"); el.innerHTML = ""; ROSTER.filter((r) => r.realm === realm).forEach((r) => { const b = document.createElement("button"); b.type = "button"; b.className = "btn" + (r.id === spec.id ? " active" : ""); b.style.justifyContent = "center"; b.textContent = r.name; b.onclick = () => { audio.click(); spec = r; state = { ...state, realm: r.realm, creature: r.name, id: r.id }; saveState(KEYS.dragon, state); scene.remove(player); player = build(spec); player.position.set(0, spec.y, 0); scene.add(player); setRealm(r.realm); document.getElementById("dHud").textContent = spec.name + " • Skor " + state.score; toast("Aktif: " + r.name); }; el.appendChild(b); }); }
document.querySelectorAll("[data-realm]").forEach((b) => b.onclick = () => { document.querySelectorAll("[data-realm]").forEach((x) => x.classList.remove("active")); b.classList.add("active"); setRealm(b.dataset.realm); renderList(); });
document.getElementById("btnPick").onclick = () => document.getElementById("pickDrawer").classList.toggle("open");
document.getElementById("btnPlasma").onclick = () => { audio.roar(); const o = new THREE.Mesh(new THREE.SphereGeometry(1.5, 12, 12), new THREE.MeshBasicMaterial({ color: realm === "water" ? 0x38bdf8 : 0x818cf8 })); o.position.copy(player.position); const d = new THREE.Vector3(0, 0, 1).applyQuaternion(player.quaternion); scene.add(o); let n = 0; const id = setInterval(() => { o.position.addScaledVector(d, 4.5); if (++n > 28) { clearInterval(id); scene.remove(o); } }, 28); };
document.getElementById("btnRoar").onclick = () => audio.roar();
document.getElementById("btnOrb").onclick = () => { state.score += 25; saveState(KEYS.dragon, state); document.getElementById("dHud").textContent = spec.name + " • Skor " + state.score; toast("+25 Skor!"); };

const keys = {}, holds = { up: false, down: false, dash: false }; let jx = 0, jy = 0, vy = 0;
addEventListener("keydown", (e) => { keys[e.key.toLowerCase()] = true; if (e.key === " ") vy = 16; }); addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });
document.querySelectorAll("[data-h]").forEach((b) => { const k = b.dataset.h; b.onpointerdown = () => holds[k] = true; b.onpointerup = b.onpointerleave = () => holds[k] = false; });
document.getElementById("btnJump").onclick = () => vy = 16;
const joy = document.getElementById("joy"), knob = document.getElementById("knob"); let drag = false;
joy.onpointerdown = (e) => { drag = true; joy.setPointerCapture(e.pointerId); };
joy.onpointermove = (e) => { if (!drag) return; const r = joy.getBoundingClientRect(); const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); const c = Math.min(Math.hypot(dx, dy), 36), a = Math.atan2(dy, dx); knob.style.transform = "translate(calc(-50% + " + (Math.cos(a) * c) + "px), calc(-50% + " + (Math.sin(a) * c) + "px))"; jx = Math.cos(a) * c / 36; jy = Math.sin(a) * c / 36; };
joy.onpointerup = joy.onpointercancel = () => { drag = false; jx = jy = 0; knob.style.transform = "translate(-50%,-50%)"; };

setRealm(realm); renderList(); document.getElementById("dHud").textContent = spec.name + " • Skor " + state.score;
const clk = new THREE.Clock();
(function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, clk.getDelta()), t = performance.now() * 0.005;
  const mz = (keys["w"] || keys["arrowup"] ? 1 : 0) - (keys["s"] || keys["arrowdown"] ? 1 : 0) - jy;
  const tx = (keys["a"] || keys["arrowleft"] ? 1 : 0) - (keys["d"] || keys["arrowright"] ? 1 : 0) - jx;
  player.rotation.y += tx * 2.2 * dt; player.translateZ(mz * spec.speed * (keys["shift"] || holds.dash ? 1.8 : 1) * dt);
  if (spec.wing) { if (keys["e"] || holds.up) player.position.y += 18 * dt; if (keys["c"] || holds.down) player.position.y = Math.max(4, player.position.y - 18 * dt); const f = Math.sin(t * 2.2) * 0.58; player.userData.wings[0].rotation.z = f; player.userData.wings[1].rotation.z = -f; }
  else { vy -= 36 * dt; player.position.y += vy * dt; const minY = realm === "water" ? -26 : 2.2; if (player.position.y < minY) { player.position.y = minY; vy = 0; } }
  if (player.userData.arms) player.userData.arms.forEach((a, i) => { a.rotation.z = Math.sin(t * 1.6 + i) * 0.32; });
  fishG.children.forEach((f, i) => { f.position.x += Math.sin(t * 0.4 + i) * 0.06; });
  controls.target.lerp(player.position.clone().add(new THREE.Vector3(0, 2.5, 0)), 0.14); controls.update(); renderer.render(scene, camera);
})();
