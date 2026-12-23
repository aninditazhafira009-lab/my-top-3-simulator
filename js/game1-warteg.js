import { audio, KEYS, pixelRatio, getQuality, loadState, saveState, toast } from "./audio-engine.js";
import { makeWoodTexture, makeBambooTexture, createDetailedHuman } from "./procedural-textures.js";
const THREE = window.THREE;

const DAYS = {
  1: { title: "Hari 1: Nasi Telur Dadar & Tempe Orek", parts: ["Nasi", "Telur Dadar", "Tempe Orek", "Sambal", "Es Teh"] },
  2: { title: "Hari 2: Ayam Goreng Lengkuas & Sayur Asem", parts: ["Nasi", "Ayam Goreng", "Sayur Asem", "Sambal", "Nutrisari"] },
  3: { title: "Hari 3: Ikan Balado & Tahu Bacem", parts: ["Nasi", "Ikan Balado", "Tahu Bacem", "Sambal", "Es Jeruk"] },
  4: { title: "Hari 4: Empal Gepuk & Lalapan", parts: ["Nasi", "Empal Gepuk", "Lalapan", "Sambal", "Teh Manis"] },
  5: { title: "Hari 5: Cumi Hitam & Tumis Kangkung", parts: ["Nasi", "Cumi Hitam", "Tumis Kangkung", "Sambal", "Es Campur"] },
  6: { title: "Hari 6: Bebek Goreng Kremes", parts: ["Nasi", "Bebek Kremes", "Kremesan", "Sambal", "Nutrisari"] },
  7: { title: "Hari 7: Rendang, Soto Betawi & Es Campur", parts: ["Nasi", "Rendang", "Soto Betawi", "Sambal", "Es Campur"] }
};

const scene = new THREE.Scene(); scene.background = new THREE.Color(0xf4b172); scene.fog = new THREE.FogExp2(0xf4b172, 0.017);
const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.2, 160);
camera.position.set(14.5, 12.5, 15); camera.lookAt(0, 1.2, 0);
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(pixelRatio()); renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = getQuality() === "high";
document.getElementById("stage3d").appendChild(renderer.domElement);
addEventListener("resize", () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

scene.add(new THREE.HemisphereLight(0xfff4d6, 0x3f6212, 1.2));
const sun = new THREE.DirectionalLight(0xffedd5, 1.9); sun.position.set(14, 22, 10); sun.castShadow = true; scene.add(sun);

const woodTex = makeWoodTexture(THREE, "#8b5a2b", "#5c3818");
const bambooTex = makeBambooTexture(THREE);
const plaza = new THREE.Mesh(new THREE.BoxGeometry(28, 0.5, 22), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 })); plaza.position.y = -0.25; plaza.receiveShadow = true; scene.add(plaza);
const floor = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.22, 7.5), new THREE.MeshStandardMaterial({ map: woodTex })); floor.position.set(0, 0.11, -1.6); floor.receiveShadow = true; scene.add(floor);
const backWall = new THREE.Mesh(new THREE.BoxGeometry(11.5, 3.6, 0.35), new THREE.MeshStandardMaterial({ map: bambooTex })); backWall.position.set(0, 1.8, -5.2); backWall.castShadow = true; scene.add(backWall);
const counter = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1.25, 1.4), new THREE.MeshStandardMaterial({ map: woodTex })); counter.position.set(0, 0.72, 0.6); counter.castShadow = true; scene.add(counter);
const fridge = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.7, 1.3), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 })); fridge.position.set(-4.6, 1.45, -3.5); fridge.castShadow = true; scene.add(fridge);
const roof = new THREE.Mesh(new THREE.ConeGeometry(8.8, 2.4, 4), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 })); roof.position.set(0, 5.2, -1.6); roof.rotation.y = Math.PI / 4; roof.castShadow = true; scene.add(roof);

const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.62, 0.18, 20), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 })); pan.position.set(2.4, 1.4, -2.5); scene.add(pan);
const smoke = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.0 })); smoke.position.set(2.4, 2.1, -2.5); scene.add(smoke);

const chef = createDetailedHuman(THREE, { shirt: 0xffffff, apron: 0xea580c, plumbob: true }); chef.position.set(0, 0, 2.2); scene.add(chef);
const plateGroup = new THREE.Group(); plateGroup.position.set(0.48, 0.52, 0.42); chef.userData.anchor.add(plateGroup);

let state = loadState(KEYS.warteg, { day: 1, money: 250000, rating: 5.0 });
let cookPct = 0, frying = true, stock = 3, plate = [], orders = [];
let customer = null;

function spawnCustomer() {
  if (customer) scene.remove(customer.mesh);
  const d = DAYS[((state.day - 1) % 7) + 1];
  const want = [d.parts[0], d.parts[1 + (state.day % 2)], d.parts[3]];
  const mesh = createDetailedHuman(THREE, { shirt: [0x16a34a, 0x2563eb, 0x9333ea][state.day % 3], hair: 0x0f172a });
  mesh.position.set(0, 0, 4.6); mesh.rotation.y = Math.PI; scene.add(mesh);
  customer = { name: ["Pak Darto", "Bu Sari", "Raka", "Nadia"][Math.floor(Math.random() * 4)], want, mesh };
  document.getElementById("custBanner").textContent = customer.name + " pesan: " + want.join(" + ");
}

function spawnOnlineOrder() {
  const app = Math.random() > 0.5 ? "shopee" : "grab";
  const d = DAYS[((state.day - 1) % 7) + 1];
  orders.push({ id: Date.now(), app, label: app === "shopee" ? "🟠 ShopeeFood" : "🟢 GrabFood", item: d.parts[1] + " + " + d.parts[0], left: 45, reward: 28000 });
  audio.orderPing(app); renderOnline(); toast("Order baru: " + (app === "shopee" ? "ShopeeFood" : "GrabFood"));
}

function rebuildPlate3D() {
  while (plateGroup.children.length) plateGroup.remove(plateGroup.children[0]);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.36, 0.07, 18), new THREE.MeshStandardMaterial({ color: 0xf8fafc })); plateGroup.add(base);
  plate.forEach((p, i) => {
    const col = p === "Nasi" ? 0xffffff : p.includes("Nutrisari") || p.includes("Es") ? 0xf97316 : p.includes("Sambal") ? 0xdc2626 : 0xb45309;
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), new THREE.MeshStandardMaterial({ color: col }));
    m.position.set(-0.16 + (i % 3) * 0.16, 0.14 + Math.floor(i / 3) * 0.1, (i % 2 ? 0.08 : -0.08));
    plateGroup.add(m);
  });
  document.getElementById("plateSummary").textContent = "Piring (Stok: " + stock + "): " + (plate.length ? plate.join(" + ") : "Kosong");
}

function renderUI() {
  const d = DAYS[((state.day - 1) % 7) + 1];
  document.getElementById("hDay").textContent = "Hari " + state.day + "/7";
  document.getElementById("hMoney").textContent = "Rp " + Number(state.money).toLocaleString("id-ID");
  document.getElementById("hRating").textContent = "⭐ " + Number(state.rating).toFixed(1);
  document.getElementById("menuInfo").textContent = d.title;
  const box = document.getElementById("plateParts"); box.innerHTML = "";
  d.parts.forEach((part) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.textContent = "+ " + part;
    b.onclick = () => { audio.click(); plate.push(part); rebuildPlate3D(); };
    box.appendChild(b);
  });
  rebuildPlate3D();
}

function renderOnline() {
  document.getElementById("oCount").textContent = orders.length;
  const list = document.getElementById("onlineList"); list.innerHTML = orders.length ? "" : "<div style='font-size:12px;color:#94a3b8;'>Belum ada driver menunggu.</div>";
  orders.forEach((o, idx) => {
    const row = document.createElement("div"); row.style.cssText = "background:rgba(2,6,23,.7);padding:10px;border-radius:14px;display:flex;justify-content:space-between;align-items:center;font-size:12px;";
    row.innerHTML = "<div><b>" + o.label + "</b> • " + o.item + "<br><small>Timer: " + Math.ceil(o.left) + "s</small></div>";
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "btn active"; btn.textContent = "Bungkus & Kirim";
    btn.onclick = () => { audio.click(); state.money += o.reward; orders.splice(idx, 1); saveState(KEYS.warteg, state); renderOnline(); renderUI(); toast("Order terkirim +Rp 28.000"); };
    row.appendChild(btn); list.appendChild(row);
  });
}

function serveCustomer() {
  if (!customer) return;
  const ok = customer.want.every((w) => plate.includes(w));
  if (!ok) { toast("Lengkapi dulu: " + customer.want.join(", ")); return; }
  state.money += 24000; state.rating = Math.min(5, Number((state.rating + 0.05).toFixed(1)));
  plate = []; rebuildPlate3D(); saveState(KEYS.warteg, state); renderUI();
  toast(customer.name + " puas! +Rp 24.000"); spawnCustomer();
}

document.getElementById("btnChop").onclick = () => { audio.chop(); cookPct = Math.min(100, cookPct + 18); toast("Bahan dipotong!"); };
document.getElementById("btnFry").onclick = () => { frying = !frying; audio.sizzle(0.25); toast(frying ? "Api wajan menyala" : "Api wajan mati"); };
document.getElementById("btnTakePan").onclick = () => {
  if (cookPct < 60) { toast("Belum matang (min 60%)"); return; }
  if (cookPct > 95) { toast("Gosong! Potong ulang."); cookPct = 0; return; }
  stock += 2; cookPct = 0; audio.click(); rebuildPlate3D(); toast("Stok etalase bertambah +2");
};
document.getElementById("btnServeCust").onclick = serveCustomer;
document.getElementById("btnCookDrawer").onclick = () => { audio.click(); document.getElementById("cookDrawer").classList.toggle("open"); document.getElementById("onlineDrawer").classList.remove("open"); };
document.getElementById("btnOnlineDrawer").onclick = () => { audio.click(); document.getElementById("onlineDrawer").classList.toggle("open"); document.getElementById("cookDrawer").classList.remove("open"); };
document.getElementById("btnNextDay").onclick = () => { audio.click(); state.day = (state.day % 7) + 1; saveState(KEYS.warteg, state); renderUI(); spawnCustomer(); toast("Masuk " + DAYS[state.day].title); };

const keys = {}; addEventListener("keydown", (e) => { keys[e.key.toLowerCase()] = true; if (e.key.toLowerCase() === "e") serveCustomer(); }); addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });

let last = performance.now(), orderTimer = 4;
(function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const spd = 4.2 * dt;
  if (keys["w"] || keys["arrowup"]) chef.position.z -= spd;
  if (keys["s"] || keys["arrowdown"]) chef.position.z += spd;
  if (keys["a"] || keys["arrowleft"]) chef.position.x -= spd;
  if (keys["d"] || keys["arrowright"]) chef.position.x += spd;
  chef.position.x = Math.max(-4.5, Math.min(4.5, chef.position.x));
  chef.position.z = Math.max(1.4, Math.min(3.5, chef.position.z));
  if (chef.userData.plumbob) chef.userData.plumbob.rotation.y += 0.05;

  if (frying && cookPct > 0) {
    cookPct = Math.min(100, cookPct + dt * 7);
    smoke.material.opacity = Math.min(0.55, cookPct / 140);
    smoke.position.y = 1.9 + ((now * 0.001) % 1.4);
  } else smoke.material.opacity = 0;
  const bar = document.getElementById("cookBar");
  bar.style.width = cookPct + "%";
  bar.style.background = cookPct > 92 ? "#ef4444" : cookPct >= 60 ? "#22c55e" : "#f59e0b";
  document.getElementById("cookPct").textContent = Math.round(cookPct) + "%";
  document.getElementById("cookStatus").textContent = cookPct > 92 ? "GOSONG!" : cookPct >= 60 ? "Siap Angkat" : "Memasak";

  orderTimer -= dt; if (orderTimer <= 0) { spawnOnlineOrder(); orderTimer = 18; }
  orders.forEach((o, i) => { o.left -= dt; if (o.left <= 0) orders.splice(i, 1); });
  if (orders.length) renderOnline();
  renderer.render(scene, camera);
})(last);

renderUI(); spawnCustomer(); spawnOnlineOrder();
