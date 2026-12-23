import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { initSession, persistSave, resetSave, applyTheme, showToast } from "./supabase-save.js";

const session = await initSession();
let state = session.data;
applyTheme(state.ui_theme);

document.getElementById("saveBadge").textContent = session.mode === "supabase" ? "Supabase Auto-Save ON" : "Mode Lokal (isi config.js)";
document.getElementById("dayBadge").textContent = `Warteg Day ${state.warteg_day}/7 ? WeirdWorld ${state.weird_realm.toUpperCase()}`;
const nameInput = document.getElementById("nameInput");
nameInput.value = state.player_name;

document.getElementById("saveName").onclick = async () => {
  state = (await persistSave({ player_name: nameInput.value.trim() || "Anin" })).data;
  showToast("Nama tersimpan: " + state.player_name);
};
document.querySelectorAll("[data-theme]").forEach((btn) => {
  btn.onclick = async () => {
    const t = btn.dataset.theme;
    applyTheme(t);
    state = (await persistSave({ ui_theme: t })).data;
    showToast("Tema: " + t);
  };
});
document.getElementById("resetAll").onclick = async () => {
  if (!confirm("Mulai ulang semua progres dari awal?")) return;
  state = await resetSave();
  applyTheme(state.ui_theme);
  nameInput.value = state.player_name;
  document.getElementById("dayBadge").textContent = "Warteg Day 1/7 ? WeirdWorld AIR";
  showToast("Save di-reset ke awal.");
};

function miniPreview(canvasId, color) {
  const cv = document.getElementById(canvasId);
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
  renderer.setSize(cv.clientWidth || 340, 190, false);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0f172a);
  const cam = new THREE.PerspectiveCamera(45, (cv.clientWidth || 340) / 190, 0.1, 60); cam.position.set(5, 4, 6); cam.lookAt(0, 0.6, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.3));
  const mesh = new THREE.Mesh(new THREE.TorusKnotGeometry(1.1, 0.35, 64, 12), new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.25 }));
  scene.add(mesh);
  (function loop() { requestAnimationFrame(loop); mesh.rotation.y += 0.015; mesh.rotation.x += 0.007; renderer.render(scene, cam); })();
}
miniPreview("pv1", 0xf59e0b);
miniPreview("pv2", 0xec4899);
miniPreview("pv3", 0x38bdf8);
