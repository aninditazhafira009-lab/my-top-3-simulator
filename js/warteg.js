import * as THREE from "three";
import { initSession, persistSave, applyTheme, showToast } from "./supabase-save.js";
import { makeStage, makeStylizedPerson, bindCharacterController } from "./engine3d.js";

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

const { scene, camera, renderer, controls } = makeStage(document.getElementById("stage"), { sky: 0xfbd38d, camPos: [13, 9.5, 15], target: [0, 1.4, 0] });
const floor = new THREE.Mesh(new THREE.BoxGeometry(24, 0.4, 18), new THREE.MeshStandardMaterial({ color: 0xd6b485, roughness: 0.75 }));
floor.position.y = -0.2; floor.receiveShadow = true; scene.add(floor);
const counter = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.2, 1.6), new THREE.MeshStandardMaterial({ color: 0x78350f }));
counter.position.set(0, 0.6, 0.8); counter.castShadow = true; scene.add(counter);
const stove = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.1, 1.4), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6 }));
stove.position.set(-4.2, 0.55, -2.5); scene.add(stove);
const seatTable = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.9, 2.2), new THREE.MeshStandardMaterial({ color: 0x92400e }));
seatTable.position.set(5.5, 0.45, 5.2); scene.add(seatTable);

const chef = makeStylizedPerson({ shirt: 0xffffff, apron: 0xea580c, name: st.player_name });
chef.position.set(0, 0, -1.6); scene.add(chef);
const moveChef = bindCharacterController(chef, controls, { speed: 7.5, bounds: 11 });

let tray = [], mode = "bungkus", cookPct = 0, customer = null, custMesh = null, onlineOrders = [];

function getDayMenu() { return DAY_MENUS[((st.warteg_day - 1) % 7) + 1]; }
function updateCarried3D() {
  const slot = chef.userData.carrySlot;
  while (slot.children.length) slot.remove(slot.children[0]);
  if (!tray.length) return;
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, mode === "bungkus" ? 0.35 : 0.16, 0.55),
    new THREE.MeshStandardMaterial({ color: mode === "bungkus" ? 0xfef3c7 : 0xf8fafc })
  );
  slot.add(box);
}

function spawnCustomer() {
  if (custMesh) scene.remove(custMesh);
  const pool = getDayMenu().items;
  const food = pool[Math.floor(Math.random() * 3)];
  const drink = pool[4 + Math.floor(Math.random() * 3)];
  const want = ["Nasi", food, drink];
  const custMode = Math.random() < 0.5 ? "dine" : "bungkus";
  customer = { name: NAMES[Math.floor(Math.random() * NAMES.length)], want, custMode, price: 24000 + Math.floor(Math.random() * 3) * 4000, eating: 0 };
  custMesh = makeStylizedPerson({ shirt: [0x2563eb, 0x16a34a, 0x9333ea, 0xe11d48][Math.floor(Math.random() * 4)], name: customer.name });
  custMesh.position.set(0, 0, 3.3); custMesh.rotation.y = Math.PI; scene.add(custMesh);
  document.getElementById("custBox").textContent = `${customer.name} (${custMode === "dine" ? "Makan di tempat" : "Bungkus"}) pesan: ${want.join(" + ")} ? Rp ${customer.price.toLocaleString("id-ID")}`;
}

function spawnOnlineOrder() {
  const pool = getDayMenu().items;
  const app = Math.random() < 0.5 ? "GrabFood" : "Sopifut";
  onlineOrders.push({ id: Date.now(), app, items: ["Nasi", pool[1], pool[5]], fee: 32000 });
  renderOnline();
}
function renderOnline() {
  document.getElementById("hpCount").textContent = onlineOrders.length;
  const el = document.getElementById("hpList");
  el.innerHTML = onlineOrders.length ? "" : "<div style='opacity:.7'>Belum ada pesanan masuk.</div>";
  onlineOrders.forEach((o, i) => {
    const div = document.createElement("div"); div.className = "order-item";
    div.innerHTML = `<b>${o.app}</b> ? ${o.items.join(" + ")} (Rp ${o.fee.toLocaleString("id-ID")})<br/>`;
    const btn = document.createElement("button"); btn.className = "btn primary"; btn.textContent = "Kirim Pesanan";
    btn.onclick = async () => {
      onlineOrders.splice(i, 1); renderOnline();
      st.warteg_cash += o.fee;
      st = (await persistSave({ warteg_cash: st.warteg_cash })).data;
      syncHud(); showToast(`${o.app} terkirim +Rp ${o.fee.toLocaleString("id-ID")}`);
    };
    div.appendChild(btn); el.appendChild(div);
  });
}

function renderMenu() {
  const d = getDayMenu();
  document.getElementById("storyTxt").textContent = d.story;
  const wrap = document.getElementById("menuChips"); wrap.innerHTML = "";
  d.items.forEach((it) => {
    const b = document.createElement("button"); b.className = "chip-btn"; b.textContent = "+ " + it;
    b.onclick = () => { tray.push(it); updateCarried3D(); renderTray(); };
    wrap.appendChild(b);
  });
}
function renderTray() {
  document.getElementById("trayTxt").textContent = `[${mode.toUpperCase()}] ${tray.length ? tray.join(" + ") : "Kosong"}`;
}
function syncHud() {
  document.getElementById("hDay").textContent = `Day ${st.warteg_day}/7`;
  document.getElementById("hCash").textContent = "Rp " + Number(st.warteg_cash).toLocaleString("id-ID");
  document.getElementById("hRating").textContent = "? " + Number(st.warteg_rating).toFixed(1);
}

async function finishPayment(method) {
  if (!customer) return;
  const match = customer.want.every((w) => tray.includes(w));
  const paid = Number(document.getElementById("cashPaid").value || customer.price);
  if (method === "cash" && paid < customer.price) return showToast("Uang cash kurang dari total!");
  const change = method === "cash" ? paid - customer.price : 0;

  if (match && cookPct >= 60) {
    st.warteg_cash += customer.price;
    st.warteg_rating = Math.min(5, Number((st.warteg_rating + 0.1).toFixed(1)));
    document.getElementById("reviewBox").textContent = `${customer.name}: "Enak banget! ${method === "cash" ? "Kembalian Rp " + change.toLocaleString("id-ID") : "QRIS sukses"}." ?????`;
  } else {
    st.warteg_rating = Math.max(1, Number((st.warteg_rating - 0.2).toFixed(1)));
    document.getElementById("reviewBox").textContent = `${customer.name}: "Kurang sesuai pesanan / belum matang." ??`;
  }

  tray = []; cookPct = 0; updateCarried3D(); renderTray();
  document.getElementById("btnCook").textContent = "?? Masak (0%)";
  st = (await persistSave({ warteg_cash: st.warteg_cash, warteg_rating: st.warteg_rating })).data;
  syncHud();

  if (customer.custMode === "dine") {
    customer.eating = 4.5;
    custMesh.position.set(5.5, 0, 5.2);
    showToast(`${customer.name} sedang makan di tempat...`);
  } else {
    spawnCustomer();
  }
}

document.getElementById("btnCook").onclick = () => { cookPct = Math.min(100, cookPct + 25); document.getElementById("btnCook").textContent = `?? Masak (${cookPct}%)`; };
document.getElementById("btnPack").onclick = () => { mode = "bungkus"; updateCarried3D(); renderTray(); };
document.getElementById("btnDine").onclick = () => { mode = "dine"; updateCarried3D(); renderTray(); };
document.getElementById("payCash").onclick = () => finishPayment("cash");
document.getElementById("payQris").onclick = () => finishPayment("qris");
document.getElementById("togDapur").onclick = () => { document.getElementById("dapurDrawer").classList.toggle("hidden"); document.getElementById("hpDrawer").classList.add("hidden"); };
document.getElementById("togHp").onclick = () => { document.getElementById("hpDrawer").classList.toggle("hidden"); document.getElementById("dapurDrawer").classList.add("hidden"); };
document.getElementById("nextDay").onclick = async () => {
  st.warteg_day = (st.warteg_day % 7) + 1;
  st = (await persistSave({ warteg_day: st.warteg_day })).data;
  syncHud(); renderMenu(); spawnCustomer(); showToast("Masuk Day " + st.warteg_day);
};

renderMenu(); syncHud(); spawnCustomer(); spawnOnlineOrder();
setInterval(() => { if (onlineOrders.length < 4) spawnOnlineOrder(); }, 18000);

let last = performance.now();
(function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  moveChef(dt);
  if (customer && customer.eating > 0) {
    customer.eating -= dt;
    custMesh.rotation.y = Math.sin(now * 0.008) * 0.25;
    if (customer.eating <= 0) spawnCustomer();
  }
  renderer.render(scene, camera);
})(last);
