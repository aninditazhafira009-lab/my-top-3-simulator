import { audio, KEYS, getPlayerName, setPlayerName, getTheme, setTheme, loadState } from "./audio-engine.js";
const THREE = window.THREE;

function applyTheme(t) {
  document.body.classList.remove("theme-sunset", "theme-arcade");
  if (t) document.body.classList.add(t);
  setTheme(t);
  document.querySelectorAll("[data-theme]").forEach((b) => b.classList.toggle("active", b.dataset.theme === t));
}
applyTheme(getTheme());
document.querySelectorAll("[data-theme]").forEach((b) => b.onclick = () => { audio.click(); applyTheme(b.dataset.theme); });

const nameInput = document.getElementById("playerName");
const greeting = document.getElementById("playerGreeting");
nameInput.value = getPlayerName();
greeting.textContent = "Halo, " + getPlayerName() + "!";
document.getElementById("saveName").onclick = () => {
  audio.click();
  setPlayerName(nameInput.value);
  greeting.textContent = "Halo, " + getPlayerName() + "!";
};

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

function preview(id, fn) {
  const c = document.getElementById(id); if (!c || !THREE) return;
  const r = new THREE.WebGLRenderer({ canvas: c, antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, (c.clientWidth || 360) / 225, 0.1, 120);
  const tick = fn(scene, cam);
  const resize = () => { cam.aspect = (c.clientWidth || 360) / (c.clientHeight || 225); cam.updateProjectionMatrix(); r.setSize(c.clientWidth || 360, c.clientHeight || 225, false); };
  resize(); addEventListener("resize", resize);
  const clk = new THREE.Clock();
  (function loop() { requestAnimationFrame(loop); tick(clk.getElapsedTime()); r.render(scene, cam); })();
}

preview("pWarteg", (sc, cam) => {
  sc.background = new THREE.Color(0xf4b172); cam.position.set(8.5, 6.8, 9); cam.lookAt(0, 1.3, 0);
  sc.add(new THREE.HemisphereLight(0xfff1d6, 0x3f6212, 1.2), new THREE.DirectionalLight(0xffedd5, 1.8));
  const base = new THREE.Mesh(new THREE.BoxGeometry(9, 0.4, 7), new THREE.MeshStandardMaterial({ color: 0xcfa87c })); base.position.y = -0.2;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.5, 2.2, 4), new THREE.MeshStandardMaterial({ color: 0xb91c1c })); roof.position.set(0, 4.3, -0.4); roof.rotation.y = Math.PI / 4;
  const fridge = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 1.2), new THREE.MeshStandardMaterial({ color: 0xdc2626 })); fridge.position.set(-3.1, 1.2, -1.7);
  sc.add(base, roof, fridge);
  return (t) => { sc.rotation.y = Math.sin(t * 0.4) * 0.22; };
});
preview("pSims", (sc, cam) => {
  sc.background = new THREE.Color(0x93c5fd); cam.position.set(9.5, 7.6, 10.5); cam.lookAt(0, 1.5, 0);
  sc.add(new THREE.HemisphereLight(0xfef3c7, 0x1e293b, 1.2), new THREE.DirectionalLight(0xfffbeb, 1.8));
  const lawn = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.4, 9.5), new THREE.MeshStandardMaterial({ color: 0x15803d })); lawn.position.y = -0.2;
  const house = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.2, 4.4), new THREE.MeshStandardMaterial({ color: 0xf8fafc })); house.position.y = 1.6;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.5, 2.1, 4), new THREE.MeshStandardMaterial({ color: 0x334155 })); roof.position.y = 4.2; roof.rotation.y = Math.PI / 4;
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a })); gem.position.set(0, 6.2, 0);
  sc.add(lawn, house, roof, gem);
  return (t) => { gem.rotation.y = t * 2.2; gem.position.y = 6.2 + Math.sin(t * 3) * 0.25; };
});
preview("pDragon", (sc, cam) => {
  sc.background = new THREE.Color(0x0b1d3a); cam.position.set(0, 4.2, 12.5); cam.lookAt(0, 1.2, 0);
  sc.add(new THREE.HemisphereLight(0x7dd3fc, 0x0f172a, 1.3));
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.85, 3.8, 8, 12), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.35, roughness: 0.3 })); body.rotation.x = Math.PI / 2;
  const wL = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 2.3), new THREE.MeshStandardMaterial({ color: 0x1e293b, side: THREE.DoubleSide })); wL.position.set(-3.1, 0.4, 0.2);
  const wR = wL.clone(); wR.position.x = 3.1;
  const g = new THREE.Group(); g.add(body, wL, wR); sc.add(g);
  return (t) => { g.position.y = 1.2 + Math.sin(t * 2) * 0.55; const f = Math.sin(t * 5) * 0.55; wL.rotation.z = f; wR.rotation.z = -f; };
});
