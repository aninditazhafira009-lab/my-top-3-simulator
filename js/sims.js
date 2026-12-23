const W = 20, H = 11, T = 48;
const ITEMS = {main:'🖐️ Main', lantai:'🟫 Lantai', tembok:'🧱 Tembok', kasur:'🛏️', sofa:'🛋️', kulkas:'🧊', toilet:'🚽', shower:'🚿', tv:'📺', tanaman:'🪴', hapus:'🧽 Hapus'};
const USE = {kasur:['energi','Tidur dulu… 💤'], sofa:['energi','Rebahan ah'], kulkas:['lapar','Nyemil enak 🍜'], toilet:['bersih','Lega!'], shower:['bersih','Seger! 🫧'], tv:['senang','Seru filmnya'], tanaman:['senang','Cantik tanamannya 🌿']};
const CHAT = ['Hai, apa kabar?','Udah makan belum?','Rumahnya estetik ya','Nanti nonton bareng yuk','Hahaha bisa aja','Aku kangen ngobrol gini'];
let house;
try { house = JSON.parse(localStorage.getItem('rumah')); } catch {}
const fresh = () => ({floor:{}, obj:{'3,2':'kasur','8,2':'kulkas','14,3':'tv','14,6':'sofa','4,8':'shower','17,8':'tanaman'}});
house ||= fresh();
const sims = [['Raka',5,5,'#3a86c8'],['Nara',11,6,'#d6457a']].map(([name,x,y,color]) =>
  ({name, color, x:x*T+24, y:y*T+24, tx:x*T+24, ty:y*T+24, path:[], need:{lapar:80, energi:80, bersih:80, senang:80, sosial:60}, say:'', sayT:0, idle:3}));
let tool = 'main', me = sims[0], friend = 0, last = 0;
const cell = a => [Math.floor(a.x/T), Math.floor(a.y/T)];
const talk = (a, t) => { a.say = t; a.sayT = 3; };

function route(a, gx, gy) {
  const start = cell(a), q = [start], from = {[start]:null};
  const blocked = house.obj[[gx,gy]] || sims.some(s => s !== a && String(cell(s)) === String([gx,gy]));
  while (q.length) {
    const p = q.shift(), [x,y] = p;
    if (blocked ? Math.abs(x-gx) + Math.abs(y-gy) === 1 : x === gx && y === gy) {
      const out = [];
      for (let n = p; n; n = from[n]) out.unshift(n);
      a.path = out; return true;
    }
    for (const n of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]])
      if (n[0] >= 0 && n[0] < W && n[1] >= 0 && n[1] < H && !(n in from) && !house.obj[n]) { from[n] = p; q.push(n); }
  }
  return false;
}
function go(a, x, y) {
  const other = sims.find(s => s !== a && String(cell(s)) === String([x,y]));
  const item = house.obj[[x,y]];
  if (item === 'tembok') return;
  a.goal = other ? {other} : item ? {item} : null;
  if (!route(a, x, y)) { a.goal = null; talk(a, 'Jalannya ketutup 😕'); }
}
function arrive(a) {
  const g = a.goal; a.goal = null;
  if (!g) return;
  if (g.item) { const [need, line] = USE[g.item]; a.need[need] = Math.min(100, a.need[need]+35); return talk(a, line); }
  const o = g.other;
  if (Math.hypot(o.x-a.x, o.y-a.y) > T*1.5) return;
  talk(a, pick(CHAT)); setTimeout(() => talk(o, pick(CHAT)), 1500);
  a.need.sosial = Math.min(100, a.need.sosial+30); o.need.sosial = Math.min(100, o.need.sosial+30); friend = Math.min(100, friend+5);
}

for (const [k, label] of Object.entries(ITEMS)) {
  const b = document.createElement('button'); b.textContent = label; b.title = k;
  b.onclick = () => tool = k; $('#tools').append(b);
}
for (const s of sims) {
  const b = document.createElement('button'); b.textContent = 'Kendalikan ' + s.name;
  b.onclick = () => { me = s; tool = 'main'; }; $('#tools').append(b);
}
const reset = document.createElement('button'); reset.textContent = 'Reset rumah';
reset.onclick = () => { house = fresh(); sims.forEach(s => s.path = []); store(); };
$('#tools').append(reset);
const store = () => { try { localStorage.setItem('rumah', JSON.stringify(house)); } catch {} };

cv.onclick = e => {
  const r = cv.getBoundingClientRect(), u = ((e.clientX-r.left)*960/r.width-OX)/30, v = ((e.clientY-r.top)*528/r.height-OY)/15;
  const x = Math.floor((u+v)/2), y = Math.floor((v-u)/2), k = [x,y];
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  if (tool === 'main') return go(me, x, y);
  if (sims.some(s => String(cell(s)) === String(k))) return;
  if (tool === 'lantai') house.floor[k] = 1;
  else if (tool === 'hapus') { delete house.obj[k]; delete house.floor[k]; }
  else house.obj[k] = tool;
  sims.forEach(s => { s.path = []; s.tx = s.x; s.ty = s.y; s.goal = null; });
  store();
};

const OX = 345, OY = 58;
const iso = (x,y,z=0) => [OX+(x-y)*30, OY+(x+y)*15-z];
function poly(p, col) { c.fillStyle = col; c.beginPath(); p.forEach((q,i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.fill(); }
function box(x,y,w,d,h,col,z=0) {
  const L = [iso(x,y+d,z), iso(x+w,y+d,z), iso(x+w,y+d,z+h), iso(x,y+d,z+h)], R = [iso(x+w,y+d,z), iso(x+w,y,z), iso(x+w,y,z+h), iso(x+w,y+d,z+h)];
  poly(L,col); poly(L,'#0003'); poly(R,col); poly(R,'#0006');
  const top = [iso(x,y,z+h), iso(x+w,y,z+h), iso(x+w,y+d,z+h), iso(x,y+d,z+h)]; poly(top,col); poly(top,'#fff2');
}
function furniture(o,x,y) {
  if (o === 'tembok') { box(x,y,1,1,55,'#e8d7bd'); box(x,y,1,1,5,'#8a5232',55); }
  else if (o === 'kasur') { box(x+.05,y+.05,.9,.9,10,'#6b3f22'); box(x+.1,y+.1,.8,.8,7,'#f4f1ea',10); box(x+.1,y+.45,.8,.46,3,'#3f6fc4',17); box(x+.2,y+.14,.6,.24,5,'#fff',17); }
  else if (o === 'sofa') { box(x+.05,y+.05,.9,.22,30,'#24479c'); box(x+.05,y+.27,.9,.62,13,'#325ec0'); box(x+.05,y+.27,.16,.62,8,'#24479c',13); box(x+.8,y+.27,.16,.62,8,'#24479c',13); }
  else if (o === 'kulkas') { box(x+.15,y+.15,.7,.7,54,'#dbe6ee'); box(x+.72,y+.85,.06,.03,18,'#555',24); }
  else if (o === 'tv') { box(x+.1,y+.3,.8,.45,14,'#6b3f22'); box(x+.15,y+.42,.7,.18,28,'#222',14); box(x+.2,y+.6,.6,.02,20,'#4fc3f7',18); }
  else if (o === 'toilet') { box(x+.3,y+.15,.4,.2,30,'#f7fbff'); box(x+.3,y+.35,.4,.45,14,'#fff'); }
  else if (o === 'shower') { box(x+.05,y+.05,.9,.9,5,'#cfd8dc'); box(x+.05,y+.05,.9,.06,52,'#9fe3ff99',5); box(x+.05,y+.11,.06,.84,52,'#9fe3ff99',5); }
  else if (o === 'tanaman') { box(x+.3,y+.3,.4,.4,15,'#b5532f'); const [px,py] = iso(x+.5,y+.5,30); for (let i = 0; i < 9; i++) circle(px+Math.cos(i*2.4)*11, py+Math.sin(i*2.4)*11, 9, i%2 ? '#2e7d32' : '#57a85a'); }
}
function scene(t) {
  rect(0,0,960,528,grad(0,528,'#2b2147','#56406b'),0);
  for (let i = 0; i < W; i++) box(i,-.2,1,.2,55,'#dce3d0');
  for (let i = 0; i < H; i++) box(-.2,i,.2,1,55,'#c9d2bd');
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
    const wood = house.floor[[x,y]], q = [iso(x,y), iso(x+1,y), iso(x+1,y+1), iso(x,y+1)];
    poly(q, wood ? '#b9783c' : (x+y)%2 ? '#8e2443' : '#87203e');
    if (wood) { poly([iso(x+.5,y+.1), iso(x+.9,y+.5), iso(x+.5,y+.9), iso(x+.1,y+.5)], '#e0ad66'); poly([iso(x+.5,y+.3), iso(x+.7,y+.5), iso(x+.5,y+.7), iso(x+.3,y+.5)], '#8a4f25'); }
    else circle(...iso(x+.5,y+.5), 1.5, '#d8708a');
  }
  const items = Object.entries(house.obj).map(([k,o]) => { const [x,y] = k.split(',').map(Number); return [x+y+1, () => furniture(o,x,y)]; });
  for (const a of sims) items.push([a.x/T+a.y/T, () => {
    const [px,py] = iso(a.x/T, a.y/T);
    person({x:px, y:py-34, step:a.step}, a.color);
    if (a === me) { const g = py-112+Math.sin(t*3)*3; poly([[px,g-12],[px+8,g],[px,g+12],[px-8,g]], '#3ee04c'); poly([[px,g-12],[px,g+12],[px-8,g]], '#fff5'); }
    text(a.name, px, py+14, 13, '#fff');
  }]);
  items.sort((a,b) => a[0]-b[0]).forEach(i => i[1]());
  for (const a of sims) if (a.sayT > 0) { const [px,py] = iso(a.x/T, a.y/T); rect(px-92,py-132,184,28,'#fff',14); poly([[px-6,py-106],[px+6,py-106],[px,py-94]], '#fff'); text(a.say, px, py-113); }
}
function loop(now) {
  const dt = Math.min(.05, (now-last)/1000); last = now;
  for (const a of sims) {
    for (const k in a.need) a.need[k] = Math.max(0, a.need[k] - dt*.6);
    a.sayT -= dt;
    if (move(a, 130, dt)) {
      if (a.path.length) { const [x,y] = a.path.shift(); a.tx = x*T+24; a.ty = y*T+24; }
      else {
        if (a.goal) arrive(a);
        if (a !== me && (a.idle -= dt) < 0) { a.idle = 5; Math.random() < .4 ? go(a, ...cell(me)) : go(a, Math.random()*W|0, Math.random()*H|0); }
      }
    }
  }
  scene(now/1000);
  $('#hud').textContent = `${me.name}: ` + Object.entries(me.need).map(([k,v]) => `${k} ${v|0}`).join(' | ') + ` | ❤️ akrab ${friend} | alat: ${tool}`;
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);