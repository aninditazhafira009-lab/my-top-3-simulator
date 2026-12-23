import { initCloud, loadGame, saveGame, resetGame } from "./supabase.js";
import { installErrorBanner, createCreature3D } from "./three-models.js";
installErrorBanner("WeirdWorld 3D");
const THREE = window.THREE;
const CREATURES = [
  { id: "dragon-red", realm: "air", kind: "dragon", label: "Naga Merah", icon: "🐉", body: 0x991b1b, wing: 0xea580c, accent: 0xfacc15, emissive: 0x7c2d12, fly: true, speed: 30, scale: 1.35, baseY: 16 },
  { id: "unicorn", realm: "air", kind: "dragon", label: "Unicorn", icon: "🦄", body: 0xf8fafc, wing: 0xf472b6, accent: 0xfde047, horn: true, fly: true, speed: 27, scale: 1.05, baseY: 13 },
  { id: "titan", realm: "land", kind: "dragon", label: "Titan", icon: "🗿", body: 0x334155, wing: null, accent: 0xf97316, fly: false, speed: 18, scale: 2.3, baseY: 3.6 },
  { id: "pegasus", realm: "land", kind: "dragon", label: "Pegasus", icon: "🐎", body: 0xffffff, wing: 0xe2e8f0, accent: 0x38bdf8, fly: true, speed: 29, scale: 1.25, baseY: 4.5 },
  { id: "kraken", realm: "water", kind: "kraken", label: "Kraken", icon: "🐙", body: 0x581c87, accent: 0xa855f7, emissive: 0x3b0764, fly: false, speed: 22, scale: 1.75, baseY: -5 },
  { id: "megalodon", realm: "water", kind: "shark", label: "Megalodon", icon: "🦈", body: 0x1e293b, accent: 0x38bdf8, fly: false, speed: 32, scale: 1.8, baseY: -6 }
];

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.2, 900);
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true;
document.getElementById("stage3d").appendChild(renderer.domElement);
addEventListener("resize", () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

scene.add(new THREE.HemisphereLight(0xdbeafe, 0x3f6212, 1.0));
const sun = new THREE.DirectionalLight(0xfffbeb, 1.7); sun.position.set(80, 130, 60); sun.castShadow = true; scene.add(sun);

const terrain = new THREE.Mesh(new THREE.PlaneGeometry(520, 520, 48, 48), new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.9 })); terrain.rotation.x = -Math.PI / 2; scene.add(terrain);
const seaSurface = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: 0x0284c7, transparent: true, opacity: 0.65 })); seaSurface.rotation.x = -Math.PI / 2; seaSurface.position.y = 0; scene.add(seaSurface);
const seaBed = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.95 })); seaBed.rotation.x = -Math.PI / 2; seaBed.position.y = -24; scene.add(seaBed);

const corals = new THREE.Group();
for (let i = 0; i < 40; i++) {
  const c = new THREE.Mesh(new THREE.ConeGeometry(2.5 + Math.random() * 4, 6 + Math.random() * 7, 6), new THREE.MeshStandardMaterial({ color: [0xf472b6, 0xfbbf24, 0x2dd4bf][i % 3] }));
  c.position.set((Math.random() - 0.5) * 240, -20, (Math.random() - 0.5) * 240); corals.add(c);
}
scene.add(corals);

let current = CREATURES[0], activeRealm = "air", score = 0, energy = 100, velY = 0;
let player = createCreature3D(THREE, current); player.position.set(0, current.baseY, 0); scene.add(player);

function applyRealmEnvironment(realm) {
  activeRealm = realm;
  if (realm === "water") {
    scene.background = new THREE.Color(0x064e68); scene.fog = new THREE.FogExp2(0x086f8c, 0.0085);
    terrain.visible = false; seaBed.visible = true; corals.visible = true; seaSurface.position.y = 6;
  } else if (realm === "land") {
    scene.background = new THREE.Color(0x93c5fd); scene.fog = new THREE.FogExp2(0xbbe7fe, 0.0035);
    terrain.visible = true; seaBed.visible = false; corals.visible = false; seaSurface.position.y = -40;
  } else {
    scene.background = new THREE.Color(0x38bdf8); scene.fog = new THREE.FogExp2(0x7dd3fc, 0.0028);
    terrain.visible = true; seaBed.visible = false; corals.visible = false; seaSurface.position.y = -30;
  }
}

function selectCreature(c) {
  current = c; applyRealmEnvironment(c.realm);
  const old = player.position.clone(); scene.remove(player);
  player = createCreature3D(THREE, c); player.position.set(old.x, c.baseY, old.z); scene.add(player);
  document.getElementById("hudAvatar").textContent = c.icon;
  document.getElementById("hudInfo").textContent = c.label + " • Skor " + score;
  saveGame("weird", { day_number: 1, money: score, state: { selectedId: c.id, selectedLabel: c.label, score } }).catch(() => {});
}

function renderGrid() {
  const grid = document.getElementById("creatureGrid"); grid.innerHTML = "";
  CREATURES.filter((c) => c.realm === activeRealm).forEach((c) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "btn";
    b.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px;border-radius:16px;";
    b.innerHTML = "<span style='font-size:28px'>" + c.icon + "</span><span>" + c.label + "</span>";
    b.onclick = () => { selectCreature(c); document.getElementById("selectModal").classList.remove("open"); };
    grid.appendChild(b);
  });
}
document.querySelectorAll("[data-realm]").forEach((b) => b.onclick = () => { document.querySelectorAll("[data-realm]").forEach((x) => x.classList.remove("active")); b.classList.add("active"); applyRealmEnvironment(b.dataset.realm); renderGrid(); });
renderGrid(); applyRealmEnvironment("air");
document.getElementById("btnOpenSelect").onclick = () => document.getElementById("selectModal").classList.add("open");
document.getElementById("btnReset").onclick = async () => { await resetGame("weird"); score = 0; energy = 100; selectCreature(CREATURES[0]); };

const keys = {}, holds = { up: false, down: false, dash: false }; let joyX = 0, joyY = 0;
addEventListener("keydown", (e) => keys[e.key.toLowerCase()] = true); addEventListener("keyup", (e) => keys[e.key.toLowerCase()] = false);
document.querySelectorAll("[data-hold]").forEach((b) => { const k = b.dataset.hold; b.onpointerdown = () => holds[k] = true; b.onpointerup = b.onpointerleave = () => holds[k] = false; });
document.getElementById("btnGrab").onclick = () => { score += 25; document.getElementById("hudInfo").textContent = current.label + " • Skor " + score; };
document.getElementById("btnJump").onclick = () => velY = 16;
document.getElementById("btnBreath").onclick = () => {
  const orb = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 10), new THREE.MeshBasicMaterial({ color: current.realm === "water" ? 0x38bdf8 : 0xf97316 }));
  orb.position.copy(player.position); const dir = new THREE.Vector3(0, 0, 1).applyQuaternion(player.quaternion); scene.add(orb);
  let n = 0; const id = setInterval(() => { orb.position.addScaledVector(dir, 3.2); if (++n > 24) { clearInterval(id); scene.remove(orb); } }, 30);
};
const joy = document.getElementById("joy"), knob = document.getElementById("knob"); let drag = false;
joy.onpointerdown = (e) => { drag = true; joy.setPointerCapture(e.pointerId); };
joy.onpointermove = (e) => { if (!drag) return; const r = joy.getBoundingClientRect(); const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); const c = Math.min(Math.hypot(dx, dy), 36), a = Math.atan2(dy, dx); knob.style.transform = "translate(calc(-50% + " + (Math.cos(a) * c) + "px), calc(-50% + " + (Math.sin(a) * c) + "px))"; joyX = Math.cos(a) * c / 36; joyY = Math.sin(a) * c / 36; };
joy.onpointerup = joy.onpointercancel = () => { drag = false; joyX = joyY = 0; knob.style.transform = "translate(-50%,-50%)"; };

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, clock.getDelta()), t = performance.now() * 0.005;
  const moveZ = (keys["w"] || keys["arrowup"] ? 1 : 0) - (keys["s"] || keys["arrowdown"] ? 1 : 0) - joyY;
  const turnX = (keys["a"] || keys["arrowleft"] ? 1 : 0) - (keys["d"] || keys["arrowright"] ? 1 : 0) - joyX;
  const dash = keys["shift"] || holds.dash;
  energy = dash && energy > 1 ? Math.max(0, energy - dt * 26) : Math.min(100, energy + dt * 14);
  document.getElementById("energyBar").style.width = energy + "%";
  player.rotation.y += turnX * 2.2 * dt;
  player.translateZ(moveZ * current.speed * (dash && energy > 2 ? 1.8 : 1) * dt);
  if (current.fly) {
    if (keys[" "] || holds.up) player.position.y += 14 * dt;
    if (keys["c"] || holds.down) player.position.y = Math.max(3, player.position.y - 14 * dt);
  } else {
    if (keys[" "]) velY = 14; velY -= 34 * dt; player.position.y += velY * dt;
    const floorY = current.realm === "water" ? -12 : current.baseY;
    if (player.position.y < floorY) { player.position.y = floorY; velY = 0; }
  }
  if (player.userData.wings) { const f = Math.sin(t * 1.8) * 0.55; player.userData.wings[0].rotation.z = f; player.userData.wings[1].rotation.z = -f; }
  if (player.userData.tentacles) player.userData.tentacles.forEach((tn, i) => { tn.rotation.z = Math.sin(t * 1.5 + i) * 0.28; });
  const camOff = new THREE.Vector3(0, 9.5, -24).applyQuaternion(player.quaternion);
  camera.position.lerp(player.position.clone().add(camOff), 0.12);
  camera.lookAt(player.position.clone().add(new THREE.Vector3(0, 2.5, 0)));
  renderer.render(scene, camera);
}
animate();
initCloud().then(() => loadGame("weird")).then((s) => { if (s?.state?.selectedId) { const f = CREATURES.find((x) => x.id === s.state.selectedId); if (f) { score = s.state.score || 0; selectCreature(f); document.getElementById("selectModal").classList.remove("open"); } } }).catch(() => {});
