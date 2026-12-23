import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function showErr(msg) {
  const el = document.getElementById("errBox");
  if (!el) return;
  el.textContent = "Error: " + msg;
  el.style.display = "block";
}
window.addEventListener("error", (e) => showErr(e.message || "Script error"));
window.addEventListener("unhandledrejection", (e) => showErr(String(e.reason || "Promise error")));

export function getName() { return localStorage.getItem("rbx_name") || "Anin"; }
export function setName(v) { localStorage.setItem("rbx_name", (v || "").trim() || "Anin"); }
export function getCoins() { return Number(localStorage.getItem("rbx_coins") || 100); }
export function addCoins(n) {
  const v = Math.max(0, getCoins() + n);
  localStorage.setItem("rbx_coins", String(v));
  return v;
}

export function createScene(sky = 0x38bdf8, camPos = [14, 11, 16]) {
  const container = document.getElementById("stage");
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(sky);

  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.2, 600);
  camera.position.set(...camPos);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  container.innerHTML = "";
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI * 0.49;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.3));
  const sun = new THREE.DirectionalLight(0xfffbeb, 1.8);
  sun.position.set(20, 35, 18);
  scene.add(sun);

  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(80, 1, 80),
    new THREE.MeshStandardMaterial({ color: 0x22c55e })
  );
  floor.position.y = -0.5;
  scene.add(floor);

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  return { scene, camera, renderer, controls, sun };
}

export function makeAvatar(color = 0x38bdf8) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, 0.6), new THREE.MeshStandardMaterial({ color }));
  body.position.y = 1.75;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), new THREE.MeshStandardMaterial({ color: 0xfbbf24 }));
  head.position.y = 2.95;
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.1, 0.48), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
  legL.position.set(-0.28, 0.55, 0);
  const legR = legL.clone();
  legR.position.x = 0.28;
  g.add(body, head, legL, legR);
  g.userData = { legL, legR, step: 0 };
  return g;
}

export function bindWASD(avatar, controls, speed = 10) {
  const keys = {};
  window.addEventListener("keydown", (e) => { keys[e.key.toLowerCase()] = true; });
  window.addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });

  return (dt) => {
    const f = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0);
    const s = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
    const dir = new THREE.Vector3();
    controls.target.subVectors(controls.target, controls.object.position);
    dir.copy(controls.target); dir.y = 0;
    if (dir.lengthSq() < 0.001) dir.set(0, 0, -1);
    dir.normalize();
    const right = new THREE.Vector3().crossVectors(dir, THREE.Object3D.DEFAULT_UP).normalize();
    const move = new THREE.Vector3().addScaledVector(dir, f).addScaledVector(right, s);
    if (move.lengthSq() > 0.001) {
      move.normalize();
      avatar.position.addScaledVector(move, speed * dt);
      avatar.rotation.y = Math.atan2(move.x, move.z);
      avatar.userData.step += dt * 12;
    } else {
      avatar.userData.step = 0;
    }
    const sw = Math.sin(avatar.userData.step) * 0.65;
    avatar.userData.legL.rotation.x = sw;
    avatar.userData.legR.rotation.x = -sw;
    controls.target.lerp(avatar.position.clone().add(new THREE.Vector3(0, 2, 0)), 0.15);
    controls.update();
  };
}
