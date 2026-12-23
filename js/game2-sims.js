import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { audio, KEYS, pixelRatio, getQuality, loadState, saveState, toast } from "./audio-engine.js";
import { makeWoodTexture, makeRugTexture, createDetailedHuman } from "./procedural-textures.js";

const scene = new THREE.Scene(); scene.background = new THREE.Color(0x93c5fd);
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.2, 240);
camera.position.set(16, 13, 18);
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(pixelRatio()); renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = getQuality() === "high";
document.getElementById("stage3d").appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.target.set(0, 2, 0);
addEventListener("resize", () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

const hemi = new THREE.HemisphereLight(0xfffbeb, 0x1e293b, 1.2); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff7ed, 1.8); sun.position.set(18, 26, 14); sun.castShadow = true; scene.add(sun);

const lawn = new THREE.Mesh(new THREE.BoxGeometry(34, 0.5, 30), new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.92 })); lawn.position.y = -0.25; lawn.receiveShadow = true; scene.add(lawn);
const driveway = new THREE.Mesh(new THREE.BoxGeometry(6, 0.08, 12), new THREE.MeshStandardMaterial({ color: 0x334155 })); driveway.position.set(9.5, 0.04, 8.5); scene.add(driveway);
const car = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.3, 4.4), new THREE.MeshStandardMaterial({ color: 0xe11d48, metalness: 0.4, roughness: 0.3 })); car.position.set(9.5, 0.72, 9.5); scene.add(car);

const wood = makeWoodTexture(THREE, "#a16207", "#713f12");
const f1 = new THREE.Mesh(new THREE.BoxGeometry(14, 0.3, 11), new THREE.MeshStandardMaterial({ map: wood })); f1.position.set(-1.5, 0.15, 0); f1.receiveShadow = true;
const f2 = new THREE.Mesh(new THREE.BoxGeometry(14, 0.3, 11), new THREE.MeshStandardMaterial({ map: wood })); f2.position.set(-1.5, 3.8, 0); f2.receiveShadow = true;
const rug = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.8), new THREE.MeshStandardMaterial({ map: makeRugTexture(THREE) })); rug.rotation.x = -Math.PI / 2; rug.position.set(-2.5, 0.32, 1.2);
const sofa = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 1.15), new THREE.MeshStandardMaterial({ color: 0x1d4ed8 })); sofa.position.set(-2.5, 0.75, -0.5);
const island = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.0, 1.4), new THREE.MeshStandardMaterial({ color: 0xf8fafc })); island.position.set(2.4, 0.8, -1.8);
const bed = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.7, 3.2), new THREE.MeshStandardMaterial({ color: 0xf472b6 })); bed.position.set(-3.2, 4.3, -1.4);
const tub = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.75, 2.4), new THREE.MeshStandardMaterial({ color: 0xe0f2fe })); tub.position.set(2.6, 4.3, 2.2);
scene.add(f1, f2, rug, sofa, island, bed, tub);

const gardenLamps = [];
for (const [x, z] of [[-10, 10], [3, 11], [-10, -8]]) {
  const lamp = new THREE.PointLight(0xfde68a, 0, 14); lamp.position.set(x, 2.6, z);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 2.5, 8), new THREE.MeshStandardMaterial({ color: 0x0f172a })); post.position.set(x, 1.25, z);
  scene.add(lamp, post); gardenLamps.push(lamp);
}

const cutawayWalls = [];
for (const [x, y, z, w, h, d] of [[-1.5, 2, 5.4, 14, 3.8, 0.25], [5.4, 2, 0, 0.25, 3.8, 11], [-1.5, 5.7, 5.4, 14, 3.6, 0.25]]) {
  const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.92 }));
  wall.position.set(x, y, z); scene.add(wall); cutawayWalls.push(wall);
}

let state = loadState(KEYS.sims, { day: 1, money: 5000000, relationship: 50, hunger: 80, energy: 85, hygiene: 90, social: 75 });
let cutaway = true, night = false;
const sim = createDetailedHuman(THREE, { shirt: 0xf472b6, plumbob: true }); sim.position.set(-1.5, 0.3, 1.4); scene.add(sim);
const neighbor = createDetailedHuman(THREE, { shirt: 0x38bdf8, hair: 0x0f172a }); neighbor.position.set(1.2, 0.3, 2.2); scene.add(neighbor);
let simTarget = sim.position.clone();

function syncHUD() {
  document.getElementById("sDay").textContent = "Hari " + state.day;
  document.getElementById("sMoney").textContent = "Rp " + Number(state.money).toLocaleString("id-ID");
  document.getElementById("sRel").textContent = "Relasi " + Math.round(state.relationship) + "%";
  document.getElementById("nHunger").style.width = state.hunger + "%";
  document.getElementById("nEnergy").style.width = state.energy + "%";
  document.getElementById("nHygiene").style.width = state.hygiene + "%";
  document.getElementById("nSocial").style.width = state.social + "%";
}

const pie = document.getElementById("pieMenu");
pie.querySelectorAll("[data-act]").forEach((btn) => btn.onclick = () => {
  audio.click();
  const act = btn.dataset.act;
  const delta = act === "argue" ? -12 : act === "praise" ? 10 : 6;
  state.relationship = Math.max(0, Math.min(100, state.relationship + delta));
  state.social = Math.min(100, state.social + (act === "argue" ? -5 : 12));
  saveState(KEYS.sims, state); syncHUD(); pie.classList.remove("open"); toast("Interaksi: " + act.toUpperCase());
});

const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
renderer.domElement.addEventListener("pointerdown", (e) => {
  if (e.button !== 0) return;
  ptr.x = (e.clientX / innerWidth) * 2 - 1; ptr.y = -(e.clientY / innerHeight) * 2 + 1;
  ray.setFromCamera(ptr, camera);
  if (ray.intersectObject(neighbor, true).length) {
    pie.style.left = e.clientX + "px"; pie.style.top = e.clientY + "px"; pie.classList.add("open"); return;
  }
  pie.classList.remove("open");
  const hit = new THREE.Vector3();
  if (ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.3), hit)) {
    simTarget.set(Math.max(-7, Math.min(4, hit.x)), 0.3, Math.max(-4, Math.min(4.5, hit.z)));
    audio.step();
  }
});

document.getElementById("btnCutaway").onclick = (e) => { cutaway = !cutaway; e.target.textContent = "🧱 Cutaway: " + (cutaway ? "ON" : "OFF"); audio.click(); };
document.getElementById("btnCycleTime").onclick = () => {
  night = !night; audio.click();
  scene.background = new THREE.Color(night ? 0x090d1f : 0x93c5fd);
  sun.intensity = night ? 0.25 : 1.8; hemi.intensity = night ? 0.35 : 1.2;
  gardenLamps.forEach((l) => l.intensity = night ? 24 : 0);
};

let last = performance.now();
(function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const dist = camera.position.distanceTo(controls.target);
  cutawayWalls.forEach((w) => {
    const inside = cutaway && dist < 17 && w.position.z > controls.target.z - 2;
    w.material.opacity += ((inside ? 0.14 : 0.92) - w.material.opacity) * 0.12;
  });
  const d = simTarget.clone().sub(sim.position);
  if (d.length() > 0.12) { sim.position.addScaledVector(d.normalize(), Math.min(d.length(), 4.5 * dt)); sim.rotation.y = Math.atan2(d.x, d.z); sim.userData.legL.rotation.x = Math.sin(now * 0.012) * 0.5; sim.userData.legR.rotation.x = -Math.sin(now * 0.012) * 0.5; }
  if (sim.userData.plumbob) sim.userData.plumbob.rotation.y += 0.05;
  state.hunger = Math.max(10, state.hunger - dt * 0.45);
  state.energy = Math.max(10, state.energy - dt * 0.35);
  syncHUD(); controls.update(); renderer.render(scene, camera);
})(last);
syncHUD();
