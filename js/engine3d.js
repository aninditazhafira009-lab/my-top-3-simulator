import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const gltfLoader = new GLTFLoader();

export async function tryLoadGlb(url) {
  try {
    const gltf = await gltfLoader.loadAsync(url);
    gltf.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return gltf.scene;
  } catch {
    return null;
  }
}

export function makeCanvasTex(drawFn, size = 256, repeat = [1, 1]) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = size;
  drawFn(cv.getContext("2d"), size);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  return tex;
}

export function texturesPack() {
  const tile = makeCanvasTex((ctx, s) => {
    ctx.fillStyle = "#f5efe6"; ctx.fillRect(0, 0, s, s);
    const step = s / 4;
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? "#fffaf2" : "#eadbc8";
      ctx.fillRect(x * step + 2, y * step + 2, step - 4, step - 4);
      ctx.strokeStyle = "rgba(120,83,56,0.22)"; ctx.strokeRect(x * step, y * step, step, step);
    }
  }, 256, [6, 5]);

  const wood = makeCanvasTex((ctx, s) => {
    ctx.fillStyle = "#6b3e1e"; ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 42; i++) {
      ctx.strokeStyle = i % 2 ? "rgba(38,18,6,0.35)" : "rgba(166,112,68,0.25)";
      ctx.lineWidth = 2 + (i % 3);
      ctx.beginPath();
      const y = (i / 42) * s;
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(s * 0.33, y + 10, s * 0.66, y - 10, s, y);
      ctx.stroke();
    }
  }, 256, [3, 1]);

  const crispy = makeCanvasTex((ctx, s) => {
    ctx.fillStyle = "#c26a19"; ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 420; i++) {
      const x = Math.random() * s, y = Math.random() * s, r = 2 + Math.random() * 7;
      ctx.fillStyle = Math.random() > 0.45 ? "#e59a2d" : "#7c340b";
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  }, 256, [2, 2]);

  const scales = makeCanvasTex((ctx, s) => {
    ctx.fillStyle = "#111827"; ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "rgba(56,189,248,0.45)"; ctx.lineWidth = 2;
    for (let y = 0; y < s; y += 24) for (let x = 0; x < s; x += 24) {
      ctx.beginPath(); ctx.arc(x + (y % 48 ? 12 : 0), y, 13, 0, Math.PI); ctx.stroke();
    }
  }, 256, [4, 4]);

  return { tile, wood, crispy, scales };
}

export function makeStage(container, { sky = 0x87ceeb, camPos = [11, 7.5, 13], target = [0, 1.3, 0] } = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(sky);
  scene.fog = new THREE.FogExp2(sky, 0.006);

  const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.15, 900);
  camera.position.set(...camPos);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  container.innerHTML = "";
  container.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 2.5;
  controls.maxDistance = 140;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.target.set(...target);

  const hemi = new THREE.HemisphereLight(0xfffbeb, 0x334155, 1.1);
  const key = new THREE.DirectionalLight(0xfff3d6, 2.3);
  key.position.set(16, 26, 14);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0005;
  const rim = new THREE.DirectionalLight(0x93c5fd, 0.75);
  rim.position.set(-18, 10, -14);
  scene.add(hemi, key, rim);

  addEventListener("resize", () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  return { scene, camera, renderer, controls, key, hemi };
}

export function makeFoodMesh(name, texPack) {
  const g = new THREE.Group();
  const k = name.toLowerCase();

  if (k.includes("nutrisari") || k.includes("teh") || k.includes("jeruk") || k.includes("pop ice") || k.includes("marimas") || k.includes("jasjus") || k.includes("kopi") || k.includes("campur") || k.includes("kelapa")) {
    const col = k.includes("nutrisari") || k.includes("jeruk") || k.includes("marimas") ? 0xf97316
      : k.includes("pop ice") && k.includes("coklat") ? 0x451a03
      : k.includes("pop ice") || k.includes("campur") ? 0xf472b6
      : k.includes("kopi") ? 0x3b1d0e
      : k.includes("anggur") ? 0x7e22ce
      : k.includes("melon") ? 0x22c55e
      : 0xd97706;
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.17, 0.62, 24, 1, true),
      new THREE.MeshPhysicalMaterial({ color: col, transmission: 0.45, roughness: 0.12, ior: 1.38, side: THREE.DoubleSide })
    );
    cup.position.y = 0.31;
    const lid = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 10, 24), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }));
    lid.rotation.x = Math.PI / 2; lid.position.y = 0.62;
    const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.52, 10), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 }));
    straw.position.set(0.06, 0.72, -0.02); straw.rotation.z = -0.22;
    g.add(cup, lid, straw);
    return g;
  }

  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.4, 0.07, 28), new THREE.MeshStandardMaterial({ color: 0xfefefe, roughness: 0.22, metalness: 0.05 }));
  g.add(plate);

  if (k === "nasi") {
    const rice = new THREE.Mesh(new THREE.SphereGeometry(0.32, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88 }));
    rice.position.y = 0.04; g.add(rice);
  } else if (k.includes("ayam") || k.includes("bebek")) {
    const mat = new THREE.MeshStandardMaterial({ map: texPack.crispy, color: k.includes("bakar") ? 0x8c3b12 : 0xe59a2d, roughness: 0.45 });
    const drum = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.34, 8, 14), mat);
    drum.rotation.z = Math.PI / 2.3; drum.position.set(0.04, 0.16, 0);
    const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.28, 8), new THREE.MeshStandardMaterial({ color: 0xfef3c7 }));
    bone.rotation.z = Math.PI / 2.3; bone.position.set(-0.24, 0.1, 0);
    g.add(drum, bone);
  } else if (k.includes("telur")) {
    const egg = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.12, 24), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.38 }));
    egg.position.y = 0.09; g.add(egg);
  } else if (k.includes("sop") || k.includes("soto") || k.includes("lodeh")) {
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.24, 0.24, 24), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 }));
    bowl.position.y = 0.14;
    const soup = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 24), new THREE.MeshStandardMaterial({ color: k.includes("soto") ? 0xeab308 : 0x84cc16, roughness: 0.12 }));
    soup.position.y = 0.25; g.add(bowl, soup);
  } else {
    const chunk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), new THREE.MeshStandardMaterial({ color: k.includes("rendang") ? 0x5c230e : 0xa16207, roughness: 0.55 }));
    chunk.position.y = 0.18; g.add(chunk);
  }
  return g;
}

export function makeParticles(scene, count = 48, color = 0xf8fafc, size = 0.22) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const life = new Float32Array(count);
  for (let i = 0; i < count; i++) { life[i] = Math.random(); }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.55, depthWrite: false });
  const pts = new THREE.Points(geo, mat);
  scene.add(pts);
  return { pts, pos, life, count };
}

export function updateSmokeParticles(sys, origin, dt, active) {
  const { pos, life, count } = sys;
  for (let i = 0; i < count; i++) {
    life[i] += dt * (active ? 0.65 : 0.15);
    if (life[i] >= 1) {
      life[i] = 0;
      pos[i * 3] = origin.x + (Math.random() - 0.5) * 0.9;
      pos[i * 3 + 1] = origin.y;
      pos[i * 3 + 2] = origin.z + (Math.random() - 0.5) * 0.9;
    } else {
      pos[i * 3 + 1] += dt * (active ? 1.8 : 0.2);
      pos[i * 3] += Math.sin(life[i] * 8 + i) * dt * 0.35;
    }
    if (!active) pos[i * 3 + 1] = -999;
  }
  sys.pts.geometry.attributes.position.needsUpdate = true;
}
