import { initCloud, loadGame, saveGame, resetGame, getPlayerName } from "./supabase.js";
import { installErrorBanner, createAnimeCharacter, createMenuProp3D } from "./three-models.js";
installErrorBanner("Warteg 3D");
const THREE = window.THREE;
const container = document.getElementById("stage3d");
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xf6b97a); scene.fog = new THREE.FogExp2(0xf6b97a, 0.018);
const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.2, 160);
camera.position.set(14, 13, 15); camera.lookAt(0, 1.2, 0);
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true;
container.appendChild(renderer.domElement);
addEventListener("resize", () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

scene.add(new THREE.HemisphereLight(0xfff1d6, 0x3f6212, 1.1));
const sun = new THREE.DirectionalLight(0xffedd5, 1.8); sun.position.set(14, 22, 10); sun.castShadow = true; scene.add(sun);

const ground = new THREE.Mesh(new THREE.BoxGeometry(26, 0.6, 22), new THREE.MeshStandardMaterial({ color: 0x52525b, roughness: 0.9 })); ground.position.y = -0.3; ground.receiveShadow = true; scene.add(ground);
const warungFloor = new THREE.Mesh(new THREE.BoxGeometry(11, 0.2, 7), new THREE.MeshStandardMaterial({ color: 0xd9c2a3 })); warungFloor.position.set(0, 0.1, -1.5); warungFloor.receiveShadow = true; scene.add(warungFloor);
const counter = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.2, 1.4), new THREE.MeshStandardMaterial({ color: 0x78350f })); counter.position.set(0, 0.7, 0.5); counter.castShadow = true; scene.add(counter);
const roof = new THREE.Mesh(new THREE.ConeGeometry(8.5, 2.4, 4), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 })); roof.position.set(0, 5.2, -1.5); roof.rotation.y = Math.PI / 4; roof.castShadow = true; scene.add(roof);
const fridge = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.6, 1.3), new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x450a0a })); fridge.position.set(-4.3, 1.4, -3.4); fridge.castShadow = true; scene.add(fridge);

const MENUS = {
  1: { foods: ["Nasi + Ayam Goreng", "Nasi Ayam Bakar", "Sayur Sop"], drinks: ["Nutrisari", "Es Teh Manis", "Kopi Hitam"] },
  2: { foods: ["Nasi Tongkol Balado", "Nasi Tempe Orek", "Nasi Rendang"], drinks: ["Nutrisari", "Milo", "Teh Tarik"] }
};
const NAMES = ["Pak Darto", "Bu Sari", "Raka", "Nadia"];
let state = { day: 1, money: 150000, rating: 5.0, reviews: 1, holding: null, customers: [], orders: [], activeCust: null, target: new THREE.Vector3(0, 0, 2.3) };

const player = createAnimeCharacter(THREE, { shirt: 0xea580c, hair: 0x1e1b4b, plumbob: true });
player.position.copy(state.target); scene.add(player);
let heldProp = null;

function setHolding(item) {
  state.holding = item;
  if (heldProp) { player.userData.holdAnchor.remove(heldProp); heldProp = null; }
  if (item) { heldProp = createMenuProp3D(THREE, item); player.userData.holdAnchor.add(heldProp); }
  document.getElementById("holdingText").textContent = item || "Kosong";
  renderMenuButtons();
}

function renderMenuButtons() {
  const m = MENUS[((state.day - 1) % 2) + 1];
  const box = document.getElementById("menuButtons"); box.innerHTML = "";
  [...m.foods, ...m.drinks].forEach((it) => {
    const b = document.createElement("button"); b.type = "button";
    b.className = "btn" + (state.holding === it ? " active" : "");
    b.textContent = it; b.onclick = () => setHolding(it); box.appendChild(b);
  });
}

function spawnCustomer() {
  if (state.customers.length >= 3) return;
  const m = MENUS[((state.day - 1) % 2) + 1];
  const pool = [...m.foods, ...m.drinks];
  const order = pool[Math.floor(Math.random() * pool.length)];
  const i = state.customers.length;
  const mesh = createAnimeCharacter(THREE, { shirt: [0x2563eb, 0x16a34a, 0xa855f7][i % 3], hair: [0x0f172a, 0x78350f, 0x4c1d95][i % 3] });
  mesh.position.set(-2.6 + i * 2.6, 0, 4.4);
  const prop = createMenuProp3D(THREE, order); prop.position.set(-2.6 + i * 2.6, 1.32, 0.5); prop.visible = false;
  scene.add(mesh, prop);
  state.customers.push({ name: NAMES[i % NAMES.length], order, payMethod: Math.random() > 0.45 ? "CASH" : "QRIS", price: order.includes("Nutrisari") || order.includes("Teh") ? 7000 : 18000, paid: 50000, mesh, prop, status: "waiting" });
}

function serve() {
  const c = state.customers.find((x) => x.status === "waiting" && x.mesh.position.distanceTo(player.position) < 4.4);
  if (!c) return;
  if (state.holding !== c.order) { document.getElementById("storyText").textContent = c.name + " minta " + c.order + " (klik opsinya dulu!)."; return; }
  state.activeCust = c;
  document.getElementById("cashierDetail").innerHTML = c.name + " • <b>" + c.order + "</b> • " + c.payMethod + " • Rp " + c.price.toLocaleString("id-ID");
  document.getElementById("cashBox").style.display = c.payMethod === "CASH" ? "block" : "none";
  document.getElementById("changeInput").value = c.paid - c.price;
  document.getElementById("cashierModal").classList.add("open");
}

function updateHUD() {
  document.getElementById("hudDay").textContent = "Day " + state.day;
  document.getElementById("hudMoney").textContent = "Rp " + state.money.toLocaleString("id-ID");
  document.getElementById("hudRating").textContent = "⭐ " + state.rating.toFixed(1);
  document.getElementById("phoneCount").textContent = state.orders.length;
  document.getElementById("storyTitle").textContent = "Warung Serta Mulia — " + getPlayerName();
}

const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
renderer.domElement.addEventListener("pointerdown", (e) => {
  if (e.button !== 0) return;
  pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = -(e.clientY / innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hit = new THREE.Vector3();
  if (raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit)) {
    state.target.set(Math.max(-5, Math.min(5, hit.x)), 0, Math.max(1.8, Math.min(7.5, hit.z)));
  }
});

const keys = {}; addEventListener("keydown", (e) => { keys[e.key.toLowerCase()] = true; if (e.key.toLowerCase() === "e") serve(); }); addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });
document.getElementById("btnAction").onclick = serve;
document.getElementById("btnConfirmPay").onclick = async () => {
  const c = state.activeCust; if (!c) return;
  state.money += c.price; c.status = "done"; c.prop.visible = true; setHolding(null);
  document.getElementById("cashierModal").classList.remove("open");
  updateHUD();
  await saveGame("warteg", { day_number: state.day, money: state.money, rating: state.rating });
};
document.getElementById("btnPhone").onclick = () => {
  const list = document.getElementById("onlineOrdersList"); list.innerHTML = state.orders.length ? "" : "<div>Belum ada orderan.</div>";
  state.orders.forEach((o, i) => {
    const row = document.createElement("div"); row.style.cssText = "background:#020617;padding:10px;border-radius:12px;display:flex;justify-content:space-between;align-items:center;";
    row.innerHTML = "<div><b>" + o.app + "</b> • " + o.item + "</div>";
    const btn = document.createElement("button"); btn.className = "btn active"; btn.type = "button"; btn.textContent = "Kirim";
    btn.onclick = async () => { state.money += 22000; state.orders.splice(i, 1); updateHUD(); document.getElementById("btnPhone").click(); await saveGame("warteg", { day_number: state.day, money: state.money, rating: state.rating }); };
    row.appendChild(btn); list.appendChild(row);
  });
  document.getElementById("phoneModal").classList.add("open");
};
document.getElementById("btnNextDay").onclick = async () => { state.day++; state.customers.forEach((x) => scene.remove(x.mesh, x.prop)); state.customers = []; spawnCustomer(); renderMenuButtons(); updateHUD(); await saveGame("warteg", { day_number: state.day, money: state.money, rating: state.rating }); };
document.getElementById("btnReset").onclick = async () => { await resetGame("warteg"); location.reload(); };

let t = 0;
function animate() {
  requestAnimationFrame(animate); t += 0.04;
  const spd = 0.11;
  if (keys["w"] || keys["arrowup"]) state.target.z -= spd;
  if (keys["s"] || keys["arrowdown"]) state.target.z += spd;
  if (keys["a"] || keys["arrowleft"]) state.target.x -= spd;
  if (keys["d"] || keys["arrowright"]) state.target.x += spd;
  const delta = state.target.clone().sub(player.position);
  if (delta.length() > 0.08) { player.position.addScaledVector(delta.normalize(), Math.min(delta.length(), 0.14)); player.rotation.y = Math.atan2(delta.x, delta.z); player.userData.legL.rotation.x = Math.sin(t * 3) * 0.5; player.userData.legR.rotation.x = -Math.sin(t * 3) * 0.5; }
  if (player.userData.plumbob) player.userData.plumbob.rotation.y += 0.05;
  state.customers.forEach((c) => { c.mesh.lookAt(player.position.x, 0, player.position.z); if (c.status === "done") c.prop.rotation.y += 0.03; });
  renderer.render(scene, camera);
}
state.orders.push({ app: "GrabFood", item: "Nasi + Ayam Goreng" });
spawnCustomer(); renderMenuButtons(); updateHUD(); animate();
initCloud().then(() => loadGame("warteg")).then((s) => { if (s) { state.day = s.day_number || 1; state.money = s.money ?? 150000; state.rating = Number(s.rating || 5); updateHUD(); } }).catch(() => {});
