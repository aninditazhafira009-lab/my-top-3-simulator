import { KEYS, getPlayerName, setPlayerName, getTheme, setTheme, loadState, toast } from "./audio-engine.js";
const THREE = window.THREE;

function applyTheme(t) {
  document.body.classList.remove("theme-sunset", "theme-midnight");
  if (t) document.body.classList.add(t);
  setTheme(t);
  document.querySelectorAll("[data-theme]").forEach((b) => b.classList.toggle("active", b.dataset.theme === t));
}
applyTheme(getTheme());
document.querySelectorAll("[data-theme]").forEach((b) => b.onclick = () => { applyTheme(b.dataset.theme); toast("Tema aktif"); });

const nameInp = document.getElementById("playerName");
const greet = document.getElementById("greetBadge");
nameInp.value = getPlayerName();
greet.textContent = "✨ Halo, " + getPlayerName();
document.getElementById("saveName").onclick = () => { setPlayerName(nameInp.value); greet.textContent = "✨ Halo, " + getPlayerName(); toast("Nama disimpan!"); };

const w = loadState(KEYS.warteg, { day: 1, money: 250000, rating: 5.0 });
const s = loadState(KEYS.sims, { day: 1, relationship: 50 });
const d = loadState(KEYS.dragon, { realm: "air", creature: "Naga Api", score: 0 });
document.getElementById("metaW").textContent = "Day " + w.day + "/7 • Rp " + Number(w.money).toLocaleString("id-ID");
document.getElementById("metaS").textContent = "Day " + s.day + " • Relasi " + Math.round(s.relationship) + "%";
document.getElementById("metaD").textContent = String(d.realm).toUpperCase() + " • Skor " + d.score;

function preview(id, fn) {
  const cv = document.getElementById(id); if (!cv || !THREE) return;
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(44, (cv.clientWidth || 350) / 215, 0.1, 100);
  const tick = fn(sc, cam);
  const resize = () => { cam.aspect = (cv.clientWidth || 350) / (cv.clientHeight || 215); cam.updateProjectionMatrix(); r.setSize(cv.clientWidth || 350, cv.clientHeight || 215, false); };
  resize(); addEventListener("resize", resize);
  const clk = new THREE.Clock();
  (function loop() { requestAnimationFrame(loop); tick(clk.getElapsedTime()); r.render(sc, cam); })();
}

preview("pvW", (sc, cam) => {
  sc.background = new THREE.Color(0xf7c586); cam.position.set(7.5, 5.5, 8.2); cam.lookAt(0, 1.2, 0);
  sc.add(new THREE.HemisphereLight(0xfffbeb, 0x7c2d12, 1.3), new THREE.DirectionalLight(0xffedd5, 1.8));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.2, 4), new THREE.MeshStandardMaterial({ color: 0xb91c1c })); roof.position.y = 3.2; roof.rotation.y = Math.PI / 4;
  const pan = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.25, 12, 24), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.6, roughness: 0.25 })); pan.rotation.x = Math.PI / 2; pan.position.y = 0.8;
  sc.add(roof, pan);
  return (t) => { pan.rotation.z = t * 1.4; roof.rotation.y = Math.PI / 4 + Math.sin(t * 0.6) * 0.25; };
});
preview("pvS", (sc, cam) => {
  sc.background = new THREE.Color(0x7dd3fc); cam.position.set(8, 6, 8.5); cam.lookAt(0, 1.1, 0);
  sc.add(new THREE.HemisphereLight(0xffffff, 0x1e293b, 1.3));
  const house = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.4, 3.6), new THREE.MeshStandardMaterial({ color: 0xf8fafc })); house.position.y = 1.2;
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a })); gem.position.y = 3.6;
  sc.add(house, gem);
  return (t) => { gem.rotation.y = t * 2.4; gem.position.y = 3.6 + Math.sin(t * 3) * 0.28; };
});
preview("pvD", (sc, cam) => {
  sc.background = new THREE.Color(0x0b1d3a); cam.position.set(0, 3.5, 10.5); cam.lookAt(0, 1, 0);
  sc.add(new THREE.HemisphereLight(0x7dd3fc, 0x0f172a, 1.4));
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.75, 3.4, 8, 12), new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.35, roughness: 0.25 })); body.rotation.x = Math.PI / 2;
  const wL = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.14, 2), new THREE.MeshStandardMaterial({ color: 0xf472b6 })); wL.position.set(-2.7, 0.4, 0);
  const wR = wL.clone(); wR.position.x = 2.7;
  const g = new THREE.Group(); g.add(body, wL, wR); sc.add(g);
  return (t) => { g.position.y = 1 + Math.sin(t * 2.2) * 0.5; const f = Math.sin(t * 6) * 0.55; wL.rotation.z = f; wR.rotation.z = -f; };
});
