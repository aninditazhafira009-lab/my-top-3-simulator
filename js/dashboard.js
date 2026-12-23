import {
  soundEngine,
  STORAGE_KEYS,
  getQuality,
  setQuality,
  getRendererPixelRatio,
  readRoomState
} from "./audio-engine.js";

const THREE = window.THREE;

function hydrateStats() {
  const w = readRoomState(STORAGE_KEYS.warteg, { day: 1, money: 250000, rating: 5.0 });
  const s = readRoomState(STORAGE_KEYS.sims, { day: 1, money: 5000000, relationship: 50 });
  const d = readRoomState(STORAGE_KEYS.dragon, { realm: "air", creature: "Naga Night Fury", score: 0 });

  document.getElementById("w-day").textContent = "Hari " + w.day + "/7";
  document.getElementById("w-money").textContent = "Rp " + Number(w.money).toLocaleString("id-ID");
  document.getElementById("w-rating").textContent = "⭐ " + Number(w.rating).toFixed(1);

  document.getElementById("s-day").textContent = "Hari " + s.day;
  document.getElementById("s-money").textContent = "Rp " + Number(s.money).toLocaleString("id-ID");
  document.getElementById("s-rel").textContent = "Relasi " + Math.round(s.relationship) + "%";

  document.getElementById("d-realm").textContent = d.realm.toUpperCase();
  document.getElementById("d-creature").textContent = d.creature;
  document.getElementById("d-score").textContent = "Skor " + d.score;
}

function createPreviewScene(canvasId, builder) {
  const canvas = document.getElementById(canvasId);
  if (!canvas || !THREE) return;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(getRendererPixelRatio());
  renderer.shadowMap.enabled = getQuality() === "high";

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, canvas.clientWidth / Math.max(1, canvas.clientHeight), 0.1, 120);
  const { update } = builder(scene, camera);

  function resize() {
    const w = canvas.clientWidth || 360;
    const h = canvas.clientHeight || 220;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize();
  window.addEventListener("resize", resize);

  const clock = new THREE.Clock();
  function tick() {
    requestAnimationFrame(tick);
    update(clock.getElapsedTime());
    renderer.render(scene, camera);
  }
  tick();
}

function initPreviews() {
  // Preview 1: Warung Isometric
  createPreviewScene("previewWarteg", (scene, camera) => {
    camera.position.set(8.5, 7.2, 9.2);
    camera.lookAt(0, 1.2, 0);
    scene.add(new THREE.HemisphereLight(0xfff1d6, 0x3f6212, 1.1));
    const sun = new THREE.DirectionalLight(0xffedd5, 1.8);
    sun.position.set(8, 14, 6);
    scene.add(sun);

    const floor = new THREE.Mesh(new THREE.BoxGeometry(9, 0.4, 7), new THREE.MeshStandardMaterial({ color: 0xd6b88c, roughness: 0.8 }));
    floor.position.y = -0.2;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(6.6, 2.2, 4), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.6 }));
    roof.position.set(0, 4.4, -0.4);
    roof.rotation.y = Math.PI / 4;
    const fridge = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 1.2), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 }));
    fridge.position.set(-3.2, 1.2, -1.8);
    const steam = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 }));
    steam.position.set(1.2, 2.1, 0.4);
    scene.add(floor, roof, fridge, steam);

    return {
      update(t) {
        steam.position.y = 2.0 + (t % 1.8) * 0.9;
        steam.scale.setScalar(0.7 + (t % 1.8) * 0.45);
        floor.rotation.y = Math.sin(t * 0.35) * 0.08;
      }
    };
  });

  // Preview 2: Suburban House
  createPreviewScene("previewSims", (scene, camera) => {
    camera.position.set(9.5, 7.6, 10.5);
    camera.lookAt(0, 1.3, 0);
    scene.add(new THREE.HemisphereLight(0xfef3c7, 0x1e293b, 1.1));
    const key = new THREE.DirectionalLight(0xfffbeb, 1.7);
    key.position.set(10, 15, 8);
    scene.add(key);

    const lawn = new THREE.Mesh(new THREE.BoxGeometry(10, 0.4, 9), new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.9 }));
    lawn.position.y = -0.2;
    const house = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.2, 4.4), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 }));
    house.position.y = 1.6;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.5, 2.1, 4), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 }));
    roof.position.y = 4.2;
    roof.rotation.y = Math.PI / 4;
    const plumbob = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a }));
    plumbob.position.set(0, 6.2, 0);
    scene.add(lawn, house, roof, plumbob);

    return {
      update(t) {
        plumbob.rotation.y = t * 2.2;
        plumbob.position.y = 6.2 + Math.sin(t * 3) * 0.25;
      }
    };
  });

  // Preview 3: Dragon & Realms
  createPreviewScene("previewDragon", (scene, camera) => {
    scene.background = new THREE.Color(0x09162b);
    camera.position.set(0, 4.2, 12.5);
    camera.lookAt(0, 1.2, 0);
    scene.add(new THREE.HemisphereLight(0x7dd3fc, 0x0f172a, 1.2));
    const rim = new THREE.PointLight(0x38bdf8, 22, 35);
    rim.position.set(0, 5, 4);
    scene.add(rim);

    const dragon = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.85, 3.8, 8, 12), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35, metalness: 0.25 }));
    body.rotation.x = Math.PI / 2;
    const wingL = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.12, 2.2), new THREE.MeshStandardMaterial({ color: 0x1e293b, side: THREE.DoubleSide }));
    wingL.position.set(-2.9, 0.4, 0.2);
    const wingR = wingL.clone();
    wingR.position.x = 2.9;
    dragon.add(body, wingL, wingR);
    scene.add(dragon);

    return {
      update(t) {
        dragon.position.y = 1.2 + Math.sin(t * 2.1) * 0.6;
        const flap = Math.sin(t * 5.2) * 0.55;
        wingL.rotation.z = flap;
        wingR.rotation.z = -flap;
      }
    };
  });
}

hydrateStats();
initPreviews();

const qSelect = document.getElementById("qualitySelect");
qSelect.value = getQuality();
qSelect.addEventListener("change", () => {
  soundEngine.playClick();
  setQuality(qSelect.value);
  location.reload();
});

const muteBtn = document.getElementById("muteBtn");
function syncMuteLabel() {
  muteBtn.textContent = soundEngine.muted ? "🔇 Audio Mati" : "🔊 Audio Aktif";
  muteBtn.classList.toggle("active", !soundEngine.muted);
}
syncMuteLabel();
muteBtn.addEventListener("click", () => {
  soundEngine.setMuted(!soundEngine.muted);
  syncMuteLabel();
  soundEngine.playClick();
});

document.querySelectorAll("a, button").forEach((el) => {
  el.addEventListener("pointerdown", () => soundEngine.ensureContext());
});
