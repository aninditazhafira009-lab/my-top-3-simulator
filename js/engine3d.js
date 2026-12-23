import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function makeStage(container, { sky = 0x7dd3fc, camPos = [14, 10, 16], target = [0, 1.5, 0] } = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(sky);
  scene.fog = new THREE.FogExp2(sky, 0.008);

  const camera = new THREE.PerspectiveCamera(52, innerWidth / innerHeight, 0.2, 800);
  camera.position.set(...camPos);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.innerHTML = "";
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 3;
  controls.maxDistance = 120;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.target.set(...target);

  const hemi = new THREE.HemisphereLight(0xffffff, 0x334155, 1.25);
  const sun = new THREE.DirectionalLight(0xfff7ed, 2.0);
  sun.position.set(22, 34, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  scene.add(hemi, sun);

  addEventListener("resize", () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  return { scene, camera, renderer, controls, sun };
}

export function makeStylizedPerson({ skin = 0xf1c27d, hair = 0x1e1b4b, shirt = 0xec4899, pants = 0x1e293b, apron = null, name = "" } = {}) {
  const g = new THREE.Group();
  const mSkin = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.55 });
  const mHair = new THREE.MeshStandardMaterial({ color: hair, roughness: 0.45 });
  const mShirt = new THREE.MeshStandardMaterial({ color: shirt, roughness: 0.5 });
  const mPants = new THREE.MeshStandardMaterial({ color: pants, roughness: 0.7 });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.65, 6, 12), mShirt);
  torso.position.y = 1.35;
  if (apron) {
    const ap = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.85, 0.42), new THREE.MeshStandardMaterial({ color: apron }));
    ap.position.set(0, 1.25, 0.14);
    g.add(ap);
  }
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 18), mSkin);
  head.position.y = 2.22;
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.41, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), mHair);
  hairCap.position.set(0, 2.3, -0.05);

  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.52, 4, 8), mSkin);
  armL.position.set(-0.48, 1.42, 0);
  const armR = armL.clone(); armR.position.x = 0.48;
  const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.68, 4, 8), mPants);
  legL.position.set(-0.18, 0.46, 0);
  const legR = legL.clone(); legR.position.x = 0.18;

  const carrySlot = new THREE.Group();
  carrySlot.position.set(0.46, 1.22, 0.58);

  g.add(torso, head, hairCap, armL, armR, legL, legR, carrySlot);

  if (name) {
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 64;
    const cx = cv.getContext("2d");
    cx.fillStyle = "rgba(15,23,42,0.82)"; cx.fillRect(8, 10, 240, 44);
    cx.fillStyle = "#fde047"; cx.font = "bold 24px sans-serif"; cx.textAlign = "center"; cx.fillText(name, 128, 40);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true }));
    sp.scale.set(2.4, 0.6, 1); sp.position.y = 2.95;
    g.add(sp);
  }

  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData = { armL, armR, legL, legR, carrySlot, walk: 0 };
  return g;
}

export function bindCharacterController(actor, controls, { speed = 7.5, bounds = 26, followCamera = true } = {}) {
  const keys = {};
  let vy = 0, grounded = true;
  addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase(); keys[k] = true;
    if (e.code === "Space" && grounded) { vy = 10.5; grounded = false; }
  });
  addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });

  return (dt) => {
    const fwd = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0);
    const side = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
    const camDir = new THREE.Vector3().subVectors(controls.target, controls.object.position);
    camDir.y = 0; if (camDir.lengthSq() < 0.001) camDir.set(0, 0, -1); camDir.normalize();
    const camRight = new THREE.Vector3().crossVectors(camDir, THREE.Object3D.DEFAULT_UP).normalize();
    const move = new THREE.Vector3().addScaledVector(camDir, fwd).addScaledVector(camRight, side);

    const spd = speed * (keys.shift ? 1.65 : 1);
    if (move.lengthSq() > 0.001) {
      move.normalize();
      actor.position.addScaledVector(move, spd * dt);
      actor.rotation.y = Math.atan2(move.x, move.z);
      actor.userData.walk += dt * (keys.shift ? 15 : 10);
    } else {
      actor.userData.walk = 0;
    }

    const sw = Math.sin(actor.userData.walk) * 0.6;
    actor.userData.legL.rotation.x = sw; actor.userData.legR.rotation.x = -sw;
    actor.userData.armL.rotation.x = -sw * 0.5;
    actor.userData.armR.rotation.x = actor.userData.carrySlot.children.length ? -0.8 : sw * 0.5;

    vy -= 26 * dt; actor.position.y += vy * dt;
    if (actor.position.y <= 0) { actor.position.y = 0; vy = 0; grounded = true; }
    actor.position.x = Math.max(-bounds, Math.min(bounds, actor.position.x));
    actor.position.z = Math.max(-bounds, Math.min(bounds, actor.position.z));

    if (followCamera) {
      const prev = controls.target.clone();
      controls.target.lerp(actor.position.clone().add(new THREE.Vector3(0, 1.8, 0)), 0.14);
      controls.object.position.add(controls.target.clone().sub(prev));
    }
    controls.update();
  };
}
