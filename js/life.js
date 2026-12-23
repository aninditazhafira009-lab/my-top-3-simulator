import * as THREE from "three";
import { initSession, persistSave, applyTheme, showToast } from "./supabase-save.js";
import { makeStage, texturesPack } from "./engine3d.js";

const sess = await initSession();
let st = sess.data;
applyTheme(st.ui_theme);
const life = { energy: 80, hunger: 75, hygiene: 85, social: 70, ...(st.payload?.sims || {}) };

const tex = texturesPack();
const { scene, camera, renderer, controls, key } = makeStage(document.getElementById("stage"), { sky: 0x93c5fd, camPos: [14, 10, 16], target: [0, 1.4, 0] });

const yard = new THREE.Mesh(new THREE.BoxGeometry(34, 0.3, 30), new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.85 }));
yard.position.y = -0.15; yard.receiveShadow = true; scene.add(yard);
const floor = new THREE.Mesh(new THREE.BoxGeometry(17, 0.35, 13), new THREE.MeshStandardMaterial({ map: tex.tile, roughness: 0.35 }));
floor.position.set(0, 0.17, -1); floor.receiveShadow = true; scene.add(floor);

const interactables = [];
function addProp(geo, mat, pos, label, action) {
  const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.castShadow = true; m.receiveShadow = true;
  m.userData = { label, action }; scene.add(m); interactables.push(m); return m;
}
addProp(new THREE.BoxGeometry(3.2, 0.75, 3.6), new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.6 }), [-5.4, 0.7, -4.2], "Kasur", "sleep");
addProp(new THREE.BoxGeometry(3.8, 0.95, 1.35), new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.55 }), [4.6, 0.82, -4.2], "Sofa", "chat");
addProp(new THREE.BoxGeometry(3.0, 0.9, 1.9), new THREE.MeshStandardMaterial({ map: tex.wood, roughness: 0.45 }), [0, 0.78, -1.8], "Meja Makan", "eat");
addProp(new THREE.BoxGeometry(8.2, 0.28, 5.2), new THREE.MeshPhysicalMaterial({ color: 0x0ea5e9, roughness: 0.08, transmission: 0.45 }), [0, 0.16, 9.2], "Kolam Renang", "bath");

// Cutaway dinding belakang & samping
const walls = [
  new THREE.Mesh(new THREE.BoxGeometry(17, 4.2, 0.3), new THREE.MeshStandardMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.85 })),
  new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.2, 13), new THREE.MeshStandardMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.85 }))
];
walls[0].position.set(0, 2.1, -7.4); walls[1].position.set(-8.4, 2.1, -1);
scene.add(...walls);

function makePerson(shirt, name) {
  const g = new THREE.Group();
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.62, 6, 12), new THREE.MeshStandardMaterial({ color: shirt, roughness: 0.5 })); torso.position.y = 1.32;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 20), new THREE.MeshStandardMaterial({ color: 0xf1c27d })); head.position.y = 2.18;
  const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.64, 4, 8), new THREE.MeshStandardMaterial({ color: 0x1e293b })); legL.position.set(-0.18, 0.44, 0);
  const legR = legL.clone(); legR.position.x = 0.18;
  const cv = document.createElement("canvas"); cv.width = 220; cv.height = 56; const cx = cv.getContext("2d");
  cx.fillStyle = "rgba(15,23,42,0.82)"; cx.fillRect(4, 6, 212, 44); cx.fillStyle = "#fde047"; cx.font = "bold 22px sans-serif"; cx.textAlign = "center"; cx.fillText(name, 110, 36);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true })); sp.scale.set(2.2, 0.55, 1); sp.position.y = 2.9;
  g.add(torso, head, legL, legR, sp);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData = { legL, legR, walk: 0, name, action: "chat" };
  return g;
}

const me = makePerson(0xec4899, st.player_name); me.position.set(0, 0.35, 2.2); scene.add(me);
const npcs = [
  { name: "Raka", mesh: makePerson(0x38bdf8, "Raka"), pos: [3.2, 0.35, 1.8] },
  { name: "Nadia", mesh: makePerson(0xfbbf24, "Nadia"), pos: [-3.2, 0.35, 1.6] },
  { name: "Bima", mesh: makePerson(0x22c55e, "Bima"), pos: [0.5, 0.35, -3.5] }
];
npcs.forEach((n) => { n.mesh.position.set(...n.pos); scene.add(n.mesh); interactables.push(n.mesh); });

let walkTarget = null, pendingAction = null;
const keys = {};
addEventListener("keydown", (e) => keys[e.key.toLowerCase()] = true);
addEventListener("keyup", (e) => keys[e.key.toLowerCase()] = false);

function sync() {
  document.getElementById("sDay").textContent = "Day " + st.sims_day;
  document.getElementById("sCash").textContent = "Rp " + Number(st.sims_cash).toLocaleString("id-ID");
  document.getElementById("sRel").textContent = "Relasi " + st.sims_relationship + "%";
  document.getElementById("bE").style.width = life.energy + "%";
  document.getElementById("bH").style.width = life.hunger + "%";
  document.getElementById("bHy").style.width = life.hygiene + "%";
  document.getElementById("bS").style.width = life.social + "%";
}

async function runAction(kind, label = "") {
  if (kind === "sleep") { st.sims_day += 1; life.energy = 100; document.getElementById("chatLog").textContent = `${st.player_name} bangun segar di Day ${st.sims_day}.`; showToast("Day " + st.sims_day); }
  else if (kind === "eat") { life.hunger = Math.min(100, life.hunger + 28); st.sims_cash = Math.max(0, st.sims_cash - 25000); document.getElementById("chatLog").textContent = `${st.player_name} makan di meja makan.`; showToast("Lapar berkurang!"); }
  else if (kind === "bath") { life.hygiene = 100; document.getElementById("chatLog").textContent = `${st.player_name} menyegarkan diri di kolam.`; showToast("Kebersihan 100%!"); }
  else { const who = label || npcs[Math.floor(Math.random() * npcs.length)].name; life.social = Math.min(100, life.social + 16); st.sims_relationship = Math.min(100, st.sims_relationship + 6); document.getElementById("chatLog").textContent = `${st.player_name} ngobrol dengan ${who}: "Seru ya hari ini!"`; showToast("Ngobrol dengan " + who); }
  st = (await persistSave({ sims_day: st.sims_day, sims_cash: st.sims_cash, sims_relationship: st.sims_relationship, payload: { ...st.payload, sims: life } })).data;
  sync();
}

const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
renderer.domElement.addEventListener("pointerdown", (e) => {
  if (e.button !== 0) return;
  ptr.x = (e.clientX / innerWidth) * 2 - 1; ptr.y = -(e.clientY / innerHeight) * 2 + 1;
  ray.setFromCamera(ptr, camera);
  const hit = ray.intersectObjects(interactables, true)[0];
  if (hit) {
    let obj = hit.object; while (obj.parent && !obj.userData.action) obj = obj.parent;
    if (obj.userData.action) {
      walkTarget = new THREE.Vector3(obj.position.x, 0.35, obj.position.z + (obj.userData.name ? 1.4 : 0));
      pendingAction = { kind: obj.userData.action, label: obj.userData.name || obj.userData.label };
      showToast("Jalan ke " + (obj.userData.name || obj.userData.label));
    }
  }
});

document.getElementById("actSleep").onclick = () => runAction("sleep");
document.getElementById("actEat").onclick = () => runAction("eat");
document.getElementById("actBath").onclick = () => runAction("bath");
document.getElementById("actChat").onclick = () => runAction("chat");
let night = false;
document.getElementById("toggleTime").onclick = () => { night = !night; key.intensity = night ? 0.25 : 2.3; scene.background = new THREE.Color(night ? 0x0b1026 : 0x93c5fd); showToast(night ? "Malam" : "Siang"); };

sync();
let last = performance.now();
(function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;

  const f = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0);
  const s = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
  if (f || s) {
    walkTarget = null; pendingAction = null;
    me.position.x = Math.max(-14, Math.min(14, me.position.x + s * 7 * dt));
    me.position.z = Math.max(-12, Math.min(13, me.position.z - f * 7 * dt));
    me.rotation.y = Math.atan2(s, -f);
    me.userData.walk += dt * 11;
  } else if (walkTarget) {
    const d = walkTarget.clone().sub(me.position);
    if (d.length() > 0.35) {
      d.normalize(); me.position.addScaledVector(d, 7 * dt); me.rotation.y = Math.atan2(d.x, d.z); me.userData.walk += dt * 11;
    } else {
      walkTarget = null;
      if (pendingAction) { const act = pendingAction; pendingAction = null; runAction(act.kind, act.label); }
    }
  } else me.userData.walk = 0;

  me.userData.legL.rotation.x = Math.sin(me.userData.walk) * 0.6;
  me.userData.legR.rotation.x = -Math.sin(me.userData.walk) * 0.6;
  npcs.forEach((n, i) => { n.mesh.rotation.y = Math.sin(now * 0.001 + i) * 0.5; });

  const dist = camera.position.distanceTo(controls.target);
  walls.forEach((w) => { w.material.opacity += ((dist < 16 ? 0.18 : 0.85) - w.material.opacity) * 0.12; });
  controls.update();
  renderer.render(scene, camera);
})(last);
