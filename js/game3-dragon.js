import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { audio, KEYS, pixelRatio, loadState, saveState, toast } from "./audio-engine.js";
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
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(pixelRatio()); renderer.setSize(innerWidth, innerHeight);
document.getElementById("stage3d").appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.enablePan = false;
addEventListener("resize", () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

scene.add(new THREE.HemisphereLight(0xbae6fd, 0x1e293b, 1.2));
const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.8); dirLight.position.set(120, 180, 90); scene.add(dirLight);

// 3 Habitat Groups
const landWorld = new THREE.Group();
const valley = new THREE.Mesh(new THREE.PlaneGeometry(700, 700, 32, 32), new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.95 })); valley.rotation.x = -Math.PI / 2; landWorld.add(valley);
for (let i = 0; i < 45; i++) {
  const tree = new THREE.Mesh(new THREE.ConeGeometry(4 + (i % 4), 14, 7), new THREE.MeshStandardMaterial({ color: 0x166534 }));
  tree.position.set((Math.sin(i * 19.3) * 180), 7, (Math.cos(i * 13.7) * 180)); landWorld.add(tree);
}
const ruin = new THREE.Mesh(new THREE.BoxGeometry(22, 14, 22), new THREE.MeshStandardMaterial({ color: 0x78716c })); ruin.position.set(0, 7, -95); landWorld.add(ruin);
scene.add(landWorld);

const airWorld = new THREE.Group();
for (let i = 0; i < 18; i++) {
  const isl = new THREE.Mesh(new THREE.ConeGeometry(16 + (i % 10), 28, 7), new THREE.MeshStandardMaterial({ color: 0x4d7c0f })); isl.rotation.x = Math.PI;
  isl.position.set((Math.cos(i * 2.1) * 160), 12 + (i % 5) * 10, (Math.sin(i * 2.1) * 160)); airWorld.add(isl);
}
scene.add(airWorld);

const waterWorld = new THREE.Group();
const bed = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshStandardMaterial({ color: 0x0f766e })); bed.rotation.x = -Math.PI / 2; bed.position.y = -34; waterWorld.add(bed);
const wreck = new THREE.Mesh(new THREE.BoxGeometry(28, 8, 10), new THREE.MeshStandardMaterial({ color: 0x451a03 })); wreck.position.set(-40, -29, -70); wreck.rotation.z = 0.22; waterWorld.add(wreck);
const fishGroup = new THREE.Group();
for (let i = 0; i < 36; i++) {
  const f = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.8, 5), new THREE.MeshStandardMaterial({ color: 0xfbbf24 })); f.rotation.x = Math.PI / 2;
  f.position.set((Math.random() - 0.5) * 180, -8 - Math.random() * 14, (Math.random() - 0.5) * 180); fishGroup.add(f);
}
waterWorld.add(fishGroup); scene.add(waterWorld);

function buildCreature(spec) {
  const g = new THREE.Group();
  const tex = makeScaleTexture(THREE, "#" + spec.color.toString(16).padStart(6, "0"), "#" + spec.accent.toString(16).padStart(6, "0"));
  const bodyMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.2 });
  const accMat = new THREE.MeshStandardMaterial({ color: spec.accent, emissive: spec.accent, emissiveIntensity: 0.45 });

  if (spec.kind === "kraken") {
    const mantle = new THREE.Mesh(new THREE.SphereGeometry(3.4, 20, 16), bodyMat); mantle.scale.y = 1.4; mantle.position.y = 2.5; g.add(mantle);
    const arms = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.16, 11, 8), accMat);
      arm.position.set(Math.cos(a) * 2.8, -1.2, Math.sin(a) * 2.8);
      arm.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
      g.add(arm); arms.push(arm);
    }
    g.userData.arms = arms;
  } else if (spec.kind === "shark") {
    const hull = new THREE.Mesh(new THREE.ConeGeometry(2.7, 13, 14), bodyMat); hull.rotation.x = Math.PI / 2; g.add(hull);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(1.4, 4, 4), accMat); fin.position.set(0, 2.5, -1); g.add(fin);
  } else {
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.6, 6.2, 8, 14), bodyMat); torso.rotation.x = Math.PI / 2; g.add(torso);
    const head = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.5, 3.2), bodyMat); head.position.set(0, 2.1, 4.6); g.add(head);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(1.1, 8, 8), accMat); tail.rotation.x = -Math.PI / 2; tail.position.set(0, 0.3, -7.2); g.add(tail);
    if (spec.wing) {
      const wm = new THREE.MeshStandardMaterial({ color: spec.wing, side: THREE.DoubleSide, roughness: 0.4 });
      const l = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.22, 4.2), wm); l.position.set(-5.8, 1.2, 0.5);
      const r = l.clone(); r.position.x = 5.8; g.add(l, r); g.userData.wings = [l, r];
    }
    if (spec.kind === "unicorn") {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.28, 2.8, 10), accMat); horn.position.set(0, 3.7, 5.2); horn.rotation.x = 0.45; g.add(horn);
    }
    if (spec.kind === "titan") g.scale.setScalar(2.2);
  }
  return g;
}

let state = loadState(KEYS.dragon, { realm: "air", creature: "Naga Night Fury", id: "nightfury", score: 0 });
let activeRealm = state.realm, spec = ROSTER.find((r) => r.id === state.id) || ROSTER[0];
let player = buildCreature(spec); player.position.set(0, spec.y, 0); scene.add(player);

function setRealm(realm) {
  activeRealm = realm;
  landWorld.visible = realm === "land"; airWorld.visible = realm === "air"; waterWorld.visible = realm === "water";
  scene.background = new THREE.Color(realm === "water" ? 0x053b54 : realm === "land" ? 0x7dd3fc : 0x0b1d3a);
  scene.fog = new THREE.FogExp2(realm === "water" ? 0x075985 : 0x38bdf8, realm === "water" ? 0.0085 : 0.0022);
}

function renderRoster() {
  const list = document.getElementById("creatureList"); list.innerHTML = "";
  ROSTER.filter((r) => r.realm === activeRealm).forEach((r) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "btn" + (r.id === spec.id ? " active" : "");
    b.style.justifyContent = "center"; b.textContent = r.name;
    b.onclick = () => {
      audio.click(); spec = r; state = { ...state, realm: r.realm, creature: r.name, id: r.id };
      saveState(KEYS.dragon, state); scene.remove(player); player = buildCreature(spec); player.position.set(0, spec.y, 0); scene.add(player);
      setRealm(r.realm); syncHud(); toast("Aktif: " + r.name);
    };
    list.appendChild(b);
  });
}

function syncHud() { document.getElementById("dHud").textContent = spec.name + " • Skor " + state.score; }
document.querySelectorAll("[data-realm]").forEach((b) => b.onclick = () => {
  audio.click(); document.querySelectorAll("[data-realm]").forEach((x) => x.classList.remove("active")); b.classList.add("active");
  setRealm(b.dataset.realm); renderRoster();
});
document.getElementById("btnPick").onclick = () => { audio.click(); document.getElementById("pickDrawer").classList.toggle("open"); };

function shootPlasma() {
  audio.roar();
  const bolt = new THREE.Mesh(new THREE.SphereGeometry(1.5, 12, 12), new THREE.MeshBasicMaterial({ color: activeRealm === "water" ? 0x38bdf8 : 0x818cf8 }));
  bolt.position.copy(player.position).add(new THREE.Vector3(0, 1.5, 0));
  const dir = new THREE.Vector3(0, 0, 1).applyQuaternion(player.quaternion); scene.add(bolt);
  let n = 0; const id = setInterval(() => { bolt.position.addScaledVector(dir, 4.5); if (++n > 28) { clearInterval(id); scene.remove(bolt); } }, 28);
}
document.getElementById("btnPlasma").onclick = shootPlasma;
document.getElementById("btnRoar").onclick = () => audio.roar();
document.getElementById("btnOrb").onclick = () => { audio.click(); state.score += 25; saveState(KEYS.dragon, state); syncHud(); toast("+25 Skor!"); };

const keys = {}, holds = { up: false, down: false, dash: false }; let jx = 0, jy = 0, vy = 0;
addEventListener("keydown", (e) => { keys[e.key.toLowerCase()] = true; if (e.key === " ") vy = 16; }); addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });
document.querySelectorAll("[data-h]").forEach((b) => { const k = b.dataset.h; b.onpointerdown = () => holds[k] = true; b.onpointerup = b.onpointerleave = () => holds[k] = false; });
document.getElementById("btnJump").onclick = () => vy = 16;

const joy = document.getElementById("joy"), knob = document.getElementById("knob"); let drag = false;
joy.onpointerdown = (e) => { drag = true; joy.setPointerCapture(e.pointerId); };
joy.onpointermove = (e) => { if (!drag) return; const r = joy.getBoundingClientRect(); const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); const c = Math.min(Math.hypot(dx, dy), 36), a = Math.atan2(dy, dx); knob.style.transform = "translate(calc(-50% + " + (Math.cos(a) * c) + "px), calc(-50% + " + (Math.sin(a) * c) + "px))"; jx = Math.cos(a) * c / 36; jy = Math.sin(a) * c / 36; };
joy.onpointerup = joy.onpointercancel = () => { drag = false; jx = jy = 0; knob.style.transform = "translate(-50%,-50%)"; };

setRealm(activeRealm); renderRoster(); syncHud();
const clk = new THREE.Clock();
(function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, clk.getDelta()), t = performance.now() * 0.005;
  const mz = (keys["w"] || keys["arrowup"] ? 1 : 0) - (keys["s"] || keys["arrowdown"] ? 1 : 0) - jy;
  const tx = (keys["a"] || keys["arrowleft"] ? 1 : 0) - (keys["d"] || keys["arrowright"] ? 1 : 0) - jx;
  const spd = spec.speed * (keys["shift"] || holds.dash ? 1.85 : 1);
  player.rotation.y += tx * 2.2 * dt;
  player.translateZ(mz * spd * dt);
  if (spec.wing) {
    if (keys["e"] || holds.up) player.position.y += 18 * dt;
    if (keys["c"] || holds.down) player.position.y = Math.max(4, player.position.y - 18 * dt);
    const f = Math.sin(t * 2.2) * 0.58; player.userData.wings[0].rotation.z = f; player.userData.wings[1].rotation.z = -f;
  } else {
    vy -= 36 * dt; player.position.y += vy * dt;
    const minY = activeRealm === "water" ? -26 : 2.2;
    if (player.position.y < minY) { player.position.y = minY; vy = 0; }
  }
  if (player.userData.arms) player.userData.arms.forEach((a, i) => { a.rotation.z = Math.sin(t * 1.6 + i) * 0.32; });
  fishGroup.children.forEach((f, i) => { f.position.x += Math.sin(t * 0.4 + i) * 0.06; });
  controls.target.lerp(player.position.clone().add(new THREE.Vector3(0, 2.5, 0)), 0.14);
  const desired = player.position.clone().add(new THREE.Vector3(0, 11, -28).applyQuaternion(player.quaternion));
  if (Math.abs(tx) > 0.05 || Math.abs(mz) > 0.05) camera.position.lerp(desired, 0.06);
  controls.update(); renderer.render(scene, camera);
})();
