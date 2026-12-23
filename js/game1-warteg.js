import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { audio, KEYS, getPlayerName, loadState, saveState, toast } from "./audio-engine.js";
import { makeWoodTexture, makeBambooTexture, createHuman3D, createMenuItem3D } from "./procedural-textures.js";

const DAYS = {
  1: { title: "Hari 1: Telur Dadar & Tempe Orek", parts: ["Nasi", "Telur Dadar", "Tempe Orek", "Sambal", "Nutrisari"] },
  2: { title: "Hari 2: Ayam Goreng & Sayur Asem", parts: ["Nasi", "Ayam Goreng", "Sayur Asem", "Sambal", "Nutrisari"] },
  3: { title: "Hari 3: Ikan Balado & Es Jeruk", parts: ["Nasi", "Ikan Balado", "Tempe Orek", "Sambal", "Es Jeruk"] },
  4: { title: "Hari 4: Empal Gepuk & Es Teh", parts: ["Nasi", "Empal Gepuk", "Sayur Asem", "Sambal", "Es Teh"] },
  5: { title: "Hari 5: Cumi Hitam & Es Campur", parts: ["Nasi", "Cumi Hitam", "Sambal", "Nutrisari", "Es Campur"] },
  6: { title: "Hari 6: Bebek Kremes & Es Teh", parts: ["Nasi", "Bebek Kremes", "Sambal", "Es Teh", "Nutrisari"] },
  7: { title: "Hari 7: Rendang, Soto Betawi & Es Campur", parts: ["Nasi", "Rendang", "Soto Betawi", "Sambal", "Es Campur"] }
};
const CUST_NAMES = ["Pak Darto", "Bu Sari", "Raka", "Nadia", "Bima", "Tania"];

const scene = new THREE.Scene(); scene.background = new THREE.Color(0xf5b87a); scene.fog = new THREE.FogExp2(0xf5b87a, 0.015);
const camera = new THREE.PerspectiveCamera(44, innerWidth / innerHeight, 0.2, 180); camera.position.set(13.5, 10.5, 14.5);
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true;
document.getElementById("stage3d").appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.target.set(0, 1.4, 0);
addEventListener("resize", () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

scene.add(new THREE.HemisphereLight(0xfff4d6, 0x3f6212, 1.25));
const sun = new THREE.DirectionalLight(0xffedd5, 1.9); sun.position.set(14, 22, 10); sun.castShadow = true; scene.add(sun);

const woodTex = makeWoodTexture(THREE); const bambooTex = makeBambooTexture(THREE);
const plaza = new THREE.Mesh(new THREE.BoxGeometry(28, 0.5, 22), new THREE.MeshStandardMaterial({ color: 0x475569 })); plaza.position.y = -0.25; plaza.receiveShadow = true; scene.add(plaza);
const floor = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.22, 7.6), new THREE.MeshStandardMaterial({ map: woodTex })); floor.position.set(0, 0.11, -1.6); floor.receiveShadow = true; scene.add(floor);
const backWall = new THREE.Mesh(new THREE.BoxGeometry(11.5, 3.8, 0.35), new THREE.MeshStandardMaterial({ map: bambooTex })); backWall.position.set(0, 1.9, -5.2); scene.add(backWall);
const counter = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1.25, 1.4), new THREE.MeshStandardMaterial({ map: woodTex })); counter.position.set(0, 0.72, 0.6); counter.castShadow = true; scene.add(counter);
const fridge = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.7, 1.3), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.28 })); fridge.position.set(-4.6, 1.45, -3.5); scene.add(fridge);
const roof = new THREE.Mesh(new THREE.ConeGeometry(8.8, 2.4, 4), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.6 })); roof.position.set(0, 5.3, -1.6); roof.rotation.y = Math.PI / 4; scene.add(roof);
const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.6, 0.18, 20), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75 })); pan.position.set(2.5, 1.4, -2.5); scene.add(pan);
const smoke = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0 })); smoke.position.set(2.5, 2.1, -2.5); scene.add(smoke);

const chef = createHuman3D(THREE, { shirt: 0xffffff, apron: 0xea580c, plumbob: true }); chef.position.set(0, 0, -1.0); scene.add(chef);
const counterPlate = new THREE.Group(); counterPlate.position.set(0, 1.42, 0.6); scene.add(counterPlate);

let state = loadState(KEYS.warteg, { day: 1, money: 250000, rating: 5.0 });
let cookPct = 0, frying = true, stock = 3, plate = [], orders = [], payMode = "cash", customer = null;

function rebuildPlate() {
  while (counterPlate.children.length) counterPlate.remove(counterPlate.children[0]);
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.56, 0.06, 20), new THREE.MeshStandardMaterial({ color: 0xf8fafc })); counterPlate.add(tray);
  plate.forEach((p, i) => { const m = createMenuItem3D(THREE, p); m.position.set(-0.22 + (i % 3) * 0.24, 0.04, (i % 2 ? 0.14 : -0.14)); counterPlate.add(m); });
  document.getElementById("plateSummary").textContent = "Piring (Stok: " + stock + "): " + (plate.length ? plate.join(" + ") : "Kosong");
}

function spawnCustomer() {
  if (customer) scene.remove(customer.mesh);
  const d = DAYS[((state.day - 1) % 7) + 1];
  const want = [d.parts[0], d.parts[1 + Math.floor(Math.random() * 2)], d.parts[d.parts.length - 1]];
  const mesh = createHuman3D(THREE, { shirt: [0x16a34a, 0x2563eb, 0x9333ea, 0xec4899][Math.floor(Math.random() * 4)], hair: [0x0f172a, 0x78350f, 0x3b0764][Math.floor(Math.random() * 3)] });
  mesh.position.set(0, 0, 3.6); mesh.rotation.y = Math.PI; scene.add(mesh);
  customer = { name: CUST_NAMES[Math.floor(Math.random() * CUST_NAMES.length)], want, price: 24000, paid: 50000, mesh };
  document.getElementById("custBanner").textContent = customer.name + " pesan: " + want.join(" + ") + " (Rp 24.000)";
}

function spawnOrder() {
  const app = Math.random() > 0.5 ? "shopee" : "grab";
  const d = DAYS[((state.day - 1) % 7) + 1];
  orders.push({ app, label: app === "shopee" ? "🟠 ShopeeFood" : "🟢 GrabFood", item: d.parts[1] + " + " + d.parts[4], left: 45, reward: 28000 });
  audio.ping(app); renderOnline();
}

function renderOnline() {
  document.getElementById("oCount").textContent = orders.length;
  const list = document.getElementById("onlineList"); list.innerHTML = orders.length ? "" : "<div style='font-size:12px;color:#94a3b8;'>Belum ada orderan.</div>";
  orders.forEach((o, i) => {
    const r = document.createElement("div"); r.style.cssText = "background:rgba(2,6,23,.7);padding:10px;border-radius:12px;display:flex;justify-content:space-between;align-items:center;font-size:12px;";
    r.innerHTML = "<div><b>" + o.label + "</b> • " + o.item + "<br><small>" + Math.ceil(o.left) + "s</small></div>";
    const b = document.createElement("button"); b.type = "button"; b.className = "btn active"; b.textContent = "Kirim";
    b.onclick = () => { audio.click(); state.money += o.reward; orders.splice(i, 1); saveState(KEYS.warteg, state); renderOnline(); syncUI(); toast("Terkirim +Rp 28.000"); };
    r.appendChild(b); list.appendChild(r);
  });
}

function syncUI() {
  const d = DAYS[((state.day - 1) % 7) + 1];
  document.getElementById("hDay").textContent = "Hari " + state.day + "/7 • " + getPlayerName();
  document.getElementById("hMoney").textContent = "Rp " + Number(state.money).toLocaleString("id-ID");
  document.getElementById("hRating").textContent = "⭐ " + Number(state.rating).toFixed(1);
  document.getElementById("menuInfo").textContent = d.title;
  const box = document.getElementById("plateParts"); box.innerHTML = "";
  d.parts.forEach((p) => { const b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.textContent = "+ " + p; b.onclick = () => { audio.click(); plate.push(p); rebuildPlate(); }; box.appendChild(b); });
  rebuildPlate();
}

function openPay() {
  if (!customer) return;
  const ok = customer.want.every((w) => plate.includes(w));
  if (!ok) { toast("Lengkapi dulu: " + customer.want.join(" + ")); return; }
  document.getElementById("payDetail").textContent = customer.name + " • Total Rp " + customer.price.toLocaleString("id-ID") + " (Uang Rp 50.000)";
  document.getElementById("changeInput").value = customer.paid - customer.price;
  document.getElementById("payModal").classList.add("open");
}

document.getElementById("tabCash").onclick = () => { payMode = "cash"; document.getElementById("tabCash").classList.add("active"); document.getElementById("tabQris").classList.remove("active"); document.getElementById("cashArea").style.display = "block"; document.getElementById("qrisArea").style.display = "none"; };
document.getElementById("tabQris").onclick = () => { payMode = "qris"; document.getElementById("tabQris").classList.add("active"); document.getElementById("tabCash").classList.remove("active"); document.getElementById("cashArea").style.display = "none"; document.getElementById("qrisArea").style.display = "block"; };
document.getElementById("btnConfirmPay").onclick = () => {
  state.money += customer.price; state.rating = Math.min(5, Number((state.rating + 0.05).toFixed(1)));
  plate = []; document.getElementById("payModal").classList.remove("open"); saveState(KEYS.warteg, state); syncUI();
  toast(payMode.toUpperCase() + " sukses! +Rp " + customer.price.toLocaleString("id-ID")); spawnCustomer();
};
document.getElementById("btnChop").onclick = () => { audio.chop(); cookPct = Math.min(100, cookPct + 20); toast("Bahan dipotong!"); };
document.getElementById("btnFry").onclick = () => { frying = !frying; audio.sizzle(); toast(frying ? "Wajan menyala" : "Wajan mati"); };
document.getElementById("btnTake").onclick = () => { if (cookPct < 60) { toast("Belum matang (min 60%)"); return; } if (cookPct > 95) { toast("Gosong!"); cookPct = 0; return; } stock += 2; cookPct = 0; rebuildPlate(); toast("Stok +2!"); };
document.getElementById("btnClearPlate").onclick = () => { plate = []; rebuildPlate(); };
document.getElementById("btnOpenPay").onclick = openPay;
document.getElementById("btnCook").onclick = () => { document.getElementById("cookDrawer").classList.toggle("open"); document.getElementById("onlineDrawer").classList.remove("open"); };
document.getElementById("btnOnline").onclick = () => { document.getElementById("onlineDrawer").classList.toggle("open"); document.getElementById("cookDrawer").classList.remove("open"); };
document.getElementById("btnNextDay").onclick = () => { state.day = (state.day % 7) + 1; saveState(KEYS.warteg, state); syncUI(); spawnCustomer(); };
addEventListener("keydown", (e) => { if (e.key.toLowerCase() === "e") openPay(); });

let last = performance.now(), oTimer = 6;
(function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (frying && cookPct > 0) { cookPct = Math.min(100, cookPct + dt * 7); smoke.material.opacity = Math.min(0.5, cookPct / 150); smoke.position.y = 1.9 + ((now * 0.001) % 1.3); } else smoke.material.opacity = 0;
  document.getElementById("cookBar").style.width = cookPct + "%";
  document.getElementById("cookBar").style.background = cookPct > 92 ? "#ef4444" : cookPct >= 60 ? "#22c55e" : "#f59e0b";
  document.getElementById("cookPct").textContent = Math.round(cookPct) + "%";
  document.getElementById("cookStatus").textContent = cookPct > 92 ? "GOSONG!" : cookPct >= 60 ? "Siap Angkat" : "Memasak";
  if (chef.userData.plumbob) chef.userData.plumbob.rotation.y += 0.05;
  oTimer -= dt; if (oTimer <= 0) { spawnOrder(); oTimer = 18; }
  orders.forEach((o, i) => { o.left -= dt; if (o.left <= 0) orders.splice(i, 1); });
  if (orders.length) renderOnline();
  controls.update(); renderer.render(scene, camera);
})(last);
syncUI(); spawnCustomer(); spawnOrder();
