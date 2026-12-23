import { KEYS, getPlayerName, setPlayerName, getTheme, setTheme, loadState, toast, syncCloud, makeAnimeCharacter, animateAnimeWalk } from "./audio-engine.js";
const THREE = window.THREE;

function applyTheme(t) {
  document.body.classList.remove("theme-sunset", "theme-midnight");
  if (t) document.body.classList.add(t);
  setTheme(t);
  document.querySelectorAll("[data-theme]").forEach((b) => b.classList.toggle("active", b.dataset.theme === t));
}
applyTheme(getTheme());
document.querySelectorAll("[data-theme]").forEach((b) => b.onclick = () => { applyTheme(b.dataset.theme); toast("Tema aktif"); syncCloud("hub", { theme: b.dataset.theme }); });

const inp = document.getElementById("playerName"), badge = document.getElementById("greetBadge");
inp.value = getPlayerName();
badge.textContent = "🍓 Halo, " + getPlayerName();
document.getElementById("saveName").onclick = () => { setPlayerName(inp.value); badge.textContent = "🍓 Halo, " + getPlayerName(); toast("Nama disimpan!"); syncCloud("hub", { name: getPlayerName() }); };
document.getElementById("resetSave").onclick = () => { if (!confirm("Reset progres lokal?")) return; Object.values(KEYS).forEach((k) => localStorage.removeItem(k)); location.reload(); };

const w = loadState(KEYS.warteg, { day: 1, money: 250000, rating: 5.0 });
const s = loadState(KEYS.sims, { day: 1, relationship: 50 });
const d = loadState(KEYS.dragon, { realm: "air", score: 0 });
document.getElementById("metaW").textContent = "Day " + w.day + "/7 • Rp " + Number(w.money).toLocaleString("id-ID") + " • ⭐ " + Number(w.rating).toFixed(1);
document.getElementById("metaS").textContent = "Day " + s.day + " • Relasi " + Math.round(s.relationship) + "%";
document.getElementById("metaD").textContent = String(d.realm).toUpperCase() + " • Skor " + d.score;

function preview(id, fn) {
  const cv = document.getElementById(id); if (!cv || !THREE) return;
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(44, (cv.clientWidth || 350) / 220, 0.1, 100);
  const tick = fn(sc, cam);
  const rs = () => { cam.aspect = (cv.clientWidth || 350) / (cv.clientHeight || 220); cam.updateProjectionMatrix(); r.setSize(cv.clientWidth || 350, cv.clientHeight || 220, false); };
  rs(); addEventListener("resize", rs);
  const clk = new THREE.Clock();
  (function loop() { requestAnimationFrame(loop); tick(clk.getElapsedTime()); r.render(sc, cam); })();
}

preview("pvW", (sc, cam) => {
  sc.background = new THREE.Color(0xfde68a); cam.position.set(0, 2.4, 7.2); cam.lookAt(0, 1.4, 0);
  sc.add(new THREE.HemisphereLight(0xfffbeb, 0x9a3412, 1.5), new THREE.DirectionalLight(0xffedd5, 1.6));
  const chef = makeAnimeCharacter({ shirt: 0xffffff, hair: 0xe11d48, apron: 0xf97316, scale: 1.05 });
  chef.position.set(0, 0, 0); sc.add(chef);
  return (t) => animateAnimeWalk(chef, 0.45, t);
});
preview("pvS", (sc, cam) => {
  sc.background = new THREE.Color(0xbae6fd); cam.position.set(0, 2.4, 7.2); cam.lookAt(0, 1.4, 0);
  sc.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.5));
  const girl = makeAnimeCharacter({ shirt: 0xf472b6, hair: 0x38bdf8, scale: 1.05 });
  girl.position.set(0, 0, 0); sc.add(girl);
  return (t) => animateAnimeWalk(girl, 0.35, t);
});
preview("pvD", (sc, cam) => {
  sc.background = new THREE.Color(0x0f172a); cam.position.set(0, 3.4, 10.5); cam.lookAt(0, 1, 0);
  sc.add(new THREE.HemisphereLight(0x7dd3fc, 0x0f172a, 1.5));
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.75, 3.2, 8, 12), new THREE.MeshToonMaterial({ color: 0x38bdf8 })); b.rotation.x = Math.PI / 2;
  const wL = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.14, 2), new THREE.MeshToonMaterial({ color: 0xf472b6 })); wL.position.set(-2.7, 0.4, 0);
  const wR = wL.clone(); wR.position.x = 2.7;
  const g = new THREE.Group(); g.add(b, wL, wR); sc.add(g);
  return (t) => { g.position.y = 1 + Math.sin(t * 2.2) * 0.5; const f = Math.sin(t * 6) * 0.55; wL.rotation.z = f; wR.rotation.z = -f; };
});
