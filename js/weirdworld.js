import { initCloud, loadGame, saveGame, resetGame } from "./supabase.js";

const CREATURES = [
  // UDARA (Naga macam-macam + Unicorn)
  { id: "dragon-fire", realm: "air", label: "Naga Api", icon: "🐉", color: 0xb91c1c, wing: 0xf97316, y: 14, speed: 24, scale: 1.3 },
  { id: "dragon-ice", realm: "air", label: "Naga Es", icon: "🐲", color: 0x0284c7, wing: 0xbae6fd, y: 15, speed: 25, scale: 1.25 },
  { id: "dragon-shadow", realm: "air", label: "Naga Bayangan", icon: "🦇", color: 0x4c1d95, wing: 0xa78bfa, y: 16, speed: 27, scale: 1.35 },
  { id: "unicorn", realm: "air", label: "Unicorn", icon: "🦄", color: 0xfdf2f8, wing: 0xf472b6, y: 12, speed: 22, scale: 1.0 },
  // DARAT
  { id: "troy", realm: "land", label: "Troy", icon: "🐴", color: 0x92400e, wing: null, y: 2.2, speed: 20, scale: 1.2 },
  { id: "titan", realm: "land", label: "Titan", icon: "🗿", color: 0x475569, wing: null, y: 5.5, speed: 15, scale: 2.5 },
  { id: "pegasus", realm: "land", label: "Pegasus", icon: "🐎", color: 0xffffff, wing: 0xe2e8f0, y: 2.5, speed: 24, scale: 1.15 },
  // AIR
  { id: "megalodon", realm: "water", label: "Megalodon", icon: "🦈", color: 0x334155, wing: null, y: 1.0, speed: 26, scale: 1.9 },
  { id: "water-dino", realm: "water", label: "Dinosaurus Air", icon: "🦕", color: 0x0f766e, wing: null, y: 1.2, speed: 21, scale: 1.7 },
  { id: "kraken", realm: "water", label: "Kraken", icon: "🐙", color: 0x7e22ce, wing: null, y: 1.0, speed: 19, scale: 2.0 }
];

const container = document.getElementById("threeContainer");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x5bb5f0);
scene.fog = new THREE.FogExp2(0x7cc4f5, 0.0045);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 600);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
container.appendChild(renderer.domElement);

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Pencahayaan cerah seperti Dragon Simulator
scene.add(new THREE.AmbientLight(0xffffff, 0.65));
const sun = new THREE.DirectionalLight(0xfff5d6, 1.2);
sun.position.set(60, 100, 40);
scene.add(sun);

// Daratan rumput hijau
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(360, 360),
  new THREE.MeshStandardMaterial({ color: 0x6b8e23, roughness: 0.9 })
);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

// Laut biru luas
const sea = new THREE.Mesh(
  new THREE.PlaneGeometry(500, 500),
  new THREE.MeshStandardMaterial({ color: 0x1d8cf8, transparent: true, opacity: 0.82 })
);
sea.rotation.x = -Math.PI / 2;
sea.position.set(0, -0.5, -180);
scene.add(sea);

// Tebing batu & desa kecil di bawah
for (let i = 0; i < 12; i++) {
  const cliff = new THREE.Mesh(
    new THREE.ConeGeometry(16 + Math.random() * 14, 34 + Math.random() * 30, 6),
    new THREE.MeshStandardMaterial({ color: 0x8d6e63 })
  );
  cliff.position.set(-120 + i * 24, 15, 70 + (Math.random() - 0.5) * 40);
  scene.add(cliff);
}
for (let i = 0; i < 8; i++) {
  const house = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(8, 6, 8), new THREE.MeshStandardMaterial({ color: 0xfef3c7 }));
  base.position.y = 3;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.8, 5, 4), new THREE.MeshStandardMaterial({ color: 0xc2410c }));
  roof.position.y = 8;
  roof.rotation.y = Math.PI / 4;
  house.add(base, roof);
  house.position.set(-40 + i * 16, 0, -25 + (i % 2) * 18);
  scene.add(house);
}

// Barang-barang yang bisa diambil
const pickups = [];
for (let i = 0; i < 10; i++) {
  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.4),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x713f12 })
  );
  gem.position.set((Math.random() - 0.5) * 90, 2, (Math.random() - 0.5) * 90);
  scene.add(gem);
  pickups.push(gem);
}

function buildCreatureMesh(c) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 1.5, 4.8),
    new THREE.MeshStandardMaterial({ color: c.color })
  );
  g.add(body);

  const head = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 1.4, 2.0),
    new THREE.MeshStandardMaterial({ color: c.color })
  );
  head.position.set(0, 0.8, 3.0);
  g.add(head);

  if (c.wing) {
    const wGeo = new THREE.BoxGeometry(5.5, 0.18, 2.4);
    const wMat = new THREE.MeshStandardMaterial({ color: c.wing, side: THREE.DoubleSide });
    const leftWing = new THREE.Mesh(wGeo, wMat);
    leftWing.position.set(-3.4, 0.6, 0.2);
    const rightWing = new THREE.Mesh(wGeo, wMat);
    rightWing.position.set(3.4, 0.6, 0.2);
    g.add(leftWing, rightWing);
    g.userData.wings = [leftWing, rightWing];
  }
  g.scale.setScalar(c.scale);
  return g;
}

// Makhluk NPC lain supaya dunia tetap ramai
const npcs = CREATURES.map((c, i) => {
  const mesh = buildCreatureMesh(c);
  mesh.position.set(-45 + (i % 5) * 22, c.y, -40 + Math.floor(i / 5) * 45);
  scene.add(mesh);
  return { mesh, data: c, angle: Math.random() * Math.PI * 2 };
});

let selected = CREATURES[0];
let playerMesh = buildCreatureMesh(selected);
playerMesh.position.set(0, selected.y, 15);
scene.add(playerMesh);

const keys = {};
window.addEventListener("keydown", e => keys[e.key.toLowerCase()] = true);
window.addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);

function selectCreature(c) {
  selected = c;
  scene.remove(playerMesh);
  playerMesh = buildCreatureMesh(c);
  playerMesh.position.set(0, c.y, 15);
  scene.add(playerMesh);
  document.getElementById("hudAvatar").textContent = c.icon;
  document.getElementById("hudCharLabel").textContent = `${c.label} (${c.realm.toUpperCase()})`;
  document.getElementById("selectModal").classList.remove("open");
  saveGame("weird", { day_number: 1, state: { selectedId: c.id, selectedLabel: c.label } });
}

window.filterRealm = (realm) => {
  const grid = document.getElementById("creatureGrid");
  grid.innerHTML = "";
  CREATURES.filter(c => c.realm === realm).forEach(c => {
    const btn = document.createElement("button");
    btn.className = "btn btn-ghost";
    btn.style.flexDirection = "column";
    btn.style.padding = "14px";
    btn.innerHTML = `<span style="font-size:1.8rem;">${c.icon}</span><b>${c.label}</b>`;
    btn.onclick = () => selectCreature(c);
    grid.appendChild(btn);
  });
};
window.filterRealm("air");

document.getElementById("btnChooseChar").onclick = () => {
  document.getElementById("selectModal").classList.add("open");
};
document.getElementById("btnResetWeird").onclick = async () => {
  if (!confirm("Reset progres Pov WeirdWorld?")) return;
  await resetGame("weird");
  location.reload();
};

document.getElementById("actJump").onclick = () => { playerMesh.position.y += 4; };
document.getElementById("actUp").onclick = () => { playerMesh.position.y += 3; };
document.getElementById("actDown").onclick = () => { playerMesh.position.y = Math.max(1, playerMesh.position.y - 3); };
document.getElementById("actGrab").onclick = () => {
  pickups.forEach(p => {
    if (p.visible && p.position.distanceTo(playerMesh.position) < 12) p.visible = false;
  });
};
document.getElementById("actDash").onclick = () => { playerMesh.translateZ(8); };
document.getElementById("actRoar").onclick = () => { playerMesh.rotation.y += 0.5; };

let clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, clock.getDelta());
  const t = performance.now() * 0.006;

  const speed = selected.speed * (keys["shift"] ? 1.9 : 1);
  if (keys["w"] || keys["arrowup"]) playerMesh.translateZ(speed * dt);
  if (keys["s"] || keys["arrowdown"]) playerMesh.translateZ(-speed * dt * 0.6);
  if (keys["a"] || keys["arrowleft"]) playerMesh.rotation.y += 2.2 * dt;
  if (keys["d"] || keys["arrowright"]) playerMesh.rotation.y -= 2.2 * dt;
  if (keys[" "]) playerMesh.position.y += 12 * dt;
  if (keys["c"]) playerMesh.position.y = Math.max(1, playerMesh.position.y - 12 * dt);

  if (playerMesh.userData.wings) {
    playerMesh.userData.wings[0].rotation.z = Math.sin(t) * 0.5;
    playerMesh.userData.wings[1].rotation.z = -Math.sin(t) * 0.5;
  }

  npcs.forEach(n => {
    n.angle += dt * 0.4;
    n.mesh.position.x += Math.cos(n.angle) * dt * 6;
    n.mesh.position.z += Math.sin(n.angle) * dt * 6;
    n.mesh.rotation.y = -n.angle;
    if (n.mesh.userData.wings) {
      n.mesh.userData.wings[0].rotation.z = Math.sin(t * 1.2) * 0.5;
      n.mesh.userData.wings[1].rotation.z = -Math.sin(t * 1.2) * 0.5;
    }
  });

  // Kamera third-person mengikuti belakang makhluk
  const offset = new THREE.Vector3(0, 7 * Math.min(selected.scale, 1.8), -16 * Math.min(selected.scale, 1.8));
  offset.applyQuaternion(playerMesh.quaternion);
  camera.position.lerp(playerMesh.position.clone().add(offset), 0.12);
  camera.lookAt(playerMesh.position);

  renderer.render(scene, camera);
}

(async () => {
  await initCloud();
  const saved = await loadGame("weird");
  if (saved?.state?.selectedId) {
    const found = CREATURES.find(c => c.id === saved.state.selectedId);
    if (found) selectCreature(found);
  }
  animate();
})();