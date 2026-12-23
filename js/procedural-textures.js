export function makeWoodTexture(THREE, base = "#8b5a2b", grain = "#5c3818") {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = base; ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = grain; ctx.lineWidth = 2;
  for (let y = 0; y < 256; y += 16) {
    ctx.beginPath(); ctx.moveTo(0, y);
    for (let x = 0; x <= 256; x += 32) ctx.lineTo(x, y + Math.sin(x * 0.05 + y) * 3);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, 3);
  return tex;
}

export function makeBambooTexture(THREE) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#c89d66"; ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = "#9c703c";
  for (let y = 0; y < 256; y += 16) for (let x = (y % 32 === 0 ? 0 : 16); x < 256; x += 32) ctx.fillRect(x, y, 28, 12);
  const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(4, 2);
  return tex;
}

export function makeScaleTexture(THREE, colorA = "#182238", colorB = "#38bdf8") {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = colorA; ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = colorB; ctx.globalAlpha = 0.35; ctx.lineWidth = 2;
  for (let y = 0; y < 256; y += 22) {
    for (let x = 0; x < 256; x += 22) {
      ctx.beginPath(); ctx.arc(x + (y % 44 === 0 ? 0 : 11), y, 12, 0, Math.PI); ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, 3);
  return tex;
}

export function makeRugTexture(THREE) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#6d1b34"; ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "#f5d0a9"; ctx.lineWidth = 6; ctx.strokeRect(18, 18, 220, 220);
  ctx.beginPath(); ctx.arc(128, 128, 56, 0, Math.PI * 2); ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

export function createDetailedHuman(THREE, opts = {}) {
  const { skin = 0xffdec8, hair = 0x1e1b4b, shirt = 0xf472b6, pants = 0x1e293b, plumbob = false, apron = null } = opts;
  const g = new THREE.Group();
  const mSkin = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.62 });
  const mHair = new THREE.MeshStandardMaterial({ color: hair, roughness: 0.42 });
  const mShirt = new THREE.MeshStandardMaterial({ color: shirt, roughness: 0.55 });
  const mPants = new THREE.MeshStandardMaterial({ color: pants, roughness: 0.72 });

  const hip = new THREE.Group(); hip.position.y = 0.92; g.add(hip);
  const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.68, 5, 10), mPants); legL.position.set(-0.18, -0.45, 0);
  const legR = legL.clone(); legR.position.x = 0.18;
  hip.add(legL, legR);

  const spine = new THREE.Group(); spine.position.y = 0.95; g.add(spine);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.66, 8, 12), mShirt); torso.position.y = 0.42; spine.add(torso);
  if (apron) {
    const ap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.36), new THREE.MeshStandardMaterial({ color: apron, roughness: 0.8 }));
    ap.position.set(0, 0.36, 0.12); spine.add(ap);
  }
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.48, 4, 8), mSkin); armL.position.set(-0.42, 0.58, 0);
  const armR = armL.clone(); armR.position.x = 0.42;
  spine.add(armL, armR);

  const headG = new THREE.Group(); headG.position.set(0, 1.05, 0); spine.add(headG);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 22, 22), mSkin); headG.add(head);
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.41, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.62), mHair); hairCap.position.set(0, 0.06, -0.04); headG.add(hairCap);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), eyeMat); eyeL.position.set(-0.13, 0.02, 0.35);
  const eyeR = eyeL.clone(); eyeR.position.x = 0.13;
  headG.add(eyeL, eyeR);

  const anchor = new THREE.Object3D(); anchor.position.set(0.48, 0.48, 0.36); spine.add(anchor);
  g.userData = { legL, legR, armL, armR, spine, headG, anchor };

  if (plumbob) {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, roughness: 0.18 }));
    gem.position.set(0, 2.68, 0); g.add(gem); g.userData.plumbob = gem;
  }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
