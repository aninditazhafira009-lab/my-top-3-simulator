import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { audio, KEYS, loadState, saveState, toast } from "./audio-engine.js";
import { makeWoodTexture, makeRugTexture, createHuman3D } from "./procedural-textures.js";

const scene = new THREE.Scene(); scene.background = new THREE.Color(0x93c5fd);
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.2, 260); camera.position.set(19, 14, 21);
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true;
document.getElementById("stage3d").appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.target.set(0, 2, 0);
addEventListener("resize", () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

const hemi = new THREE.HemisphereLight(0xfffbeb, 0x1e293b, 1.25); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff7ed, 1.85); sun.position.set(20, 28, 16); sun.castShadow = true; scene.add(sun);

const lawn = new THREE.Mesh(new THREE.BoxGeometry(38, 0.5, 34), new THREE.MeshStandardMaterial({ color: 0x166534 })); lawn.position.y = -0.25; lawn.receiveShadow = true; scene.add(lawn);
const pool = new THREE.Mesh(new THREE.BoxGeometry(8, 0.14, 5), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.1, metalness: 0.2 })); pool.position.set(-12, 0.05, 8); scene.add(pool);
const drive = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.08, 13), new THREE.MeshStandardMaterial({ color: 0x334155 })); drive.position.set(11, 0.04, 8); scene.add(drive);
const car = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.35, 4.6), new THREE.MeshStandardMaterial({ color: 0xe11d48, metalness: 0.45, roughness: 0.28 })); car.position.set(11, 0.72, 9); scene.add(car);

const wood = makeWoodTexture(THREE, "#a16207", "#713f12");
const f1 = new THREE.Mesh(new THREE.BoxGeometry(15, 0.3, 12), new THREE.MeshStandardMaterial({ map: wood })); f1.position.set(-1, 0.15, 0); f1.receiveShadow = true;
const f2 = new THREE.Mesh(new THREE.BoxGeometry(15, 0.3, 12), new THREE.MeshStandardMaterial({ map: wood })); f2.position.set(-1, 3.85, 0); f2.receiveShadow = true;
const rug = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 4.0), new THREE.MeshStandardMaterial({ map: makeRugTexture(THREE) })); rug.rotation.x = -Math.PI / 2; rug.position.set(-2.4, 0.32, 1.2);
const sofa = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 1.2), new THREE.MeshStandardMaterial({ color: 0x1d4ed8 })); sofa.position.set(-2.4, 0.75, -0.5);
const tv = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.5, 2.8), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7 })); tv.position.set(-7.6, 1.65, 1.2);
const island = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.0, 1.4), new THREE.MeshStandardMaterial({ color: 0xf8fafc })); island.position.set(2.8, 0.8, -1.8);
const bed = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.75, 3.4), new THREE.MeshStandardMaterial({ color: 0xf472b6 })); bed.position.set(-3.2, 4.35, -1.4);
const tub = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.75, 2.5), new THREE.MeshStandardMaterial({ color: 0xe0f2fe })); tub.position.set(3.2, 4.35, 2.2);
scene.add(f1, f2, rug, sofa, tv, island, bed, tub);

const walls = [];
for (const [x, y, z, w, h, d] of [[-1, 2, 5.8, 15, 3.8, 0.25], [6.4, 2, 0, 0.25, 3.8, 12], [-1, 5.75, 5.8, 15, 3.6, 0.25]]) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.92 }));
  m.position.set(x, y, z); scene.add(m); walls.push(m);
}
const lamps = [];
for (const [x, z] of [[-12, 12], [5, 12], [-12, -10]]) {
  const l = new THREE.PointLight(0xfde68a, 0, 16); l.position.set(x, 2.8, z); scene.add(l); lamps.push(l);
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 2.6, 8), new THREE.MeshStandardMaterial({ color: 0x0f172a })); p.position.set(x, 1.3, z); scene.add(p);
}

let state = loadState(KEYS.sims, { day: 1, money: 5000000, relationship: 50, hunger: 80, energy: 85, hygiene: 90, social: 75 });
let cutaway = true, night = false;
const sim = createHuman3D(THREE, { shirt: 0xf472b6, plumbob: true }); sim.position.set(-1.5, 0.3, 1.4); scene.add(sim);
const npcs = [
  { name: "Raka", mesh: createHuman3D(THREE, { shirt: 0x38bdf8, hair: 0x0f172a }) },
  { name: "Nadia", mesh: createHuman3D(THREE, { shirt: 0xfbbf24, hair: 0x7c2d12 }) },
  { name: "Bima", mesh: createHuman3D(THREE, { shirt: 0x22c55e, hair: 0x1e293b }) }
];
npcs[0].mesh.position.set(1.6, 0.3, 2.4); npcs[1].mesh.position.set(-4.0, 0.3, 2.6); npcs[2].mesh.position.set(3.2, 0.3, 0.4);
npcs.forEach((n) => scene.add(n.mesh));
let target = sim.position.clone(), activeNpc = npcs[0];

function sync() {
  document.getElementById("sDay").textContent = "Hari " + state.day;
  document.getElementById("sMoney").textContent = "Rp " + Number(state.money).toLocaleString("id-ID");
  document.getElementById("sRel").textContent = "Relasi " + Math.round(state.relationship) + "%";
  document.getElementById("nHunger").style.width = state.hunger + "%";
  document.getElementById("nEnergy").style.width = state.energy + "%";
  document.getElementById("nHygiene").style.width = state.hygiene + "%";
  document.getElementById("nSocial").style.width = state.social + "%";
}

const pie = document.getElementById("pieMenu");
pie.querySelectorAll("[data-act]").forEach((b) => b.onclick = () => {
  audio.click();
  const a = b.dataset.act;
  state.relationship = Math.max(0, Math.min(100, state.relationship + (a === "argue" ? -10 : a === "praise" ? 12 : 7)));
  state.social = Math.min(100, state.social + (a === "argue" ? -4 : 14));
  saveState(KEYS.sims, state); sync(); pie.classList.remove("open"); toast(activeNpc.name + ": " + a.toUpperCase());
});

const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
renderer.domElement.addEventListener("pointerdown", (e) => {
  if (e.button !== 0) return;
  ptr.x = (e.clientX / innerWidth) * 2 - 1; ptr.y = -(e.clientY / innerHeight) * 2 + 1; ray.setFromCamera(ptr, camera);
  for (const n of npcs) if (ray.intersectObject(n.mesh, true).length) { activeNpc = n; pie.style.left = e.clientX + "px"; pie.style.top = e.clientY + "px"; pie.classList.add("open"); return; }
  pie.classList.remove("open");
  const hit = new THREE.Vector3(); if (ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.3), hit)) target.set(Math.max(-7.5, Math.min(5.5, hit.x)), 0.3, Math.max(-4.5, Math.min(5, hit.z)));
});

document.getElementById("btnCut").onclick = (e) => { cutaway = !cutaway; e.target.textContent = "🧱 Cutaway: " + (cutaway ? "ON" : "OFF"); };
document.getElementById("btnTime").onclick = () => { night = !night; scene.background = new THREE.Color(night ? 0x090d1f : 0x93c5fd); sun.intensity = night ? 0.28 : 1.85; hemi.intensity = night ? 0.35 : 1.25; lamps.forEach((l) => l.intensity = night ? 26 : 0); };

let last = performance.now();
(function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const dist = camera.position.distanceTo(controls.target);
  walls.forEach((w) => { const fade = cutaway && dist < 19 && w.position.z > controls.target.z - 2; w.material.opacity += ((fade ? 0.14 : 0.92) - w.material.opacity) * 0.12; });
  const d = target.clone().sub(sim.position);
  if (d.length() > 0.1) { sim.position.addScaledVector(d.normalize(), Math.min(d.length(), 4.5 * dt)); sim.rotation.y = Math.atan2(d.x, d.z); sim.userData.legL.rotation.x = Math.sin(now * 0.012) * 0.5; sim.userData.legR.rotation.x = -Math.sin(now * 0.012) * 0.5; }
  if (sim.userData.plumbob) sim.userData.plumbob.rotation.y += 0.05;
  state.hunger = Math.max(10, state.hunger - dt * 0.35); state.energy = Math.max(10, state.energy - dt * 0.25);
  sync(); controls.update(); renderer.render(scene, camera);
})(last); sync();
