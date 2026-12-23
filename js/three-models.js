export function installErrorBanner(prefix = "Error") {
  const show = (m) => {
    let el = document.getElementById("errBanner");
    if (!el) { el = document.createElement("div"); el.id = "errBanner"; el.className = "err-banner"; document.body.appendChild(el); }
    el.style.display = "block";
    el.textContent = prefix + ": " + m;
  };
  addEventListener("error", (e) => show(e.message || "Script error"));
  addEventListener("unhandledrejection", (e) => show(e.reason?.message || String(e.reason)));
}

export function createAnimeCharacter(THREE, opts = {}) {
  const { skin = 0xffdfc8, hair = 0x2d1b38, shirt = 0xf472b6, pants = 0x1e293b, accent = 0xfde047, plumbob = false } = opts;
  const g = new THREE.Group();
  const matSkin = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.65 });
  const matHair = new THREE.MeshStandardMaterial({ color: hair, roughness: 0.45 });
  const matShirt = new THREE.MeshStandardMaterial({ color: shirt, roughness: 0.55 });
  const matPants = new THREE.MeshStandardMaterial({ color: pants, roughness: 0.7 });
  const matEye = new THREE.MeshBasicMaterial({ color: 0x0f172a });

  const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.55, 4, 8), matPants); legL.position.set(-0.2, 0.45, 0);
  const legR = legL.clone(); legR.position.x = 0.2;
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.62, 6, 10), matShirt); torso.position.set(0, 1.18, 0);
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.45, 4, 8), matSkin); armL.position.set(-0.46, 1.25, 0);
  const armR = armL.clone(); armR.position.x = 0.46;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 20), matSkin); head.position.set(0, 1.98, 0);
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), matHair); hairCap.position.set(0, 2.04, -0.04);
  const bangs = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.42, 5), matHair); bangs.rotation.x = Math.PI; bangs.position.set(0, 2.02, 0.42);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), matEye); eyeL.position.set(-0.16, 1.98, 0.42);
  const eyeR = eyeL.clone(); eyeR.position.x = 0.16;
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.12), new THREE.MeshStandardMaterial({ color: accent })); ribbon.position.set(0, 2.46, -0.08);

  g.add(legL, legR, torso, armL, armR, head, hairCap, bangs, eyeL, eyeR, ribbon);
  g.userData = { legL, legR, armL, armR, head, holdAnchor: new THREE.Object3D() };
  g.userData.holdAnchor.position.set(0.55, 1.35, 0.35);
  g.add(g.userData.holdAnchor);

  if (plumbob) {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x15803d, roughness: 0.2 }));
    gem.position.set(0, 2.95, 0);
    g.add(gem);
    g.userData.plumbob = gem;
  }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

export function createMenuProp3D(THREE, itemKey) {
  const grp = new THREE.Group();
  const k = (itemKey || "").toLowerCase();
  if (k.includes("nutrisari") || k.includes("es") || k.includes("teh") || k.includes("kopi") || k.includes("milo") || k.includes("marimas")) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.56, 16), new THREE.MeshStandardMaterial({ color: k.includes("nutrisari") ? 0xf97316 : k.includes("kopi") ? 0x451a03 : 0xfbbf24, transparent: true, opacity: 0.88 }));
    cup.position.y = 0.28;
    const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 8), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
    straw.position.set(0.06, 0.62, 0); straw.rotation.z = -0.2;
    grp.add(cup, straw);
  } else {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.42, 0.09, 20), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    plate.position.y = 0.05;
    const rice = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    rice.position.set(-0.14, 0.09, 0);
    const mainColor = k.includes("ayam") ? 0xd97706 : k.includes("rendang") ? 0x7c2d12 : k.includes("lele") ? 0x92400e : 0x16a34a;
    const lauk = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.26, 6, 10), new THREE.MeshStandardMaterial({ color: mainColor, roughness: 0.45 }));
    lauk.rotation.z = Math.PI / 2.4; lauk.position.set(0.16, 0.2, 0.04);
    grp.add(plate, rice, lauk);
  }
  grp.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return grp;
}

export function createCreature3D(THREE, c) {
  const root = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: c.body, roughness: 0.38, metalness: 0.12 });
  const accMat = new THREE.MeshStandardMaterial({ color: c.accent, roughness: 0.35, emissive: c.emissive || 0x000000, emissiveIntensity: 0.35 });

  if (c.kind === "kraken") {
    const mantle = new THREE.Mesh(new THREE.SphereGeometry(2.6, 24, 20), bodyMat);
    mantle.scale.set(1.05, 1.45, 1.0); mantle.position.y = 2.4; root.add(mantle);
    const tentacles = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.14, 7.5, 10), accMat);
      t.position.set(Math.cos(a) * 2.1, -0.5, Math.sin(a) * 2.1);
      t.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45);
      root.add(t); tentacles.push(t);
    }
    root.userData.tentacles = tentacles;
  } else if (c.kind === "shark") {
    const hull = new THREE.Mesh(new THREE.ConeGeometry(2.1, 9.5, 16), bodyMat);
    hull.rotation.x = Math.PI / 2; root.add(hull);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.8, 4), accMat);
    fin.position.set(0, 2.1, -0.5); fin.rotation.x = -0.35; root.add(fin);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.2, 1.5), bodyMat);
    tail.position.set(0, 0.8, -4.8); root.add(tail);
    root.userData.tail = tail;
  } else {
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.35, 4.6, 10, 16), bodyMat);
    torso.rotation.x = Math.PI / 2; root.add(torso);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.05, 2.8, 12), bodyMat);
    neck.position.set(0, 1.8, 2.6); neck.rotation.x = 0.55; root.add(neck);
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.35, 2.5), bodyMat);
    head.position.set(0, 2.9, 3.8); root.add(head);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.75, 6.2, 10), accMat);
    tail.rotation.x = -Math.PI / 2; tail.position.set(0, 0.3, -5.4); root.add(tail);
    if (c.wing) {
      const wingMat = new THREE.MeshStandardMaterial({ color: c.wing, side: THREE.DoubleSide, roughness: 0.35, emissive: c.accent, emissiveIntensity: 0.22 });
      const l = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.18, 3.1), wingMat); l.position.set(-4.1, 1.2, 0.4);
      const r = l.clone(); r.position.x = 4.1;
      root.add(l, r); root.userData.wings = [l, r];
    }
    if (c.horn) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.9, 10), accMat);
      horn.position.set(0, 4.2, 4.2); horn.rotation.x = 0.4; root.add(horn);
    }
  }
  root.scale.setScalar(c.scale || 1.2);
  root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return root;
}
