import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { KEYS, getPlayerName, loadState, saveState, toast, audio } from "./audio-engine.js";

const DAY_MENUS = {
  1: { story: "Day 1: Pembukaan Warteg Sumber Saya Manusia!", items: ["Nasi", "Ayam Goreng", "Ayam Bakar", "Sayur Sop", "Nutrisari", "Es Teh", "Pop Ice"] },
  2: { story: "Day 2: Jam sibuk warga & mahasiswa.", items: ["Nasi", "Telur Dadar", "Tempe Orek", "Tahu Balado", "Nutrisari", "Es Jeruk", "Kopi Susu"] },
  3: { story: "Day 3: Hujan turun, kuah hangat diburu.", items: ["Nasi", "Soto Ayam", "Perkedel", "Sambal", "Teh Hangat", "Jasjus", "Nutrisari"] },
  4: { story: "Day 4: Hari gajian, lauk daging laris.", items: ["Nasi", "Rendang", "Urap Sayur", "Kerupuk", "Es Campur", "Pop Ice", "Es Teh"] },
  5: { story: "Day 5: Rombongan keluarga mampir bungkus.", items: ["Nasi", "Ikan Bakar", "Kangkung", "Mendoan", "Es Kelapa", "Marimas", "Nutrisari"] },
  6: { story: "Day 6: Akhir pekan santai di warung.", items: ["Nasi", "Bebek Goreng", "Sambal", "Lodeh", "Es Teh", "Jasjus", "Pop Ice"] },
  7: { story: "Day 7: Puncak festival kuliner minggu!", items: ["Nasi", "Ayam Bakar", "Rendang", "Sayur Sop", "Es Campur", "Nutrisari", "Kopi Susu"] }
};
const NAMES = ["Bu Ratna", "Mas Bagas", "Mbak Citra", "Pak Hendra", "Nadia", "Raka", "Tania", "Bima"];

const scene = new THREE.Scene(); scene.background = new THREE.Color(0xf6c58b); scene.fog = new THREE.FogExp2(0xf6c58b, 0.014);
const camera = new THREE.PerspectiveCamera(46, innerWidth / innerHeight, 0.2, 200); camera.position.set(12, 8.8, 13.5);
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.getElementById("stage3d").appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.target.set(0, 1.3, 0);
addEventListener("resize", () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

scene.add(new THREE.HemisphereLight(0xfffbeb, 0x7c2d12, 1.35));
const sun = new THREE.DirectionalLight(0xffedd5, 2.0); sun.position.set(14, 24, 12); sun.castShadow = true; scene.add(sun);

const floor = new THREE.Mesh(new THREE.BoxGeometry(24, 0.4, 18), new THREE.MeshStandardMaterial({ color: 0xf3e5ab, roughness: 0.5 })); floor.position.y = -0.2; floor.receiveShadow = true; scene.add(floor);
const counter = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.15, 1.5), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.55 })); counter.position.set(0, 0.58, 0.4); counter.castShadow = true; scene.add(counter);
const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.72, 0.22, 24), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.2 })); pan.position.set(-4.2, 1.15, -2.5); scene.add(pan);
const fryMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.45 });
const fryMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.45, 8, 12), fryMat); fryMesh.position.set(-4.2, 1.35, -2.5); fryMesh.visible = false; scene.add(fryMesh);
const trayGroup = new THREE.Group(); trayGroup.position.set(0, 1.24, 0.4); scene.add(trayGroup);

function makePerson(shirt, hair = 0x1e1b4b) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.62, 6, 12), new THREE.MeshStandardMaterial({ color: shirt })); body.position.y = 1.32;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 18), new THREE.MeshStandardMaterial({ color: 0xf1c27d })); head.position.y = 2.18;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.39, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), new THREE.MeshStandardMaterial({ color: hair })); cap.position.set(0, 2.26, -0.05);
  g.add(body, head, cap); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g;
}

const chef = makePerson(0xffffff, 0xea580c); chef.position.set(-1.6, 0, -1.3); scene.add(chef);
const queueGroup = new THREE.Group(); scene.add(queueGroup);

let st = loadState(KEYS.warteg, { day: 1, money: 250000, rating: 5.0 });
let mode = "bungkus", tray = [], queue = [], activeIdx = 0, chopCount = 0, flipped = false, frying = false, cookPct = 0, flipAnim = 0;

function getMenu() { return DAY_MENUS[((st.day - 1) % 7) + 1]; }
function makeCustomer() {
  const m = getMenu();
  const want = ["Nasi", m.items[1 + Math.floor(Math.random() * 2)], m.items[4 + Math.floor(Math.random() * 3)]];
  return { name: NAMES[Math.floor(Math.random() * NAMES.length)], shirt: [0x2563eb, 0x16a34a, 0x9333ea, 0xe11d48, 0x0ea5e9][Math.floor(Math.random() * 5)], want, dine: Math.random() < 0.5, price: 25000, eating: 0 };
}
function rebuildQueue3D() {
  while (queueGroup.children.length) queueGroup.remove(queueGroup.children[0]);
  queue.forEach((c, i) => {
    const mesh = makePerson(c.shirt);
    if (c.eating > 0) mesh.position.set(5.4, 0, 4.4);
    else { mesh.position.set(-2.4 + i * 1.9, 0, 3.2 + (i === activeIdx ? 0 : 1.1)); mesh.rotation.y = Math.PI; }
    queueGroup.add(mesh);
  });
  const strip = document.getElementById("queueStrip"); strip.innerHTML = "";
  queue.forEach((c, i) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "q-tag" + (i === activeIdx ? " active" : "");
    b.textContent = (i + 1) + ". " + c.name + (c.eating > 0 ? " (Makan)" : "");
    b.onclick = () => { activeIdx = i; rebuildQueue3D(); syncHud(); };
    strip.appendChild(b);
  });
}
function rebuildTray3D() {
  while (trayGroup.children.length) trayGroup.remove(trayGroup.children[0]);
  if (tray.length) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(mode === "bungkus" ? 2.4 : 2.8, mode === "bungkus" ? 0.25 : 0.08, 1.05), new THREE.MeshStandardMaterial({ color: mode === "bungkus" ? 0xfef3c7 : 0xe2e8f0 }));
    trayGroup.add(base);
  }
  tray.forEach((it, i) => {
    const drink = /nutrisari|teh|jeruk|kopi|campur|kelapa|pop ice|jasjus|marimas/i.test(it);
    const col = /nutrisari|jeruk|marimas/i.test(it) ? 0xf97316 : /pop ice|campur/i.test(it) ? 0xf472b6 : /kopi/i.test(it) ? 0x3b1d0e : it === "Nasi" ? 0xffffff : 0xd97706;
    const m = new THREE.Mesh(drink ? new THREE.CylinderGeometry(0.22, 0.16, 0.56, 14) : new THREE.BoxGeometry(0.45, 0.2, 0.45), new THREE.MeshStandardMaterial({ color: col }));
    m.position.set(-0.95 + (i % 5) * 0.48, drink ? 0.36 : 0.2, (i < 5 ? -0.15 : 0.18));
    trayGroup.add(m);
  });
  document.getElementById("trayTxt").textContent = "[" + mode.toUpperCase() + "] " + (tray.length ? tray.join(" + ") : "Kosong");
}
function syncHud() {
  const m = getMenu();
  document.getElementById("hDay").textContent = "Day " + st.day + "/7 • " + getPlayerName();
  document.getElementById("hMoney").textContent = "Rp " + Number(st.money).toLocaleString("id-ID");
  document.getElementById("hRating").textContent = "⭐ " + Number(st.rating).toFixed(1);
  document.getElementById("storyTxt").textContent = m.story;
  const chips = document.getElementById("menuChips"); chips.innerHTML = "";
  m.items.forEach((it) => { const b = document.createElement("button"); b.type = "button"; b.className = "chip-btn"; b.textContent = "+ " + it; b.onclick = () => { audio.click(); tray.push(it); rebuildTray3D(); }; chips.appendChild(b); });
  const c = queue[activeIdx];
  document.getElementById("activeCust").textContent = c ? c.name + " (" + (c.dine ? "Makan di tempat" : "Bungkus") + ") pesan: " + c.want.join(" + ") + " • Rp " + c.price.toLocaleString("id-ID") : "Antrean kosong";
}

function doFlip() { if (cookPct < 40) return document.getElementById("mamaLog").textContent = "Tunggu wajan lebih panas dulu!"; flipped = true; flipAnim = 1; audio.sizzle(); document.getElementById("mamaLog").textContent = "Sudah dibalik! Angkat pas zona hijau (60–85%)."; }
document.getElementById("openMama").onclick = () => { chopCount = 0; flipped = false; frying = false; cookPct = 0; fryMesh.visible = false; document.getElementById("mamaStep").textContent = "Tahap 1: Potong 5x"; document.getElementById("mamaLog").textContent = ""; document.getElementById("mamaModal").classList.add("open"); };
document.getElementById("closeMama").onclick = () => { document.getElementById("mamaModal").classList.remove("open"); frying = false; };
document.getElementById("bChop").onclick = () => { audio.chop(); chopCount = Math.min(5, chopCount + 1); cookPct = chopCount * 10; document.getElementById("mamaStep").textContent = chopCount >= 5 ? "Tahap 2: Goreng & Balik!" : "Tahap 1: Potong " + chopCount + "/5"; if (chopCount >= 5) { frying = true; fryMesh.visible = true; } };
document.getElementById("bFlip").onclick = doFlip;
document.getElementById("bPlate").onclick = () => {
  const dish = document.getElementById("mamaDish").value;
  const okSweet = cookPct >= 60 && cookPct <= 85;
  tray.push(dish); rebuildTray3D(); frying = false; fryMesh.visible = false;
  document.getElementById("mamaModal").classList.remove("open");
  toast(okSweet && flipped ? "Sempurna! " + dish + " siap saji" : dish + " diangkat");
};
addEventListener("keydown", (e) => { if (e.code === "Space" && document.getElementById("mamaModal").classList.contains("open")) { e.preventDefault(); doFlip(); } });

async function finishPay(method) {
  const c = queue[activeIdx]; if (!c) return;
  const paid = Number(document.getElementById("cashPaid").value || c.price);
  if (method === "cash" && paid < c.price) return toast("Uang cash kurang!");
  const chg = method === "cash" ? paid - c.price : 0;
  const match = c.want.every((w) => tray.includes(w));
  st.money += c.price;
  st.rating = match ? Math.min(5, Number((st.rating + 0.1).toFixed(1))) : Math.max(1, Number((st.rating - 0.2).toFixed(1)));
  saveState(KEYS.warteg, st);
  document.getElementById("reviewTxt").textContent = match ? c.name + ': "Enak banget! ' + (method === "cash" ? "Kembalian Rp " + chg.toLocaleString("id-ID") : "QRIS OK") + '" ⭐⭐⭐⭐⭐' : c.name + ': "Ada yang kurang." ⭐⭐';
  tray = []; rebuildTray3D();
  if (c.dine) { c.eating = 5.0; queue.push(makeCustomer()); }
  else { queue.splice(activeIdx, 1); queue.push(makeCustomer()); activeIdx = 0; }
  rebuildQueue3D(); syncHud();
}

document.getElementById("mPack").onclick = () => { mode = "bungkus"; rebuildTray3D(); };
document.getElementById("mDine").onclick = () => { mode = "dine"; rebuildTray3D(); };
document.getElementById("payCash").onclick = () => finishPay("cash");
document.getElementById("payQris").onclick = () => finishPay("qris");
document.getElementById("togDrawer").onclick = () => document.getElementById("drawer").classList.toggle("open");
document.getElementById("nextDay").onclick = () => { st.day = (st.day % 7) + 1; saveState(KEYS.warteg, st); syncHud(); toast("Masuk Day " + st.day); };

queue = [makeCustomer(), makeCustomer(), makeCustomer(), makeCustomer()];
rebuildQueue3D(); rebuildTray3D(); syncHud();

let last = performance.now();
(function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (frying) {
    cookPct = Math.min(100, cookPct + dt * 13);
    pan.position.x = -4.2 + Math.sin(now * 0.03) * 0.08; fryMesh.position.x = pan.position.x;
    fryMat.color.setHSL(0.09 - (cookPct / 100) * 0.07, 0.85, 0.56 - (cookPct / 100) * 0.34);
  }
  if (flipAnim > 0) { flipAnim = Math.max(0, flipAnim - dt * 2.5); fryMesh.rotation.x += dt * 16; fryMesh.position.y = 1.35 + Math.sin(flipAnim * Math.PI) * 0.65; }
  document.getElementById("mamaBar").style.width = cookPct + "%";
  document.getElementById("mamaPct").textContent = Math.round(cookPct) + "%";
  queue.forEach((c) => { if (c.eating > 0) { c.eating -= dt; if (c.eating <= 0) { const idx = queue.indexOf(c); if (idx > -1) { queue.splice(idx, 1); rebuildQueue3D(); syncHud(); } } } });
  controls.update(); renderer.render(scene, camera);
})(last);
