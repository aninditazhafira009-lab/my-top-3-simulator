import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { KEYS, getPlayerName, loadState, saveState, toast, audio } from "./audio-engine.js";

const DAY_MENUS = {
  1: { story: "Day 1: Pembukaan Warteg Sumber Saya Manusia!", items: ["Nasi", "Ayam Goreng", "Ayam Bakar", "Sayur Sop", "Nutrisari Jeruk", "Es Teh Manis", "Pop Ice Coklat"] },
  2: { story: "Day 2: Jam sibuk warga & mahasiswa.", items: ["Nasi", "Telur Dadar", "Tempe Orek", "Tahu Balado", "Nutrisari Jeruk", "Kopi Susu", "Es Teh Manis"] },
  3: { story: "Day 3: Hujan turun, kuah hangat laris.", items: ["Nasi", "Soto Ayam", "Perkedel", "Sambal", "Kopi Susu", "Nutrisari Jeruk", "Es Teh Manis"] },
  4: { story: "Day 4: Hari gajian, lauk daging diburu.", items: ["Nasi", "Rendang", "Urap Sayur", "Kerupuk", "Pop Ice Coklat", "Es Teh Manis", "Nutrisari Jeruk"] },
  5: { story: "Day 5: Keluarga mampir bungkus.", items: ["Nasi", "Ayam Bakar", "Tempe Orek", "Sayur Sop", "Es Teh Manis", "Pop Ice Coklat", "Kopi Susu"] },
  6: { story: "Day 6: Akhir pekan santai.", items: ["Nasi", "Ayam Goreng", "Rendang", "Sambal", "Nutrisari Jeruk", "Kopi Susu", "Es Teh Manis"] },
  7: { story: "Day 7: Festival penutup minggu!", items: ["Nasi", "Ayam Bakar", "Rendang", "Sayur Sop", "Pop Ice Coklat", "Nutrisari Jeruk", "Kopi Susu"] }
};
const NAMES = ["Bu Ratna", "Mas Bagas", "Mbak Citra", "Pak Hendra", "Nadia", "Raka", "Tania", "Bima"];

const scene = new THREE.Scene(); scene.background = new THREE.Color(0xf8d5a3); scene.fog = new THREE.FogExp2(0xf8d5a3, 0.011);
const camera = new THREE.PerspectiveCamera(46, innerWidth / innerHeight, 0.2, 260); camera.position.set(13.5, 8.8, 15.5);
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
document.getElementById("stage3d").appendChild(renderer.domElement);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.target.set(0, 1.5, 0);
addEventListener("resize", () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

scene.add(new THREE.HemisphereLight(0xfffbeb, 0x7c2d12, 1.3));
const sun = new THREE.DirectionalLight(0xffedd5, 2.1); sun.position.set(16, 26, 14); sun.castShadow = true; scene.add(sun);

// Warung berlapis (bukan balok polos)
const ground = new THREE.Mesh(new THREE.BoxGeometry(44, 0.5, 36), new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.85 })); ground.position.y = -0.25; ground.receiveShadow = true; scene.add(ground);
const floor = new THREE.Mesh(new THREE.BoxGeometry(20, 0.4, 15), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.35 })); floor.position.set(0, 0.05, 0); floor.receiveShadow = true; scene.add(floor);
const backWall = new THREE.Mesh(new THREE.BoxGeometry(19, 4.8, 0.4), new THREE.MeshStandardMaterial({ color: 0x9a3412 })); backWall.position.set(0, 2.4, -7.2); scene.add(backWall);
const canopy = new THREE.Mesh(new THREE.BoxGeometry(21, 0.35, 6.2), new THREE.MeshStandardMaterial({ color: 0xe11d48 })); canopy.position.set(0, 4.6, 5.2); canopy.rotation.x = 0.14; scene.add(canopy);
const counter = new THREE.Mesh(new THREE.BoxGeometry(10.6, 1.15, 1.6), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.5 })); counter.position.set(0, 0.65, 0.8); counter.castShadow = true; scene.add(counter);
const glassCase = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.2, 0.9), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.32, roughness: 0.1 })); glassCase.position.set(-0.5, 1.8, 0.95); scene.add(glassCase);
for (const x of [-6.5, 6.5]) {
  const tbl = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 2.2), new THREE.MeshStandardMaterial({ color: 0x92400e })); tbl.position.set(x, 0.55, 5.4); scene.add(tbl);
}

const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.72, 0.22, 24), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.2 })); pan.position.set(-4.5, 1.25, -3.2); scene.add(pan);
const fryMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.45 });
const fryMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.45, 8, 12), fryMat); fryMesh.position.set(-4.5, 1.45, -3.2); fryMesh.visible = false; scene.add(fryMesh);
const trayGroup = new THREE.Group(); trayGroup.position.set(0, 1.32, 0.8); scene.add(trayGroup);

// Partikel asap goreng
const sCount = 40, sPos = new Float32Array(sCount * 3);
const smoke = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(sPos, 3)), new THREE.PointsMaterial({ color: 0xffffff, size: 0.35, transparent: true, opacity: 0.6 }));
scene.add(smoke);

function makePerson(shirt, jacketColor = null, label = "") {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.62, 6, 12), new THREE.MeshStandardMaterial({ color: jacketColor || shirt })); body.position.y = 1.32;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 18), new THREE.MeshStandardMaterial({ color: 0xf1c27d })); head.position.y = 2.18;
  g.add(body, head);
  if (jacketColor) {
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.43, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.65), new THREE.MeshStandardMaterial({ color: jacketColor, roughness: 0.3 }));
    helm.position.y = 2.24; g.add(helm);
  }
  if (label) {
    const cv = document.createElement("canvas"); cv.width = 240; cv.height = 56; const cx = cv.getContext("2d");
    cx.fillStyle = "rgba(15,23,42,0.85)"; cx.fillRect(4, 6, 232, 44); cx.fillStyle = "#fde047"; cx.font = "bold 20px sans-serif"; cx.textAlign = "center"; cx.fillText(label, 120, 36);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true })); sp.scale.set(2.4, 0.56, 1); sp.position.y = 3.0; g.add(sp);
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g;
}

const chef = makePerson(0xffffff, null, getPlayerName()); chef.position.set(-1.5, 0.25, -1.6); scene.add(chef);
const crowdGroup = new THREE.Group(); scene.add(crowdGroup);
const ojolGroup = new THREE.Group(); scene.add(ojolGroup);

let st = loadState(KEYS.warteg, { day: 1, money: 250000, rating: 5.0 });
let mode = "bungkus", tray = [], queue = [], activeIdx = 0, chopCount = 0, flipped = false, poured = false, frying = false, cookPct = 0, flipAnim = 0;
let ojolOrders = [];

function getMenu() { return DAY_MENUS[((st.day - 1) % 7) + 1]; }
function makeCustomer() {
  const m = getMenu();
  const want = ["Nasi", m.items[1 + Math.floor(Math.random() * 2)], m.items[4 + Math.floor(Math.random() * 3)]];
  return { name: NAMES[Math.floor(Math.random() * NAMES.length)], shirt: [0x2563eb, 0x16a34a, 0x9333ea, 0xe11d48, 0x0ea5e9][Math.floor(Math.random() * 5)], want, dine: Math.random() < 0.5, price: 25000, eating: 0 };
}
function rebuildScenePeople() {
  while (crowdGroup.children.length) crowdGroup.remove(crowdGroup.children[0]);
  queue.forEach((c, i) => {
    const mesh = makePerson(c.shirt, null, c.name);
    if (c.eating > 0) mesh.position.set(i % 2 ? 6.5 : -6.5, 0.25, 5.4);
    else { mesh.position.set(-3.2 + i * 2.1, 0.25, 3.3 + (i === activeIdx ? 0 : 1.3)); mesh.rotation.y = Math.PI; }
    crowdGroup.add(mesh);
  });
  while (ojolGroup.children.length) ojolGroup.remove(ojolGroup.children[0]);
  ojolOrders.forEach((o, i) => {
    const drv = makePerson(0x16a34a, o.app === "GrabFood" ? 0x16a34a : 0xf97316, o.app);
    drv.position.set(-8.5 + i * 2.4, 0.25, 9.6); ojolGroup.add(drv);
  });
}
function rebuildTray3D() {
  while (trayGroup.children.length) trayGroup.remove(trayGroup.children[0]);
  if (tray.length) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(mode === "bungkus" ? 2.5 : 2.9, mode === "bungkus" ? 0.26 : 0.08, 1.1), new THREE.MeshStandardMaterial({ color: mode === "bungkus" ? 0xfef3c7 : 0xe2e8f0 }));
    trayGroup.add(base);
  }
  tray.forEach((it, i) => {
    const drink = /nutrisari|teh|kopi|pop ice/i.test(it);
    const col = /nutrisari/i.test(it) ? 0xf97316 : /pop ice/i.test(it) ? 0x7e22ce : /kopi/i.test(it) ? 0x3b1d0e : it === "Nasi" ? 0xffffff : 0xd97706;
    const m = new THREE.Mesh(drink ? new THREE.CylinderGeometry(0.22, 0.16, 0.58, 14) : new THREE.BoxGeometry(0.46, 0.2, 0.46), new THREE.MeshStandardMaterial({ color: col }));
    m.position.set(-0.95 + (i % 5) * 0.48, drink ? 0.36 : 0.2, (i < 5 ? -0.15 : 0.18));
    trayGroup.add(m);
  });
  document.getElementById("trayTxt").textContent = "[" + mode.toUpperCase() + "] " + (tray.length ? tray.join(" + ") : "Kosong");
}
function renderOjol() {
  const el = document.getElementById("ojolList"); el.innerHTML = ojolOrders.length ? "" : "<div style='font-size:12px;opacity:.7'>Belum ada driver menunggu.</div>";
  ojolOrders.forEach((o, i) => {
    const div = document.createElement("div"); div.style.cssText = "background:#020617;padding:8px;border-radius:10px;margin-bottom:6px;font-size:12px;";
    div.innerHTML = "<b>" + o.app + "</b> • " + o.items.join(" + ") + "<br/>";
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "btn active"; btn.textContent = "Serahkan ke Driver";
    btn.onclick = () => { audio.coin(); ojolOrders.splice(i, 1); st.money += o.fee; saveState(KEYS.warteg, st); rebuildScenePeople(); renderOjol(); syncHud(); toast("Pesanan " + o.app + " diserahkan!"); };
    div.appendChild(btn); el.appendChild(div);
  });
}
function syncHud() {
  const m = getMenu();
  document.getElementById("hDay").textContent = "Day " + st.day + "/7";
  document.getElementById("hMoney").textContent = "Rp " + Number(st.money).toLocaleString("id-ID");
  document.getElementById("hRating").textContent = "⭐ " + Number(st.rating).toFixed(1);
  document.getElementById("storyTxt").textContent = m.story;
  const chips = document.getElementById("menuChips"); chips.innerHTML = "";
  m.items.forEach((it) => { const b = document.createElement("button"); b.type = "button"; b.className = "chip-btn"; b.textContent = "+ " + it; b.onclick = () => { audio.click(); tray.push(it); rebuildTray3D(); }; chips.appendChild(b); });
  const c = queue[activeIdx];
  document.getElementById("custHud").textContent = c ? c.name + " (" + (c.dine ? "Makan di tempat" : "Bungkus") + ") pesan: " + c.want.join(" + ") + " • Rp " + c.price.toLocaleString("id-ID") : "Antrean kosong";
}

function doFlip() { if (cookPct < 38) return document.getElementById("cookLog").textContent = "Tunggu wajan lebih panas dulu!"; flipped = true; flipAnim = 1; audio.sizzle(); document.getElementById("cookLog").textContent = "Dibalik! Angkat pas zona hijau (60–85%)."; }
document.getElementById("openCook").onclick = () => { chopCount = 0; flipped = false; poured = false; frying = false; cookPct = 0; fryMesh.visible = false; document.getElementById("cookStep").textContent = "1. Potong bahan (5x)"; document.getElementById("cookLog").textContent = ""; document.getElementById("cookModal").classList.add("open"); };
document.getElementById("closeCook").onclick = () => { document.getElementById("cookModal").classList.remove("open"); frying = false; };
document.getElementById("bChop").onclick = () => { audio.chop(); chopCount = Math.min(5, chopCount + 1); cookPct = chopCount * 10; document.getElementById("cookStep").textContent = chopCount >= 5 ? "2. Goreng & Balik [Spasi]" : "1. Potong " + chopCount + "/5"; if (chopCount >= 5) { frying = true; fryMesh.visible = true; } };
document.getElementById("bFlip").onclick = doFlip;
document.getElementById("bPour").onclick = () => { const s = document.getElementById("sachetSel").value; tray.push(s); poured = true; rebuildTray3D(); audio.click(); document.getElementById("cookLog").textContent = "Sachet " + s + " disobek & dituang ke gelas es!"; };
document.getElementById("bDone").onclick = () => {
  const dish = document.getElementById("dishSel").value;
  tray.push(dish); rebuildTray3D(); frying = false; fryMesh.visible = false;
  document.getElementById("cookModal").classList.remove("open");
  toast(cookPct >= 60 && cookPct <= 85 && flipped ? "Matang sempurna! " + dish : dish + " diangkat");
};
addEventListener("keydown", (e) => { if (e.code === "Space" && document.getElementById("cookModal").classList.contains("open")) { e.preventDefault(); doFlip(); } });

function finishPay(method) {
  const c = queue[activeIdx]; if (!c) return;
  const paid = Number(document.getElementById("cashPaid").value || c.price);
  if (method === "cash" && paid < c.price) return toast("Uang cash kurang!");
  const chg = method === "cash" ? paid - c.price : 0;
  const ok = c.want.every((w) => tray.includes(w));
  st.money += c.price;
  st.rating = ok ? Math.min(5, Number((st.rating + 0.1).toFixed(1))) : Math.max(1, Number((st.rating - 0.2).toFixed(1)));
  saveState(KEYS.warteg, st); audio.coin();
  document.getElementById("reviewTxt").textContent = ok ? c.name + ': "Enak! ' + (method === "cash" ? "Kembalian Rp " + chg.toLocaleString("id-ID") : "QRIS OK") + '" ⭐⭐⭐⭐⭐' : c.name + ': "Ada yang kurang." ⭐⭐';
  tray = []; rebuildTray3D();
  if (c.dine) { c.eating = 5.5; queue.push(makeCustomer()); }
  else { queue.splice(activeIdx, 1); queue.push(makeCustomer()); activeIdx = 0; }
  rebuildScenePeople(); syncHud();
}

document.getElementById("mPack").onclick = () => { mode = "bungkus"; rebuildTray3D(); };
document.getElementById("mDine").onclick = () => { mode = "dine"; rebuildTray3D(); };
document.getElementById("payCash").onclick = () => finishPay("cash");
document.getElementById("payQris").onclick = () => finishPay("qris");
document.getElementById("togDrawer").onclick = () => document.getElementById("drawer").classList.toggle("open");
document.getElementById("nextDay").onclick = () => { st.day = (st.day % 7) + 1; saveState(KEYS.warteg, st); syncHud(); toast("Masuk Day " + st.day); };

queue = [makeCustomer(), makeCustomer(), makeCustomer(), makeCustomer()];
ojolOrders = [
  { app: "GrabFood", items: ["Nasi", "Ayam Goreng", "Nutrisari Jeruk"], fee: 34000 },
  { app: "Sopifut", items: ["Nasi", "Ayam Bakar", "Es Teh Manis"], fee: 32000 }
];
rebuildScenePeople(); rebuildTray3D(); renderOjol(); syncHud();

let last = performance.now();
(function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (frying) {
    cookPct = Math.min(100, cookPct + dt * 13);
    pan.position.x = -4.5 + Math.sin(now * 0.03) * 0.08; fryMesh.position.x = pan.position.x;
    fryMat.color.setHSL(0.09 - (cookPct / 100) * 0.07, 0.85, 0.56 - (cookPct / 100) * 0.34);
    for (let i = 0; i < sCount; i++) {
      sPos[i * 3 + 1] += dt * 1.9;
      if (sPos[i * 3 + 1] > 4.2 || sPos[i * 3 + 1] < 1.4) { sPos[i * 3] = pan.position.x + (Math.random() - 0.5) * 0.9; sPos[i * 3 + 1] = 1.5; sPos[i * 3 + 2] = -3.2 + (Math.random() - 0.5) * 0.9; }
    }
    smoke.geometry.attributes.position.needsUpdate = true;
  }
  if (flipAnim > 0) { flipAnim = Math.max(0, flipAnim - dt * 2.5); fryMesh.rotation.x += dt * 16; fryMesh.position.y = 1.45 + Math.sin(flipAnim * Math.PI) * 0.65; }
  document.getElementById("cookBar").style.width = cookPct + "%";
  document.getElementById("cookPct").textContent = Math.round(cookPct) + "%";
  controls.update(); renderer.render(scene, camera);
})(last);
