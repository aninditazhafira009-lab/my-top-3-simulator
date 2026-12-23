import * as THREE from "three";
import { initSession, persistSave, applyTheme, showToast } from "./supabase-save.js";
import { makeStage, makeStylizedPerson, bindCharacterController } from "./engine3d.js";

const sess = await initSession();
let st = sess.data;
applyTheme(st.ui_theme);
const life = { energy: 80, hunger: 75, hygiene: 85, social: 70, ...(st.payload?.sims || {}) };

const { scene, renderer, controls, sun } = makeStage(document.getElementById("stage"), { sky: 0x93c5fd, camPos: [16, 12, 18], target: [0, 1.5, 0] });
const houseFloor = new THREE.Mesh(new THREE.BoxGeometry(18, 0.35, 14), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
houseFloor.position.y = 0.17; scene.add(houseFloor);
const bed = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.8, 3.6), new THREE.MeshStandardMaterial({ color: 0xf472b6 })); bed.position.set(-5.5, 0.75, -3.5); scene.add(bed);
const sofa = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.0, 1.4), new THREE.MeshStandardMaterial({ color: 0x2563eb })); sofa.position.set(4.5, 0.85, -3.5); scene.add(sofa);
const pool = new THREE.Mesh(new THREE.BoxGeometry(8, 0.25, 5), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.1 })); pool.position.set(0, 0.15, 11); scene.add(pool);

const me = makeStylizedPerson({ shirt: 0xec4899, name: st.player_name }); me.position.set(0, 0.35, 2); scene.add(me);
const npcs = [
  { name: "Raka", mesh: makeStylizedPerson({ shirt: 0x38bdf8, name: "Raka" }), pos: [3.2, 0.35, 1.5] },
  { name: "Nadia", mesh: makeStylizedPerson({ shirt: 0xfbbf24, name: "Nadia" }), pos: [-3.4, 0.35, 2.2] },
  { name: "Bima", mesh: makeStylizedPerson({ shirt: 0x22c55e, name: "Bima" }), pos: [0, 0.35, -3.2] }
];
npcs.forEach((n) => { n.mesh.position.set(...n.pos); scene.add(n.mesh); });
const move = bindCharacterController(me, controls, { speed: 8, bounds: 15 });

function sync() {
  document.getElementById("sDay").textContent = "Day " + st.sims_day;
  document.getElementById("sRel").textContent = "Relasi " + st.sims_relationship + "%";
  document.getElementById("bE").style.width = life.energy + "%";
  document.getElementById("bH").style.width = life.hunger + "%";
  document.getElementById("bS").style.width = life.social + "%";
}

document.getElementById("actSleep").onclick = async () => {
  st.sims_day += 1; life.energy = 100;
  st = (await persistSave({ sims_day: st.sims_day, payload: { ...st.payload, sims: life } })).data;
  sync(); showToast("Bangun di Day " + st.sims_day);
};
document.getElementById("actEat").onclick = async () => {
  life.hunger = Math.min(100, life.hunger + 25);
  st = (await persistSave({ payload: { ...st.payload, sims: life } })).data;
  sync(); showToast("Makan selesai!");
};
document.getElementById("actChat").onclick = async () => {
  const target = npcs[Math.floor(Math.random() * npcs.length)];
  life.social = Math.min(100, life.social + 15);
  st.sims_relationship = Math.min(100, st.sims_relationship + 5);
  st = (await persistSave({ sims_relationship: st.sims_relationship, payload: { ...st.payload, sims: life } })).data;
  document.getElementById("chatLog").textContent = `${st.player_name} mengobrol dengan ${target.name}: "Gimana harimu?"`;
  sync();
};
let night = false;
document.getElementById("toggleTime").onclick = () => { night = !night; sun.intensity = night ? 0.25 : 2.0; showToast(night ? "Mode Malam" : "Mode Siang"); };

sync();
const clk = new THREE.Clock();
(function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, clk.getDelta()), t = clk.elapsedTime;
  move(dt);
  npcs.forEach((n, i) => { n.mesh.rotation.y = Math.sin(t * 0.9 + i) * 0.6; });
  renderer.render(scene, camera);
})();
