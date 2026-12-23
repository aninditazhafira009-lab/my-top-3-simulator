import { initCloud, loadGame, saveGame, resetGame, getPlayerName } from "./supabase.js";
import { installErrorBanner, createAnimeCharacter } from "./three-models.js";
installErrorBanner("Sims 3D");
const THREE = window.THREE;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x2b1d2e);
const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.2, 160);
camera.position.set(12, 11, 13); camera.lookAt(0, 1, 0);
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true;
document.getElementById("stage3d").appendChild(renderer.domElement);
addEventListener("resize", () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });
scene.add(new THREE.HemisphereLight(0xffe4e6, 0x312e81, 1.15));
const lamp = new THREE.PointLight(0xfde68a, 16, 26); lamp.position.set(2, 6, 1); lamp.castShadow = true; scene.add(lamp);
const floor = new THREE.Mesh(new THREE.BoxGeometry(14, 0.4, 14), new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.72 })); floor.position.y = -0.2; floor.receiveShadow = true; scene.add(floor);
const rug = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.06, 32), new THREE.MeshStandardMaterial({ color: 0x881337 })); rug.position.y = 0.03; scene.add(rug);

let state = { day: 1, money: 5000000, mode: "move", furniture: [{ type: "sofa", x: -2.2, z: -1.6 }, { type: "table", x: 1.8, z: -2.2 }, { type: "plant", x: -4.6, z: 3.6 }, { type: "tv", x: -4.8, z: -1.4 }] };
const propMeshes = [];
function buildProp(f) {
  const g = new THREE.Group();
  if (f.type === "sofa") { const b = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.85, 1.1), new THREE.MeshStandardMaterial({ color: 0x1d4ed8 })); b.position.y = 0.42; g.add(b); }
  else if (f.type === "table") { const t = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 1.4), new THREE.MeshStandardMaterial({ color: 0x92400e })); t.position.y = 0.85; g.add(t); }
  else if (f.type === "tv") { const s = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.4, 2.4), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1 })); s.position.y = 1.4; g.add(s); }
  else { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.65, 12), new THREE.MeshStandardMaterial({ color: 0xc2410c })); p.position.y = 0.32; const l = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), new THREE.MeshStandardMaterial({ color: 0x22c55e })); l.position.y = 1.05; g.add(p, l); }
  g.position.set(f.x, 0, f.z); g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  scene.add(g); propMeshes.push(g);
}
state.furniture.forEach(buildProp);

const sims = [
  { mesh: createAnimeCharacter(THREE, { shirt: 0xf472b6, hair: 0x3b0764, accent: 0xfde047, plumbob: true }), target: new THREE.Vector3(0, 0, 1.4) },
  { mesh: createAnimeCharacter(THREE, { shirt: 0x38bdf8, hair: 0x0f172a, accent: 0x34d399 }), target: new THREE.Vector3(2.4, 0, 0.6) },
  { mesh: createAnimeCharacter(THREE, { shirt: 0xfbbf24, hair: 0x7c2d12, accent: 0xfb7185 }), target: new THREE.Vector3(-1.4, 0, 2.6) }
];
sims.forEach((s) => scene.add(s.mesh));

document.querySelectorAll("[data-item]").forEach((b) => b.onclick = () => { document.querySelectorAll("[data-item]").forEach((x) => x.classList.remove("active")); b.classList.add("active"); state.mode = b.dataset.item; });
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
renderer.domElement.addEventListener("pointerdown", async (e) => {
  if (e.button !== 0) return;
  ptr.x = (e.clientX / innerWidth) * 2 - 1; ptr.y = -(e.clientY / innerHeight) * 2 + 1;
  ray.setFromCamera(ptr, camera); const hit = new THREE.Vector3();
  if (!ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit)) return;
  const x = Math.max(-5.5, Math.min(5.5, hit.x)), z = Math.max(-5.5, Math.min(5.5, hit.z));
  if (state.mode === "move") sims[0].target.set(x, 0, z);
  else if (state.money >= 250000) {
    state.money -= 250000; const f = { type: state.mode, x, z }; state.furniture.push(f); buildProp(f);
    document.getElementById("hudMoney").textContent = "Rp " + state.money.toLocaleString("id-ID");
    await saveGame("sims", { day_number: state.day, money: state.money, state: { furniture: state.furniture } });
  }
});
document.getElementById("btnChat").onclick = () => { sims[0].mesh.position.y = 0.45; sims[1].mesh.position.y = 0.45; setTimeout(() => { sims[0].mesh.position.y = 0; sims[1].mesh.position.y = 0; }, 500); };
document.getElementById("btnReset").onclick = async () => { await resetGame("sims"); location.reload(); };

let t = 0;
function animate() {
  requestAnimationFrame(animate); t += 0.04;
  sims.forEach((s, i) => {
    const d = s.target.clone().sub(s.mesh.position);
    if (d.length() > 0.08) { s.mesh.position.addScaledVector(d.normalize(), 0.09); s.mesh.rotation.y = Math.atan2(d.x, d.z); s.mesh.userData.legL.rotation.x = Math.sin(t * 3 + i) * 0.45; s.mesh.userData.legR.rotation.x = -Math.sin(t * 3 + i) * 0.45; }
    if (s.mesh.userData.plumbob) { s.mesh.userData.plumbob.rotation.y += 0.05; s.mesh.userData.plumbob.position.y = 2.95 + Math.sin(t * 1.4) * 0.14; }
  });
  renderer.render(scene, camera);
}
document.getElementById("hudMoney").textContent = "Rp " + state.money.toLocaleString("id-ID"); animate();
initCloud().then(() => loadGame("sims")).then((s) => { if (s) { state.money = s.money ?? 5000000; document.getElementById("hudMoney").textContent = "Rp " + state.money.toLocaleString("id-ID"); } }).catch(() => {});
