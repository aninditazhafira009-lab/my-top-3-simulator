export function makeWoodTexture(THREE, base = "#8b5a2b", grain = "#5c3818") {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256;
  const ctx = c.getContext("2d"); ctx.fillStyle = base; ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = grain; ctx.lineWidth = 2;
  for (let y = 0; y < 256; y += 16) { ctx.beginPath(); ctx.moveTo(0, y); for (let x = 0; x <= 256; x += 32) ctx.lineTo(x, y + Math.sin(x * 0.05 + y) * 3); ctx.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t;
}

export function makeBambooTexture(THREE) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256;
  const ctx = c.getContext("2d"); ctx.fillStyle = "#c89d66"; ctx.fillRect(0, 0, 256, 256); ctx.fillStyle = "#9c703c";
  for (let y = 0; y < 256; y += 16) for (let x = (y % 32 === 0 ? 0 : 16); x < 256; x += 32) ctx.fillRect(x, y, 28, 12);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 2); return t;
}

export function makeScaleTexture(THREE, a = "#0f172a", b = "#38bdf8") {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256;
  const ctx = c.getContext("2d"); ctx.fillStyle = a; ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = b; ctx.globalAlpha = 0.4; ctx.lineWidth = 2;
  for (let y = 0; y < 256; y += 22) for (let x = 0; x < 256; x += 22) { ctx.beginPath(); ctx.arc(x + (y % 44 === 0 ? 0 : 11), y, 12, 0, Math.PI); ctx.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t;
}

export function makeRugTexture(THREE) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256;
  const ctx = c.getContext("2d"); ctx.fillStyle = "#6d1b34"; ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 6; ctx.strokeRect(18, 18, 220, 220);
  ctx.beginPath(); ctx.arc(128, 128, 56, 0, Math.PI * 2); ctx.stroke();
  return new THREE.CanvasTexture(c);
}

export function createMenuItem3D(THREE, itemName) {
  const g = new THREE.Group();
  const k = (itemName || "").toLowerCase();
  if (k.includes("nutrisari") || k.includes("teh") || k.includes("jeruk") || k.includes("campur") || k.includes("kopi")) {
    const col = k.includes("nutrisari") || k.includes("jeruk") ? 0xf97316 : k.includes("campur") ? 0xf472b6 : k.includes("kopi") ? 0x451a03 : 0xd97706;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.58, 18), new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: 0.88, roughness: 0.2 }));
    cup.position.y = 0.29;
    const ice = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.7 })); ice.position.set(0.02, 0.56, 0.02);
    const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.48, 8), new THREE.MeshStandardMaterial({ color: 0xef4444 })); straw.position.set(0.08, 0.68, 0); straw.rotation.z = -0.22;
    g.add(cup, ice, straw);
  } else if (k === "nasi") {
    const scoop = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }));
    scoop.position.set(-0.14, 0.08, 0); g.add(scoop);
  } else if (k.includes("sambal")) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 }));
    s.position.set(0.16, 0.12, 0.18); g.add(s);
  } else if (k.includes("sayur") || k.includes("soto")) {
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.2, 16), new THREE.MeshStandardMaterial({ color: 0xf8fafc })); bowl.position.set(0.14, 0.16, -0.1);
    const broth = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 16), new THREE.MeshStandardMaterial({ color: k.includes("soto") ? 0xfacc15 : 0x84cc16 })); broth.position.set(0.14, 0.26, -0.1);
    g.add(bowl, broth);
  } else {
    const col = k.includes("ayam") || k.includes("bebek") ? 0xd97706 : k.includes("telur") ? 0xfde047 : k.includes("rendang") ? 0x7c2d12 : 0x92400e;
    const food = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.26, 6, 12), new THREE.MeshStandardMaterial({ color: col, roughness: 0.42 }));
    food.rotation.z = Math.PI / 2.2; food.position.set(0.16, 0.16, 0.02); g.add(food);
  }
  return g;
}

export function createHuman3D(THREE, opts = {}) {
  const { skin = 0xffdec8, hair = 0x1e1b4b, shirt = 0xf472b6, pants = 0x1e293b, plumbob = false, apron = null } = opts;
  const g = new THREE.Group();
  const mSkin = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.62 });
  const mHair = new THREE.MeshStandardMaterial({ color: hair, roughness: 0.4 });
  const mShirt = new THREE.MeshStandardMaterial({ color: shirt, roughness: 0.52 });
  const mPants = new THREE.MeshStandardMaterial({ color: pants, roughness: 0.72 });

  const hip = new THREE.Group(); hip.position.y = 0.92; g.add(hip);
  const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.68, 5, 10), mPants); legL.position.set(-0.18, -0.45, 0);
  const legR = legL.clone(); legR.position.x = 0.18; hip.add(legL, legR);

  const spine = new THREE.Group(); spine.position.y = 0.95; g.add(spine);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.66, 8, 12), mShirt); torso.position.y = 0.42; spine.add(torso);
  if (apron) { const ap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.36), new THREE.MeshStandardMaterial({ color: apron })); ap.position.set(0, 0.36, 0.12); spine.add(ap); }
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.48, 4, 8), mSkin); armL.position.set(-0.42, 0.58, 0);
  const armR = armL.clone(); armR.position.x = 0.42; spine.add(armL, armR);

  const headG = new THREE.Group(); headG.position.set(0, 1.05, 0); spine.add(headG);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 22, 22), mSkin); headG.add(head);
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.41, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.62), mHair); hairCap.position.set(0, 0.06, -0.04); headG.add(hairCap);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), eyeMat); eyeL.position.set(-0.13, 0.02, 0.35);
  const eyeR = eyeL.clone(); eyeR.position.x = 0.13; headG.add(eyeL, eyeR);

  const anchor = new THREE.Object3D(); anchor.position.set(0.48, 0.48, 0.38); spine.add(anchor);
  g.userData = { legL, legR, armL, armR, anchor };

  if (plumbob) {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, roughness: 0.18 }));
    gem.position.set(0, 2.7, 0); g.add(gem); g.userData.plumbob = gem;
  }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
