import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { KEYS, loadState, saveState, toast, audio, syncCloud } from "./audio-engine.js";

const ROSTER = {
  air: [
    { id: "naga_api", label: "Naga Api", color: 0xef4444, wing: 0xf97316, y: 22 },
    { id: "naga_es", label: "Naga Es", color: 0x38bdf8, wing: 0xbae6fd, y: 24 },
    { id: "naga_bayangan", label: "Naga Bayangan", color: 0x312e81, wing: 0x6366f1, y: 20 },
    { id: "unicorn", label: "Unicorn", color: 0xf8fafc, wing: 0xf5d0fe, y: 18 }
  ],
  land: [
    { id: "titan", label: "Titan", color: 0x475569, wing: null, y: 2.5, scale: 2.0 },
    { id: "troy", label: "Troy", color: 0xb45309, wing: null, y: 1.5, scale: 1.3 },
    { id: "pegasus", label: "Pegasus", color: 0xffffff, wing: 0xe2e8f0, y: 3.5, scale: 1.2 }
  ],
  water: [
    { id: "megalodon", label: "Megalodon", color: 0x1e293b, wing: null, y: -12, scale: 1.6 },
    { id: "dino_air", label: "Dinosaurus Air", color: 0x0d9488, wing: null, y: -11, scale: 1.4 },
    { id: "kraken", label: "Kraken", color: 0x6b21a8, wing: null, y: -13, scale: 1.5 }
  ]
};

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.2, 900);
camera.position.set(0, 24, 36);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.getElementById("stage3d").appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
scene.add(new THREE.HemisphereLight(0xbae6fd, 0x0f172a, 1.5), new THREE.DirectionalLight(0xffffff, 1.8));
addEventListener("resize", () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

function makeCreature(sp) {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(1.4, 5.2, 6, 12), new THREE.MeshToonMaterial({ color: sp.color }));
  b.rotation.x = Math.PI / 2;
  g.add(b);
  if (sp.wing) {
    const wL = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.25, 3.2), new THREE.MeshToonMaterial({ color: sp.wing, side: THREE.DoubleSide }));
    wL.position.set(-4.8, 0.6, 0);
    const wR = wL.clone(); wR.position.x = 4.8;
    g.add(wL, wR); g.userData.wings = [wL, wR];
  }
  if (sp.scale) g.scale.setScalar(sp.scale);
  return g;
}

const crowd = new THREE.Group(); scene.add(crowd);
function populateCrowd(r) {
  while (crowd.children.length) crowd.remove(crowd.children[0]);
  const all = Object.values(ROSTER).flat();
  for (let i = 0; i < 14; i++) {
    const m = makeCreature(all[i % all.length]); m.scale.multiplyScalar(0.65);
    const a = (i / 14) * Math.PI * 2;
    m.position.set(Math.cos(a) * 55, (r === "water" ? -12 : r === "land" ? 2 : 20) + (i % 3) * 4, Math.sin(a) * 55);
    crowd.add(m);
  }
}

const orbs = [];
for (let i = 0; i < 12; i++) {
  const o = new THREE.Mesh(new THREE.OctahedronGeometry(1.6, 0), new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b }));
  o.position.set((Math.random() - 0.5) * 90, 12, (Math.random() - 0.5) * 90);
  scene.add(o); orbs.push(o);
}

let st = loadState(KEYS.dragon, { realm: "air", creature: "naga_api", score: 0 });
let realm = ROSTER[st.realm] ? st.realm : "air";
let spec = ROSTER[realm].find((x) => x.id === st.creature) || ROSTER[realm][0];
let player = makeCreature(spec); player.position.set(0, spec.y, 0); scene.add(player);

function applyRealm(r) {
  realm = r;
  scene.background = new THREE.Color(r === "water" ? 0x053b54 : r === "land" ? 0x3f6212 : 0x0b1d3a);
  populateCrowd(r);
  document.querySelectorAll("[data-realm]").forEach((btn) => btn.classList.toggle("active", btn.dataset.realm === r));
  const wrap = document.getElementById("creatureChips"); wrap.innerHTML = "";
  ROSTER[r].forEach((item) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "chip-btn" + (item.id === spec.id ? " sel" : "");
    b.textContent = item.label;
    b.onclick = () => {
      scene.remove(player); spec = item; player = makeCreature(spec); player.position.set(0, spec.y, 0); scene.add(player);
      st.realm = realm; st.creature = spec.id; saveState(KEYS.dragon, st); syncCloud("dragon", st);
      applyRealm(realm); toast("Jadi " + spec.label);
    };
    wrap.appendChild(b);
  });
  document.getElementById("wHud").textContent = realm.toUpperCase() + " • " + spec.label;
  document.getElementById("wScore").textContent = "Skor " + st.score;
}

document.querySelectorAll("[data-realm]").forEach((b) => b.onclick = () => {
  spec = ROSTER[b.dataset.realm][0];
  scene.remove(player); player = makeCreature(spec); player.position.set(0, spec.y, 0); scene.add(player);
  st.realm = b.dataset.realm; st.creature = spec.id; saveState(KEYS.dragon, st); syncCloud("dragon", st);
  applyRealm(b.dataset.realm);
});
document.getElementById("btnPick").onclick = () => document.getElementById("pickDrawer").classList.toggle("open");

const keys = {};
addEventListener("keydown", (e) => keys[e.key.toLowerCase()] = true);
addEventListener("keyup", (e) => keys[e.key.toLowerCase()] = false);
applyRealm(realm);

const clk = new THREE.Clock();
(function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, clk.getDelta()), t = clk.elapsedTime;
  const spd = keys.shift ? 42 : 22;
  if (keys.w || keys.arrowup) player.translateZ(-spd * dt);
  if (keys.s || keys.arrowdown) player.translateZ(spd * dt);
  if (keys.a || keys.arrowleft) player.rotation.y += 2.2 * dt;
  if (keys.d || keys.arrowright) player.rotation.y -= 2.2 * dt;
  if (keys.e) player.position.y += 18 * dt;
  if (keys.c) player.position.y -= 18 * dt;
  if (player.userData.wings) { const f = Math.sin(t * 7) * 0.55; player.userData.wings[0].rotation.z = f; player.userData.wings[1].rotation.z = -f; }
  orbs.forEach((o) => {
    o.rotation.y += 0.04;
    if (o.position.distanceTo(player.position) < 6) {
      o.position.set((Math.random() - 0.5) * 90, player.position.y, (Math.random() - 0.5) * 90);
      st.score += 25; document.getElementById("wScore").textContent = "Skor " + st.score;
      saveState(KEYS.dragon, st); syncCloud("dragon", st); audio.coin(); toast("+25 Skor!");
    }
  });
  const prev = controls.target.clone();
  controls.target.lerp(player.position, 0.16);
  camera.position.add(controls.target.clone().sub(prev));
  controls.update(); renderer.render(scene, camera);
})();
