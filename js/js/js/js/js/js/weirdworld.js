const $ = s => document.querySelector(s), T = THREE, rnd = (a,b) => a + Math.random()*(b-a);
const LIST = {
  udara: {'Naga Api':['naga',0xc9321f], 'Naga Es':['naga',0x6fd0ff], 'Naga Petir':['naga',0x7c4dff], 'Unicorn':['kuda',0xfff0fa]},
  darat: {'Kuda Troya':['kuda',0x9a6332], 'Titan':['titan',0x8d9b7a], 'Pegasus':['kuda',0xf2f6ff]},
  air: {'Megalodon':['hiu',0x5d7689], 'Mosasaurus':['mosa',0x3f7f5f], 'Kraken':['kraken',0xb0417a]}
};
const scene = new T.Scene(), cam = new T.PerspectiveCamera(62, innerWidth/innerHeight, .1, 1000);
const view = new T.WebGLRenderer({antialias:true});
view.setPixelRatio(Math.min(devicePixelRatio,2)); view.setSize(innerWidth,innerHeight); view.shadowMap.enabled = true;
document.body.prepend(view.domElement);
scene.background = new T.Color(0x8fd0ff); scene.fog = new T.Fog(0x8fd0ff, 120, 420);
scene.add(new T.HemisphereLight(0xfff4dd, 0x335544, .75));
const sun = new T.DirectionalLight(0xffe0b0, .9); sun.position.set(60,100,40); sun.castShadow = true;
sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera, {left:-110, right:110, top:110, bottom:-110, far:300}); scene.add(sun);

function mesh(parent, geo, color, x=0, y=0, z=0, sx=1, sy=1, sz=1) {
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({color, flatShading:true, side:T.DoubleSide}));
  m.position.set(x,y,z); m.scale.set(sx,sy,sz); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
const ball = new T.SphereGeometry(1,16,12), cube = new T.BoxGeometry(1,1,1), cone = new T.ConeGeometry(1,1,8), tube = new T.CylinderGeometry(1,1,1,12);

// Dunia: laut, pulau, rumah, pohon, gunung
const sea = mesh(scene, new T.PlaneGeometry(900,900), 0x1677a8); sea.rotation.x = -Math.PI/2; sea.material.transparent = true; sea.material.opacity = .72;
mesh(scene, new T.CylinderGeometry(92,104,14,48), 0xe4c98a, 0,-6,0);
mesh(scene, new T.CylinderGeometry(86,90,1,48), 0x5ea84a, 0,.6,0);
mesh(scene, new T.PlaneGeometry(900,900), 0x0b3450, 0,-30,0).rotation.x = -Math.PI/2;
for (let i = 0; i < 130; i++) {
  const a = rnd(0,6.28), r = rnd(12,82), x = Math.cos(a)*r, z = Math.sin(a)*r;
  if (i < 14) { mesh(scene,cube,0xf1dfbd,x,3,z,5,4,5); mesh(scene,cone,0xc4512f,x,7,z,4.6,4,4.6).rotation.y = .785; mesh(scene,cube,0x6b3f22,x,2.2,z+2.6,1.2,2.4,.2); }
  else { mesh(scene,tube,0x7a4a28,x,2.5,z,.4,3,.4); mesh(scene,cone,i%3 ? 0x2f7d3a : 0x6cae3e,x,5.8,z,2.2,5,2.2); }
}
for (let i = 0; i < 16; i++) { const a = i/16*6.28, h = rnd(35,80); mesh(scene,cone,0x7b6a8f,Math.cos(a)*300,h/2-6,Math.sin(a)*300,45,h,45); mesh(scene,cone,0xffffff,Math.cos(a)*300,h-12,Math.sin(a)*300,11.5,h/4,11.5); }
const clouds = []; for (let i = 0; i < 40; i++) clouds.push(mesh(scene,ball,0xffffff,rnd(-250,250),rnd(55,90),rnd(-250,250),rnd(8,16),3,rnd(5,9)));

function build(name) {
  const [realm, [kind, col]] = Object.entries(LIST).map(([r,l]) => [r, l[name]]).find(e => e[1]);
  const g = new T.Group(), flap = [], swing = [];
  const P = (...a) => mesh(g, ...a);
  const pivot = (x,y,z,list) => { const p = new T.Group(); p.position.set(x,y,z); g.add(p); list.push(p); return p; };
  const wings = (color, size) => { for (const s of [-1,1]) {
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute([0,0,1, s*6,1.5,0, s*4.5,0,-2.5, 0,0,1, s*4.5,0,-2.5, 0,0,-1.5],3)); geo.computeVertexNormals();
    const p = pivot(s*.8,.8,0,flap); p.userData.s = s; p.scale.setScalar(size); mesh(p,geo,color); } };
  const eyes = (y,z,d) => { for (const s of [-1,1]) P(ball,0xffdd00,s*d,y,z,.18,.18,.18); };
  const legs = (color, pts, len, w) => pts.forEach(([x,y,z]) => mesh(pivot(x,y,z,swing),tube,color,0,-len/2,0,w,len,w));
  if (kind === 'naga') {
    P(ball,col,0,0,0,1.3,1.2,2.4); P(ball,0xffd98a,0,-.45,.2,1,.8,2);
    P(tube,col,0,1,2.4,.55,2.4,.55).rotation.x = .8; P(ball,col,0,2,3.4,.8,.7,1.1); P(cube,col,0,1.8,4.4,.8,.45,1);
    for (const s of [-1,1]) P(cone,0xfff0c0,s*.45,2.9,3,.18,1.2,.18).rotation.x = -.6;
    for (let i = 0; i < (name === 'Naga Petir' ? 11 : 7); i++) { const r = 1-i*.08; P(ball,col,Math.sin(i*.7)*.3,-i*.1,-2.2-i*.9,Math.max(.15,r),Math.max(.15,r*.8),.8); P(cone,name === 'Naga Es' ? 0xe8fbff : 0xffb020,0,1.3-i*.17,1-i*.9,.22,.8,.22); }
    eyes(2.3,4.1,.5); wings(col,1.1);
  } else if (kind === 'kuda') {
    const wood = name === 'Kuda Troya';
    P(wood ? cube : ball,col,0,0,0,wood ? 2 : 1,wood ? 1.8 : 1.1,wood ? 3.6 : 2);
    P(wood ? cube : tube,col,0,1.3,1.7,wood ? .9 : .5,2.2,wood ? .9 : .5).rotation.x = .55; P(wood ? cube : ball,col,0,2.4,2.6,.6,.6,wood ? 1.6 : 1);
    P(cone,wood ? 0x3b2414 : 0xff8fcf,0,-.2,-2.2,.45,2,.45).rotation.x = 2.5;
    for (let i = 0; i < 4; i++) P(ball,wood ? 0x3b2414 : 0xff8fcf,0,2.6-i*.45,1.9-i*.4,.2,.4,.4);
    legs(col, [[-.6,-.4,1.2],[.6,-.4,1.2],[-.6,-.4,-1.2],[.6,-.4,-1.2]], 2, .24);
    if (wood) for (const x of [-1.1,1.1]) for (const z of [-1.4,1.4]) P(tube,0x4a2e19,x,-2.3,z,.55,.3,.55).rotation.z = 1.57;
    if (name === 'Unicorn') P(cone,0xffc83d,0,3.4,2.9,.18,1.6,.18).rotation.x = .4;
    if (name === 'Pegasus') wings(0xdbe8ff,.9);
    eyes(2.6,3,.5);
  } else if (kind === 'titan') {
    P(ball,col,0,3,0,2.2,2.6,1.5); P(ball,col,0,6.3,.2,1.1,1.2,1.1); P(cube,0x5b4632,0,1.2,0,3,1,2);
    legs(col, [[-1,1,0],[1,1,0]], 3.6, .7); legs(col, [[-2.4,4.6,0],[2.4,4.6,0]], 4, .55); eyes(6.5,1.2,.4);
  } else if (kind === 'kraken') {
    P(ball,col,0,2,0,2.4,3.2,2.4);
    for (let i = 0; i < 8; i++) { const a = i*.785, p = pivot(Math.cos(a)*1.6,0,Math.sin(a)*1.6,swing); for (let j = 0; j < 6; j++) mesh(p,ball,col,Math.cos(a)*j*.8,-j*.35,Math.sin(a)*j*.8,.7-j*.09,.6-j*.07,.7-j*.09); }
    for (const s of [-1,1]) { P(ball,0xffffff,s*.9,2.6,2,.6,.6,.4); P(ball,0x111111,s*.9,2.6,2.4,.25,.35,.1); }
  } else {
    const long = kind === 'mosa';
    P(ball,col,0,0,0,1.5,1.5,long ? 4.5 : 3.6); P(ball,0xe8f0f2,0,-.5,.4,1.2,1,3); P(cone,col,0,.2,long ? 5 : 3.8,.9,2.4,.9).rotation.x = 1.57;
    const tail = pivot(0,0,long ? -4.2 : -3.4,swing); mesh(tail,cone,col,0,0,-.8,.8,2.6,.8).rotation.x = -1.57; mesh(tail,cube,col,0,0,-2.2,.2,3.4,1);
    P(cone,col,0,1.9,0,.3,2,1.1);
    for (const s of [-1,1]) P(cube,col,s*1.8,-.6,1,1.8,.2,1).rotation.z = -s*.4;
    for (let i = -3; i <= 3; i++) P(cone,0xffffff,i*.22,-.35,long ? 4.4 : 3.3,.1,.35,.1).rotation.x = 3.14;
    eyes(.5,long ? 3.8 : 2.9,1);
  }
  g.userData = {name, realm, kind, flap, swing}; scene.add(g); return g;
}

function home(g) {
  const r = g.userData.realm, a = rnd(0,6.28), d = r === 'air' ? rnd(112,160) : rnd(15,75);
  g.position.set(Math.cos(a)*d, r === 'udara' ? rnd(14,40) : r === 'darat' ? 3.6 : -.5, Math.sin(a)*d);
  g.rotation.y = rnd(0,6.28);
}
const beasts = Object.values(LIST).flatMap(l => Object.keys(l)).map(n => { const g = build(n); home(g); return g; });
const loot = Array.from({length:60}, (_, i) => {
  const m = mesh(scene, new T.OctahedronGeometry(1), [0x5fffe0,0xffd23f,0xff6fae][i%3]);
  const a = rnd(0,6.28), r = i%3 === 2 ? rnd(108,150) : rnd(8,80);
  m.position.set(Math.cos(a)*r, i%3 === 0 ? 2.4 : i%3 === 1 ? rnd(12,35) : 1, Math.sin(a)*r); return m;
});

let me = null, vy = 0, score = 0, keys = {}, last = 0;
function button(label) { const b = document.createElement('button'); b.textContent = label; $('#tools').append(b); return b; }
function menu() {
  me = null; $('#tools').innerHTML = '';
  for (const realm in LIST) button(realm.toUpperCase()).onclick = () => {
    $('#tools').innerHTML = '';
    for (const n in LIST[realm]) button(n).onclick = () => choose(n);
    button('Kembali').onclick = menu;
  };
}
function choose(name) {
  me = beasts.find(b => b.userData.name === name); vy = 0; keys = {}; $('#tools').innerHTML = '';
  for (const [label, key] of [['◀','a'],['▲','w'],['▼','s'],['▶','d'],['Loncat/Naik',' '],['Turun','q'],['Lari','shift'],['Ambil','e']]) {
    const b = button(label);
    b.onpointerdown = () => keys[key] = true;
    b.onpointerup = b.onpointerleave = b.onpointercancel = () => keys[key] = false;
  }
  button('Ganti').onclick = menu;
}

function control(dt) {
  const k = (...n) => n.some(x => keys[x]) ? 1 : 0, p = me.position, r = me.userData.realm;
  me.rotation.y += (k('a','arrowleft') - k('d','arrowright'))*2.2*dt;
  const v = (k('w','arrowup') - .5*k('s','arrowdown'))*(k('shift') ? 45 : 16)*dt;
  p.x += Math.sin(me.rotation.y)*v; p.z += Math.cos(me.rotation.y)*v;
  const d = Math.hypot(p.x,p.z), limit = r === 'darat' ? Math.min(d,84) : r === 'air' ? Math.max(106,Math.min(d,240)) : Math.min(d,240);
  if (d > 0) { p.x *= limit/d; p.z *= limit/d; } else if (r === 'air') p.x = 106;
  if (r === 'darat') {
    if (k(' ') && p.y <= 3.6) vy = 22;
    vy -= (k('q') ? 120 : 45)*dt; p.y += vy*dt;
    if (p.y <= 3.6) { p.y = 3.6; vy = 0; }
  } else p.y = Math.max(r === 'air' ? -20 : 8, Math.min(r === 'air' ? 5 : 60, p.y + (k(' ') - k('q'))*14*dt));
  if (k('e')) for (let i = loot.length-1; i >= 0; i--)
    if (loot[i].position.distanceTo(p) < 9) { scene.remove(loot[i]); loot.splice(i,1); score++; }
}

function loop(now) {
  const dt = Math.min(.05,(now-last)/1000), t = now/1000; last = now;
  for (const b of beasts) {
    const u = b.userData;
    u.flap.forEach(w => w.rotation.z = Math.sin(t*5)*.45*w.userData.s);
    u.swing.forEach((s,i) => { if (u.kind === 'kraken') s.rotation.y = Math.sin(t*2+i)*.3; else if (u.kind === 'hiu' || u.kind === 'mosa') s.rotation.y = Math.sin(t*5)*.4; else if (u.name !== 'Kuda Troya') s.rotation.x = Math.sin(t*6 + (i%2)*3.14)*.4; });
    if (b === me) continue;
    b.rotation.y += dt*.2; b.position.x += Math.sin(b.rotation.y)*5*dt; b.position.z += Math.cos(b.rotation.y)*5*dt;
    const d = Math.hypot(b.position.x,b.position.z);
    if ((u.realm === 'darat' && d > 82) || (u.realm === 'air' && d < 108) || d > 220) home(b);
  }
  loot.forEach(m => m.rotation.y += dt*2);
  clouds.forEach(m => m.position.x = m.position.x > 260 ? -260 : m.position.x + dt*2);
  if (me) {
    control(dt);
    const p = me.position, back = me.userData.realm === 'darat' ? 20 : 24;
    cam.position.lerp(new T.Vector3(p.x - Math.sin(me.rotation.y)*back, Math.max(p.y+9,4), p.z - Math.cos(me.rotation.y)*back), .1);
    cam.lookAt(p.x, p.y+2, p.z);
  } else { cam.position.set(Math.sin(t*.1)*150, 75, Math.cos(t*.1)*150); cam.lookAt(0,5,0); }
  $('#hud').textContent = me ? `${me.userData.name} | 💎 ${score}` : 'Pov WeirdWorld: pilih habitat, lalu makhlukmu';
  view.render(scene, cam); requestAnimationFrame(loop);
}
onkeydown = e => { const k = e.key.toLowerCase(); keys[k] = true; if (k === ' ' || k.startsWith('arrow')) e.preventDefault(); };
onkeyup = e => keys[e.key.toLowerCase()] = false;
onblur = () => keys = {};
onresize = () => { cam.aspect = innerWidth/innerHeight; cam.updateProjectionMatrix(); view.setSize(innerWidth,innerHeight); };
menu(); requestAnimationFrame(loop);