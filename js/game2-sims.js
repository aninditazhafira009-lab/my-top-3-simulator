import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { KEYS, getPlayerName, loadState, saveState, toast, audio, syncCloud, makeAnimeCharacter, animateAnimeWalk } from "./audio-engine.js";

const scene = new THREE.Scene(); scene.background = new THREE.Color(0x93c5fd);
const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.2, 260); camera.position.set(15, 11, 17);
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.getElementById("stage3d").appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.target.set(0, 1.4, 0);
addEventListener("resize", () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.4));
const sun = new THREE.DirectionalLight(0xfffbeb, 2.0); sun.position.set(18, 28, 16); sun.castShadow = true; scene.add(sun);

const yard = new THREE.Mesh(new THREE.BoxGeometry(34, 0.3, 30), new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.85 })); yard.position.y = -0.15; yard.receiveShadow = true; scene.add(yard);
const floor = new THREE.Mesh(new THREE.BoxGeometry(17, 0.35, 13), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })); floor.position.set(0, 0.17, -1); floor.receiveShadow = true; scene.add(floor);

const hitTargets = [];
function addProp(geo, color, pos, action, label) {
  const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ color }));
  m.position.set(...pos); m.castShadow = true; m.userData = { action, label };
  scene.add(m); hitTargets.push(m); return m;
}
addProp(new THREE.BoxGeometry(3.2, 0.75, 3.6), 0xf472b6, [-5.4, 0.7, -4.2], "sleep", "Kasur");
addProp(new THREE.BoxGeometry(3.8, 0.95, 1.35), 0x2563eb, [4.6, 0.82, -4.2], "chat", "Sofa");
addProp(new THREE.BoxGeometry(3, 0.9, 1.9), 0x92400e, [0, 0.78, -1.8], "eat", "Meja Makan");
addProp(new THREE.BoxGeometry(8.2, 0.28, 5.2), 0x0ea5e9, [0, 0.16, 9.2], "bath", "Kolam Renang");

const walls = [
  new THREE.Mesh(new THREE.BoxGeometry(17, 4.2, 0.3), new THREE.MeshStandardMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.85 })),
  new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.2, 13), new THREE.MeshStandardMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.85 }))
];
walls[0].position.set(0, 2.1, -7.4); walls[1].position.set(-8.4, 2.1, -1); scene.add(...walls);

const me = makeAnimeCharacter({ shirt: 0xec4899, hair: 0x38bdf8, label: getPlayerName() });
me.position.set(0, 0.35, 2.2); scene.add(me);

const npcs = [
  { name: "Raka", mesh: makeAnimeCharacter({ shirt: 0x38bdf8, hair: 0x1e293b, label: "Raka" }), pos: [3.2, 0.35, 1.8] },
  { name: "Nadia", mesh: makeAnimeCharacter({ shirt: 0xfbbf24, hair: 0xdb2777, label: "Nadia" }), pos: [-3.2, 0.35, 1.6] },
  { name: "Bima", mesh: makeAnimeCharacter({ shirt: 0x22c55e, hair: 0x7c2d12, label: "Bima" }), pos: [0.5, 0.35, -3.5] }
];
npcs.forEach((n) => {
  n.mesh.position.set(...n.pos);
  n.mesh.traverse((o) => { if (o.isMesh) o.userData = { action: "chat", label: n.name }; });
  n.mesh.userData.action = "chat"; n.mesh.userData.label = n.name;
  scene.add(n.mesh); hitTargets.push(n.mesh);
});

let st = loadState(KEYS.sims, { day: 1, energy: 80, hunger: 75, social: 70, relationship: 50 });
let walkTarget = null, pending = null, walking = false;

function sync() {
  document.getElementById("sDay").textContent = "Day " + st.day;
  document.getElementById("sRel").textContent = "Relasi " + Math.round(st.relationship) + "%";
  document.getElementById("bE").style.width = st.energy + "%";
  document.getElementById("bH").style.width = st.hunger + "%";
  document.getElementById("bS").style.width = st.social + "%";
}

function runAction(kind, label = "") {
  audio.click();
  if (kind === "sleep") { st.day += 1; st.energy = 100; document.getElementById("chatLog").textContent = getPlayerName() + " bangun segar di Day " + st.day + "."; }
  else if (kind === "eat") { st.hunger = Math.min(100, st.hunger + 25); document.getElementById("chatLog").textContent = getPlayerName() + " makan di meja makan."; }
  else if (kind === "bath") { st.energy = Math.min(100, st.energy + 12); document.getElementById("chatLog").textContent = getPlayerName() + " berenang di kolam."; }
  else { const w = label || npcs[Math.floor(Math.random() * npcs.length)].name; st.social = Math.min(100, st.social + 15); st.relationship = Math.min(100, st.relationship + 6); document.getElementById("chatLog").textContent = getPlayerName() + ' ngobrol dengan ' + w + ': "Seru ya hari ini!"'; }
  saveState(KEYS.sims, st); syncCloud("sims", st); sync(); toast("Aksi selesai!");
}

const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
renderer.domElement.addEventListener("pointerdown", (e) => {
  if (e.button !== 0) return;
  const rect = renderer.domElement.getBoundingClientRect();
  ptr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  ptr.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  ray.setFromCamera(ptr, camera);
  const hit = ray.intersectObjects(hitTargets, true)[0];
  if (!hit) return;
  let o = hit.object;
  while (o && !o.userData?.action) o = o.parent;
  if (!o?.userData?.action) return;
  walkTarget = new THREE.Vector3(o.position.x, 0.35, o.position.z + 1.4);
  pending = { kind: o.userData.action, label: o.userData.label || "NPC" };
  toast("Jalan ke " + pending.label);
});

document.getElementById("actSleep").onclick = () => runAction("sleep");
document.getElementById("actEat").onclick = () => runAction("eat");
document.getElementById("actBath").onclick = () => runAction("bath");
document.getElementById("actChat").onclick = () => runAction("chat");
let night = false;
document.getElementById("toggleTime").onclick = () => { night = !night; sun.intensity = night ? 0.25 : 2.0; scene.background = new THREE.Color(night ? 0x0b1026 : 0x93c5fd); };

sync();
const clk = new THREE.Clock();
(function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, clk.getDelta()), t = clk.elapsedTime;
  walking = false;
  if (walkTarget) {
    const d = walkTarget.clone().sub(me.position);
    if (d.length() > 0.35) {
      d.normalize(); me.position.addScaledVector(d, 7.5 * dt); me.rotation.y = Math.atan2(d.x, d.z); walking = true;
    } else {
      walkTarget = null;
      if (pending) { const p = pending; pending = null; runAction(p.kind, p.label); }
    }
  }
  animateAnimeWalk(me, walking ? 0.9 : 0.08, t);
  npcs.forEach((n, i) => { n.mesh.rotation.y = Math.sin(t * 0.9 + i) * 0.5; animateAnimeWalk(n.mesh, 0.12, t + i); });
  const dist = camera.position.distanceTo(controls.target);
  walls.forEach((w) => { w.material.opacity += ((dist < 16 ? 0.18 : 0.85) - w.material.opacity) * 0.12; });
  controls.update(); renderer.render(scene, camera);
})();
