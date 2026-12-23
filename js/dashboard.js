import { audio, KEYS, getQuality, setQuality, pixelRatio, loadState } from "./audio-engine.js";
const THREE = window.THREE;

function hydrate() {
  const w = loadState(KEYS.warteg, { day: 1, money: 250000, rating: 5.0 });
  const s = loadState(KEYS.sims, { day: 1, money: 5000000, relationship: 50 });
  const d = loadState(KEYS.dragon, { realm: "air", creature: "Naga Night Fury", score: 0 });
  document.getElementById("wDay").textContent = "Hari " + w.day + "/7";
  document.getElementById("wMoney").textContent = "Rp " + Number(w.money).toLocaleString("id-ID");
  document.getElementById("wRating").textContent = "⭐ " + Number(w.rating).toFixed(1);
  document.getElementById("sDay").textContent = "Hari " + s.day;
  document.getElementById("sMoney").textContent = "Rp " + Number(s.money).toLocaleString("id-ID");
  document.getElementById("sRel").textContent = "Relasi " + Math.round(s.relationship) + "%";
  document.getElementById("dRealm").textContent = String(d.realm).toUpperCase();
  document.getElementById("dCreature").textContent = d.creature;
  document.getElementById("dScore").textContent = "Skor " + d.score;
}

function preview(id, setup) {
  const canvas = document.getElementById(id); if (!canvas || !THREE) return;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(pixelRatio());
  renderer.shadowMap.enabled = getQuality() === "high";
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, canvas.clientWidth / Math.max(1, canvas.clientHeight), 0.1, 120);
  const update = setup(scene, camera);
  const resize = () => { camera.aspect = (canvas.clientWidth || 360) / Math.max(1, canvas.clientHeight || 220); camera.updateProjectionMatrix(); renderer.setSize(canvas.clientWidth || 360, canvas.clientHeight || 220, false); };
  resize(); addEventListener("resize", resize);
  const clk = new THREE.Clock();
  (function loop() { requestAnimationFrame(loop); update(clk.getElapsedTime()); renderer.render(scene, camera); })();
}

hydrate();
preview("pWarteg", (scene, cam) => {
  cam.position.set(8.5, 7.2, 9.2); cam.lookAt(0, 1.2, 0);
  scene.add(new THREE.HemisphereLight(0xfff1d6, 0x3f6212, 1.2), new THREE.DirectionalLight(0xffedd5, 1.9));
  const floor = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.4, 7.2), new THREE.MeshStandardMaterial({ color: 0xcfa87c })); floor.position.y = -0.2;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.8, 2.2, 4), new THREE.MeshStandardMaterial({ color: 0xb91c1c })); roof.position.set(0, 4.3, -0.4); roof.rotation.y = Math.PI / 4;
  const fridge = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 1.2), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 })); fridge.position.set(-3.2, 1.2, -1.8);
  const steam = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 })); steam.position.set(1.2, 2.1, 0.4);
  scene.add(floor, roof, fridge, steam);
  return (t) => { steam.position.y = 2 + (t % 1.8) * 0.9; steam.scale.setScalar(0.7 + (t % 1.8) * 0.45); };
});
preview("pSims", (scene, cam) => {
  cam.position.set(9.5, 7.6, 10.5); cam.lookAt(0, 1.4, 0);
  scene.add(new THREE.HemisphereLight(0xfef3c7, 0x1e293b, 1.2), new THREE.DirectionalLight(0xfffbeb, 1.8));
  const lawn = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.4, 9.5), new THREE.MeshStandardMaterial({ color: 0x15803d })); lawn.position.y = -0.2;
  const house = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.2, 4.4), new THREE.MeshStandardMaterial({ color: 0xf1f5f9 })); house.position.y = 1.6;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.5, 2.1, 4), new THREE.MeshStandardMaterial({ color: 0x334155 })); roof.position.y = 4.2; roof.rotation.y = Math.PI / 4;
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a })); gem.position.set(0, 6.2, 0);
  scene.add(lawn, house, roof, gem);
  return (t) => { gem.rotation.y = t * 2.2; gem.position.y = 6.2 + Math.sin(t * 3) * 0.25; };
});
preview("pDragon", (scene, cam) => {
  scene.background = new THREE.Color(0x071224); cam.position.set(0, 4.2, 12.5); cam.lookAt(0, 1.2, 0);
  scene.add(new THREE.HemisphereLight(0x7dd3fc, 0x0f172a, 1.3));
  const glow = new THREE.PointLight(0x38bdf8, 25, 36); glow.position.set(0, 5, 4); scene.add(glow);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.85, 3.8, 8, 12), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.35 })); body.rotation.x = Math.PI / 2;
  const wL = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 2.3), new THREE.MeshStandardMaterial({ color: 0x1e293b, side: THREE.DoubleSide })); wL.position.set(-3.1, 0.4, 0.2);
  const wR = wL.clone(); wR.position.x = 3.1;
  const grp = new THREE.Group(); grp.add(body, wL, wR); scene.add(grp);
  return (t) => { grp.position.y = 1.2 + Math.sin(t * 2) * 0.6; const f = Math.sin(t * 5) * 0.55; wL.rotation.z = f; wR.rotation.z = -f; };
});

const qSel = document.getElementById("qualitySelect"); qSel.value = getQuality();
qSel.addEventListener("change", () => { audio.click(); setQuality(qSel.value); location.reload(); });
const muteBtn = document.getElementById("muteBtn");
const syncMute = () => { muteBtn.textContent = audio.muted ? "🔇 Audio Mati" : "🔊 Audio Aktif"; muteBtn.classList.toggle("active", !audio.muted); };
syncMute();
muteBtn.addEventListener("click", () => { audio.setMuted(!audio.muted); syncMute(); audio.click(); });
