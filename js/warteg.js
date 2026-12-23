import * as THREE from "three";
import { initSession, persistSave, applyTheme, showToast } from "./supabase-save.js";
import { makeStage, texturesPack, makeFoodMesh, makeParticles, updateSmokeParticles } from "./engine3d.js";

const DAY_MENUS = {
  1: { story: "Hari 1: Pembukaan Warteg Sumber Saya Manusia. Warga sekitar lapar berat!", items: ["Nasi", "Ayam Bakar", "Ayam Goreng", "Sayur Sop", "Es Teh Manis", "Nutrisari Jeruk", "Pop Ice Coklat"] },
  2: { story: "Hari 2: Jam sibuk pekerja proyek & mahasiswa.", items: ["Nasi", "Telur Dadar", "Tempe Orek", "Tahu Balado", "Es Jeruk", "Marimas Mangga", "Kopi Susu"] },
  3: { story: "Hari 3: Musim hujan, kuah hangat jadi incaran.", items: ["Nasi", "Soto Ayam", "Perkedel", "Sambal Terasi", "Teh Hangat", "Jasjus Anggur", "Nutrisari Lemon"] },
  4: { story: "Hari 4: Hari gajian, lauk daging mulai dicari.", items: ["Nasi", "Rendang", "Urap Sayur", "Kerupuk", "Es Campur", "Pop Ice Taro", "Es Teh"] },
  5: { story: "Hari 5: Rombongan keluarga mampir bungkus.", items: ["Nasi", "Ikan Bakar", "Tumis Kangkung", "Tempe Mendoan", "Es Kelapa", "Marimas Jeruk", "Nutrisari Milky"] },
  6: { story: "Hari 6: Akhir pekan santai di warung.", items: ["Nasi", "Bebek Goreng", "Lalab Sambal", "Sayur Lodeh", "Es Teh Manis", "Jasjus Melon", "Pop Ice Stroberi"] },
  7: { story: "Hari 7: Festival kuliner penutup minggu!", items: ["Nasi", "Ayam Bakar", "Rendang", "Sayur Sop", "Es Campur", "Nutrisari Jeruk", "Kopi Susu"] }
};
const NAMES = ["Bu Ratna", "Mas Bagas", "Mbak Citra", "Pak Hendra", "Dina", "Rizky"];

const sess = await initSession();
let st = sess.data;
applyTheme(st.ui_theme);

const tex = texturesPack();
const { scene, camera, renderer, controls } = makeStage(document.getElementById("stage"), { sky: 0xf7d7a8, camPos: [9.5, 6.2, 11.5], target: [0, 1.3, 0] });

const floor = new THREE.Mesh(new THREE.BoxGeometry(22, 0.35, 16), new THREE.MeshStandardMaterial({ map: tex.tile, roughness: 0.35 }));
floor.position.y = -0.17; floor.receiveShadow = true; scene.add(floor);
const backWall = new THREE.Mesh(new THREE.BoxGeometry(16, 4.4, 0.35), new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.7 }));
backWall.position.set(0, 2.2, -5.8); scene.add(backWall);
const counter = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.15, 1.45), new THREE.MeshStandardMaterial({ map: tex.wood, roughness: 0.5 }));
counter.position.set(0, 0.58, 0.8); counter.castShadow = true; scene.add(counter);

const stoveTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.95, 1.5), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.25 }));
stoveTop.position.set(-4.2, 0.48, -2.6); scene.add(stoveTop);
const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.72, 0.22, 28), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.88, roughness: 0.16 }));
pan.position.set(-4.2, 1.05, -2.6); pan.castShadow = true; scene.add(pan);
const oil = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.04, 24), new THREE.MeshPhysicalMaterial({ color: 0xfbbf24, roughness: 0.08, transmission: 0.35 }));
oil.position.set(-4.2, 1.13, -2.6); scene.add(oil);

const fryMat = new THREE.MeshStandardMaterial({ map: tex.crispy, color: 0xf3e8d2, roughness: 0.55 });
const fryFood = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.45, 8, 14), fryMat);
fryFood.rotation.z = Math.PI / 2.2; fryFood.position.set(-4.2, 1.28, -2.6); fryFood.visible = false; scene.add(fryFood);

const smokeSys = makeParticles(scene, 56, 0xf8fafc, 0.28);
const trayGroup = new THREE.Group(); trayGroup.position.set(0, 1.22, 0.8); scene.add(trayGroup);

function makePerson(shirt, apron = null) {
  const g = new THREE.Group();
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.62, 6, 12), new THREE.MeshStandardMaterial({ color: shirt, roughness: 0.5 })); torso.position.y = 1.32;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 20), new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.5 })); head.position.y = 2.18;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.39, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.4 })); hair.position.set(0, 2.26, -0.05);
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.48, 4, 8), new THREE.MeshStandardMaterial({ color: 0xf1c27d })); armL.position.set(-0.46, 1.4, 0);
  const armR = armL.clone(); armR.position.x = 0.46;
  const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.64, 4, 8), new THREE.MeshStandardMaterial({ color: 0x1e293b })); legL.position.set(-0.18, 0.44, 0);
  const legR = legL.clone(); legR.position.x = 0.18;
  g.add(torso, head, hair, armL, armR, legL, legR);
  if (apron) { const ap = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.82, 0.4), new THREE.MeshStandardMaterial({ color: apron })); ap.position.set(0, 1.24, 0.14); g.add(ap); }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData = { armL, armR, legL, legR, walk: 0 };
  return g;
}

const chef = makePerson(0xffffff, 0xea580c); chef.position.set(-1.5, 0, -1.2); scene.add(chef);
let custMesh = makePerson(0x2563eb); custMesh.position.set(0, 0, 3.2); custMesh.rotation.y = Math.PI; scene.add(custMesh);

let tray = [], mode = "bungkus", cookPct = 0, fryingActive = false, flipAnim = 0, customer = null, onlineOrders = [];
let mamaStage = "chop", chopCount = 0, flipped = false;
const keys = {};
addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;
  if (e.code === "Space") {
    if (document.getElementById("mamaModal").classList.contains("open")) { e.preventDefault(); doFlip(); }
    else if (fryFood.visible) { flipAnim = 1; toast("Aduk wajan!"); }
  }
});
addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });

function getDayMenu() { return DAY_MENUS[((st.warteg_day - 1) % 7) + 1]; }
function rebuildTray3D() {
  while (trayGroup.children.length) trayGroup.remove(trayGroup.children[0]);
  if (tray.length) {
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(mode === "bungkus" ? 2.4 : 2.8, mode === "bungkus" ? 0.25 : 0.08, 1.05),
      new THREE.MeshStandardMaterial({ color: mode === "bungkus" ? 0xfef3c7 : 0xe2e8f0, roughness: 0.45 })
    );
    trayGroup.add(base);
  }
  tray.forEach((name, i) => {
    const m = makeFoodMesh(name, tex);
    m.position.set(-0.95 + (i % 5) * 0.48, 0.14, (i < 5 ? -0.16 : 0.18));
    trayGroup.add(m);
  });
  document.getElementById("trayTxt").textContent = `[${mode.toUpperCase()}] ${tray.length ? tray.join(" + ") : "Kosong"}`;
}

function spawnCustomer() {
  scene.remove(custMesh);
  const pool = getDayMenu().items;
  const want = ["Nasi", pool[1 + Math.floor(Math.random() * 2)], pool[4 + Math.floor(Math.random() * 3)]];
  const custMode = Math.random() < 0.5 ? "dine" : "bungkus";
  customer = { name: NAMES[Math.floor(Math.random() * NAMES.length)], want, custMode, price: 26000, eating: 0 };
  custMesh = makePerson([0x2563eb, 0x16a34a, 0x9333ea, 0xe11d48][Math.floor(Math.random() * 4)]);
  custMesh.position.set(0, 0, 3.2); custMesh.rotation.y = Math.PI; scene.add(custMesh);
  document.getElementById("custBox").textContent = `${customer.name} (${custMode === "dine" ? "Makan di tempat" : "Bungkus"}) pesan: ${want.join(" + ")}`;
}

function spawnOnline() {
  const pool = getDayMenu().items;
  const app = Math.random() < 0.5 ? "GrabFood" : "Sopifut";
  onlineOrders.push({ app, items: ["Nasi", pool[1], pool[5]], fee: 32000 });
  renderOnline();
}
function renderOnline() {
  document.getElementById("hpCount").textContent = onlineOrders.length;
  const el = document.getElementById("hpList"); el.innerHTML = onlineOrders.length ? "" : "<div style='opacity:.7'>Belum ada pesanan.</div>";
  onlineOrders.forEach((o, i) => {
    const div = document.createElement("div"); div.className = "order-item";
    div.innerHTML = `<b>${o.app}</b> ? ${o.items.join(" + ")}<br/>`;
    const btn = document.createElement("button"); btn.className = "btn primary"; btn.textContent = "Kirim";
    btn.onclick = async () => { onlineOrders.splice(i, 1); renderOnline(); st.warteg_cash += o.fee; st = (await persistSave({ warteg_cash: st.warteg_cash })).data; syncHud(); showToast(`${o.app} +Rp ${o.fee.toLocaleString("id-ID")}`); };
    div.appendChild(btn); el.appendChild(div);
  });
}

function renderMenu() {
  const d = getDayMenu(); document.getElementById("storyTxt").textContent = d.story;
  const wrap = document.getElementById("menuChips"); wrap.innerHTML = "";
  d.items.forEach((it) => { const b = document.createElement("button"); b.className = "chip-btn"; b.textContent = "+ " + it; b.onclick = () => { tray.push(it); rebuildTray3D(); }; wrap.appendChild(b); });
}
function syncHud() {
  document.getElementById("hDay").textContent = `Day ${st.warteg_day}/7`;
  document.getElementById("hCash").textContent = "Rp " + Number(st.warteg_cash).toLocaleString("id-ID");
  document.getElementById("hRating").textContent = "? " + Number(st.warteg_rating).toFixed(1);
}

// Cooking Mama loop
function resetMama() { mamaStage = "chop"; chopCount = 0; flipped = false; cookPct = 0; fryingActive = false; document.getElementById("mamaStepTxt").textContent = "Tahap 1/3: Tekan Potong 5x!"; document.getElementById("mamaFeedback").textContent = ""; }
function doFlip() {
  if (cookPct < 45) { document.getElementById("mamaFeedback").textContent = "Belum cukup panas untuk dibalik!"; return; }
  flipped = true; flipAnim = 1; document.getElementById("mamaFeedback").textContent = "Sip! Sisi matang merata. Angkat pas di zona hijau (62?86%)!";
}
document.getElementById("openMama").onclick = () => { resetMama(); document.getElementById("mamaModal").classList.add("open"); };
document.getElementById("closeMama").onclick = () => { document.getElementById("mamaModal").classList.remove("open"); fryingActive = false; };
document.getElementById("mamaChop").onclick = () => {
  chopCount = Math.min(5, chopCount + 1);
  cookPct = chopCount * 10;
  document.getElementById("mamaFeedback").textContent = `Potong ${chopCount}/5 ? ${chopCount >= 5 ? "Lanjut tekan Balik/Aduk saat masuk zona hijau!" : "Terus potong..."}`;
  if (chopCount >= 5) { fryingActive = true; fryFood.visible = true; }
};
document.getElementById("mamaFlip").onclick = doFlip;
document.getElementById("mamaPlate").onclick = () => {
  const dish = document.getElementById("mamaDish").value;
  const inSweet = cookPct >= 62 && cookPct <= 86;
  tray.push(dish); rebuildTray3D();
  fryingActive = false; fryFood.visible = false;
  document.getElementById("mamaModal").classList.remove("open");
  showToast(inSweet && flipped ? `Sempurna! ${dish} masuk nampan` : `${dish} diangkat (${inSweet ? "belum dibalik" : "kurang pas matang"})`);
};

async function pay(method) {
  if (!customer) return;
  const ok = customer.want.every((w) => tray.includes(w));
  const paid = Number(document.getElementById("cashPaid").value || customer.price);
  if (method === "cash" && paid < customer.price) return showToast("Uang cash kurang!");
  const chg = method === "cash" ? paid - customer.price : 0;
  if (ok) {
    st.warteg_cash += customer.price; st.warteg_rating = Math.min(5, Number((st.warteg_rating + 0.1).toFixed(1)));
    document.getElementById("reviewBox").textContent = `${customer.name}: "Mantap! ${method === "cash" ? "Kembalian Rp " + chg.toLocaleString("id-ID") : "QRIS OK"}." ?????`;
  } else {
    st.warteg_rating = Math.max(1, Number((st.warteg_rating - 0.2).toFixed(1)));
    document.getElementById("reviewBox").textContent = `${customer.name}: "Pesanan belum lengkap." ??`;
  }
  tray = []; rebuildTray3D();
  st = (await persistSave({ warteg_cash: st.warteg_cash, warteg_rating: st.warteg_rating })).data; syncHud();
  if (customer.custMode === "dine") { customer.eating = 4.5; custMesh.position.set(5.2, 0, 4.8); } else spawnCustomer();
}

document.getElementById("btnPack").onclick = () => { mode = "bungkus"; rebuildTray3D(); };
document.getElementById("btnDine").onclick = () => { mode = "dine"; rebuildTray3D(); };
document.getElementById("payCash").onclick = () => pay("cash");
document.getElementById("payQris").onclick = () => pay("qris");
document.getElementById("togDapur").onclick = () => { document.getElementById("dapurDrawer").classList.toggle("hidden"); document.getElementById("hpDrawer").classList.add("hidden"); };
document.getElementById("togHp").onclick = () => { document.getElementById("hpDrawer").classList.toggle("hidden"); document.getElementById("dapurDrawer").classList.add("hidden"); };
document.getElementById("nextDay").onclick = async () => { st.warteg_day = (st.warteg_day % 7) + 1; st = (await persistSave({ warteg_day: st.warteg_day })).data; syncHud(); renderMenu(); spawnCustomer(); };

renderMenu(); syncHud(); rebuildTray3D(); spawnCustomer(); spawnOnline();

let last = performance.now();
(function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;

  const f = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0);
  const s = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
  if (f || s) {
    chef.position.x = Math.max(-8, Math.min(8, chef.position.x + s * 6.5 * dt));
    chef.position.z = Math.max(-4.5, Math.min(1.8, chef.position.z - f * 6.5 * dt));
    chef.rotation.y = Math.atan2(s, -f);
    chef.userData.walk += dt * 11;
  } else chef.userData.walk = 0;
  chef.userData.legL.rotation.x = Math.sin(chef.userData.walk) * 0.6;
  chef.userData.legR.rotation.x = -Math.sin(chef.userData.walk) * 0.6;

  if (fryingActive) {
    cookPct = Math.min(100, cookPct + dt * 13);
    pan.position.x = -4.2 + Math.sin(now * 0.035) * 0.08;
    oil.position.x = pan.position.x;
    fryFood.position.x = pan.position.x;
    const c = new THREE.Color().setHSL(0.08 - (cookPct / 100) * 0.06, 0.85, 0.56 - (cookPct / 100) * 0.34);
    fryMat.color.copy(c);
    document.getElementById("mamaBar").style.width = cookPct + "%";
    document.getElementById("mamaPct").textContent = Math.round(cookPct) + "%";
  } else {
    pan.position.x = -4.2; oil.position.x = -4.2;
    document.getElementById("mamaBar").style.width = cookPct + "%";
    document.getElementById("mamaPct").textContent = Math.round(cookPct) + "%";
  }
  if (flipAnim > 0) { flipAnim = Math.max(0, flipAnim - dt * 2.5); fryFood.rotation.x += dt * 18; fryFood.position.y = 1.28 + Math.sin(flipAnim * Math.PI) * 0.7; }
  updateSmokeParticles(smokeSys, new THREE.Vector3(pan.position.x, 1.25, -2.6), dt, fryingActive);

  if (customer && customer.eating > 0) { customer.eating -= dt; custMesh.rotation.y = Math.sin(now * 0.008) * 0.35; if (customer.eating <= 0) spawnCustomer(); }
  controls.update();
  renderer.render(scene, camera);
})(last);
