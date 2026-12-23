// [lauk goreng, lauk bakar, sayur, cerita]
const DAYS = [
 ['Ayam Goreng','Ayam Bakar','Sayur Sop','Hari pertama! Warteg warisan Ibu resmi kamu pegang.'],
 ['Tempe Orek','Ikan Bakar','Sayur Asem','Tetangga mulai dengar masakanmu enak.'],
 ['Telur Balado','Lele Bakar','Sayur Lodeh','Anak kos datang di tanggal tua.'],
 ['Perkedel','Sate Ayam','Capcay','Orang kantoran mulai pesan online.'],
 ['Ikan Goreng','Terong Bakar','Sayur Bayam','Warung sebelah buka promo. Jaga rasa!'],
 ['Bakwan','Tahu Bakar','Gulai Nangka','Kabarnya ada food vlogger lewat.'],
 ['Rendang','Bebek Bakar','Soto Bening','Hari terakhir. Buktikan Ibu tidak salah pilih.']
];
const DRINKS = {teh:['Es Teh Sachet',4000], kopi:['Kopi Sachet',5000], jeruk:['Es Jeruk Sachet',5000]};
const PRICE = {nasi:5000, goreng:8000, bakar:10000, sop:4000};
const ICON = {nasi:'🍚', goreng:'🍗', bakar:'🍖', sop:'🥣', teh:'🍵', kopi:'☕', jeruk:'🍊'};
const NAMES = ['Budi','Sari','Pak Joko','Bu Rina','Dimas','Ayu','Mas Agus','Lala','Kevin','Mbak Dewi','Raka','Nadia'];
const ST = [['nasi',90],['goreng',210],['bakar',330],['sop',450],['minum',570],['piring',690],['bungkus',800],['sampah',895]]
  .map(([id,x]) => ({id,x,y:130,t:null,stock:3}));
ST.push({id:'kasir',x:870,y:290}, {id:'hp',x:870,y:420});

let G, hero = {x:480,y:260,tx:480,ty:260,goal:null,name:'Sekar',step:0}, hand = null, paused = true, keys = {}, last = 0, msg = '', msgT = 0;
const rp = n => 'Rp' + n.toLocaleString('id-ID');
const say = t => { msg = t; msgT = 3; };
const label = id => ({nasi:'Nasi', goreng:DAYS[G.day][0], bakar:DAYS[G.day][1], sop:DAYS[G.day][2], minum:'Minuman', piring:'Piring', bungkus:'Bungkus', sampah:'Sampah', kasir:'Kasir', hp:'HP Ojol'}[id] || DRINKS[id][0]);

function modal(html, buttons = []) {
  paused = true; keys = {};
  $('#box').innerHTML = html;
  buttons.forEach(([text, fn, keep]) => {
    const b = document.createElement('button'); b.textContent = text;
    b.onclick = () => { if (!keep) close(); fn(); };
    $('#box').append(b);
  });
  $('#modal').style.display = 'grid';
}
const close = () => { $('#modal').style.display = 'none'; paused = false; };

function startDay(day, simpan = true) {
  G = {day, money: G ? G.money : 0, left: 3 + Math.ceil(day/2), wait: 1, list: [], inbox: [], stars: []};
  ST.forEach(s => { s.t = null; s.stock = 3; });
  hand = null;
  if (simpan) save(hero.name, day, G.money);
  modal(`<h2>Day ${day+1}</h2><p>${DAYS[day][3]}</p><p>Menu: Nasi, ${DAYS[day].slice(0,3).join(', ')}</p>`, [['Buka warung', () => {}]]);
}

function spawn() {
  const type = pick(G.day ? ['makan','bungkus','online'] : ['makan','bungkus','makan','online']);
  const order = ['nasi', pick(['goreng','bakar'])];
  if (Math.random() < .6) order.push('sop');
  order.push(pick(Object.keys(DRINKS)));
  const p = {name: pick(NAMES), type, order, pay: type === 'online' ? 'app' : pick(['cash','qris']),
    x: 1000, y: 470, wait: 0, mistake: 0, state: 'in', color: pick(['#e4572e','#3a86c8','#8e5bd0','#f0a202','#d6457a'])};
  if (type === 'online') { p.name += ' (' + pick(['Grab','ShopeeFood']) + ')'; G.inbox.push(p); say('📱 Ada pesanan online masuk! Buka HP.'); }
  else place(p);
}
function place(p) {
  const spots = p.type === 'makan' ? [[170,405],[370,405],[570,405]] : p.type === 'online' ? [[730,480],[620,500],[510,500]] : [[700,310],[590,310],[480,310]];
  const free = spots.find(s => !G.list.some(o => o.tx === s[0] && o.ty === s[1]));
  [p.tx, p.ty] = free || [400 + Math.random()*300, 500];
  G.list.push(p);
}

function phone() {
  if (paused) return;
  const p = G.inbox[0];
  if (!p) return modal('<h2>📱 HP Ojol</h2><p>Belum ada pesanan masuk.</p>', [['Tutup', () => {}]]);
  modal(`<h2>📱 Pesanan ${p.name}</h2><p>${p.order.map(label).join(', ')}</p><p>Wajib dibungkus. Sudah dibayar lewat aplikasi.</p>`,
    [['Terima pesanan', () => { G.inbox.shift(); place(p); }], ['Nanti', () => {}]]);
}

function action(o) {
  if (o.order) return customer(o);
  if (o.id === 'hp') return phone();
  if (o.id === 'kasir') { const p = G.list.find(p => p.state === 'pay'); return p ? pay(p) : say('Belum ada yang mau bayar.'); }
  if (o.id === 'sampah') { hand = null; return say('Dibuang.'); }
  if (o.id === 'piring' || o.id === 'bungkus') {
    if (hand) return say('Tanganmu penuh. Buang dulu di tempat sampah.');
    hand = {box: o.id, items: []}; return;
  }
  if (o.id === 'minum') {
    if (!hand) return say('Ambil piring atau bungkus dulu.');
    return modal(`<h2>Seduh ${hand.box === 'piring' ? 'di gelas 🥛' : 'di plastik 🧋'}</h2>`,
      Object.keys(DRINKS).map(k => [DRINKS[k][0], () => hand.items.push(k)]));
  }
  if (o.t === null) { o.t = 0; return say('Memasak ' + label(o.id) + '...'); }
  if (o.t > 16 && o.stock === 3) { o.t = null; return say('Gosong! Masak ulang.'); }
  if (o.t < 4) return say('Belum matang.');
  if (!hand) return say('Ambil piring atau bungkus dulu.');
  hand.items.push(o.id);
  if (--o.stock === 0) { o.t = null; o.stock = 3; }
}

function customer(p) {
  if (p.state === 'pay') return pay(p);
  if (p.state !== 'wait') return say(p.name + ' belum bisa dilayani.');
  const box = p.type === 'makan' ? 'piring' : 'bungkus';
  if (!hand) return say(`${p.name}: ${p.order.map(label).join(', ')} (${box})`);
  if (hand.box !== box) return say(`${p.name} minta pakai ${box}!`);
  if ([...hand.items].sort().join() !== [...p.order].sort().join()) return say('Isinya belum sesuai pesanan.');
  hand = null;
  if (p.type === 'makan') { p.state = 'eat'; p.eat = 7; }
  else if (p.type === 'online') { G.money += total(p); review(p); }
  else { p.state = 'pay'; pay(p); }
}

const total = p => p.order.reduce((n, k) => n + (PRICE[k] || DRINKS[k][1]), 0);
function pay(p) {
  const t = total(p), done = () => { G.money += t; review(p); };
  if (p.pay === 'qris') {
    const qr = Array.from({length:289}, () => `<i style="background:${Math.random()<.5?'#111':'#fff'}"></i>`).join('');
    return modal(`<h2>QRIS (simulasi) ${rp(t)}</h2><div class="qr">${qr}</div>`, [['Cek notifikasi: sudah masuk', done]]);
  }
  const given = [20000,50000,100000].find(v => v >= t) || t;
  let change = 0;
  const draw = () => {
    modal(`<h2>Kasir</h2><p>Total ${rp(t)}<br>Uang ${p.name}: ${rp(given)}</p><h3>Kembalian disiapkan: ${rp(change)}</h3>`,
      [500,1000,2000,5000,10000,20000,50000].map(v => [rp(v), () => { change += v; draw(); }, true])
      .concat([['Ulang', () => { change = 0; draw(); }, true], ['Serahkan', () => {
        if (change === given - t) { close(); done(); } else { p.mistake++; change = 0; draw(); say('Kembalian salah, hitung lagi.'); }
      }, true]]));
  };
  draw();
}

function review(p) {
  const s = Math.max(1, 5 - Math.floor(p.wait/30) - p.mistake);
  G.stars.push(s); p.state = 'out'; p.tx = 1010; p.ty = 480;
  const text = s >= 5 ? 'Enak banget, besok ke sini lagi!' : s >= 3 ? 'Lumayan enak, tapi bisa lebih cepat.' : 'Kurang puas, kelamaan.';
  modal(`<h2>${'⭐'.repeat(s)}</h2><p><b>${p.name}:</b> "${text}"</p>`, [['Lanjut', () => {}]]);
}

async function endDay() {
  const avg = G.stars.length ? +(G.stars.reduce((a,b) => a+b, 0) / G.stars.length).toFixed(1) : 0;
  const day = G.day, next = day < 6 ? day + 1 : 0;
  modal(`<h2>Day ${day+1} selesai</h2><p>Uang: ${rp(G.money)}<br>Rating: ${avg} ⭐</p>${day === 6 ? '<p><b>Tamat! Warteg kamu jadi legenda.</b></p>' : ''}<ol id="top"></ol>`,
    [[day < 6 ? 'Hari berikutnya' : 'Main lagi', () => { if (day === 6) G = null; startDay(next); }]]);
  save(hero.name, next, day < 6 ? G.money : 0);
  if (!await login()) return;
  const {error} = await db.from('skor').insert({nama: hero.name, hari: day+1, uang: G.money, bintang: avg});
  const {data} = await db.from('skor').select('nama,hari,uang').order('uang', {ascending:false}).limit(5);
  const ol = $('#top'); if (!ol) return;
  if (error || !data) return ol.textContent = 'Skor gagal disimpan/dimuat. Cek config.js dan SQL.';
  data.forEach(r => { const li = document.createElement('li'); li.textContent = `${r.nama}, day ${r.hari}, ${rp(r.uang)}`; ol.append(li); });
}

function update(dt) {
  msgT -= dt;
  const kx = (keys.d||keys.arrowright?1:0) - (keys.a||keys.arrowleft?1:0), ky = (keys.s||keys.arrowdown?1:0) - (keys.w||keys.arrowup?1:0);
  if (kx || ky) {
    hero.goal = null;
    hero.x = hero.tx = Math.max(30, Math.min(930, hero.x + kx*260*dt));
    hero.y = hero.ty = Math.max(195, Math.min(500, hero.y + ky*260*dt));
    hero.step += dt*12;
  } else if (move(hero, 280, dt) && hero.goal) { const g = hero.goal; hero.goal = null; action(g); }
  ST.forEach(s => { if (s.t !== null) s.t += dt; });
  G.wait -= dt;
  if (G.left && G.wait <= 0) { G.left--; G.wait = 18 - G.day; spawn(); }
  G.list.forEach(p => {
    const there = move(p, 160, dt);
    if (p.state === 'in' && there) p.state = 'wait';
    if (p.state === 'wait' || p.state === 'pay') p.wait += dt;
    if (p.state === 'eat' && (p.eat -= dt) <= 0) { p.state = 'pay'; say(p.name + ' selesai makan, mau bayar.'); }
    if (p.state === 'wait' && p.wait > 150) { p.state = 'out'; p.tx = 1010; G.stars.push(1); say(p.name + ' pergi karena kelamaan.'); }
  });
  G.list = G.list.filter(p => !(p.state === 'out' && p.x >= 1000));
  if (!G.left && !G.list.length && !G.inbox.length && !paused) endDay();
}

const pick2 = x => ['#e8402f','#f5b21c','#2f8fd8','#2fa35a'][(x/38|0)%4];
function draw() {
  rect(0,0,960,540,'#b9734a',0);
  for (let y = 164, r = 0; y < 540; y += 32, r++) for (let x = -(r%2)*32; x < 960; x += 64) rect(x+1,y+1,62,30,(x*7+y)%3 ? '#d8a06a' : '#cf955f',3);
  rect(0,50,960,114,'#c79452',0);
  for (let x = 0; x < 960; x += 16) for (let y = 50; y < 164; y += 16) rect(x,y,15,15,(x+y)%32 ? '#d3a362' : '#b98543',2);
  for (let r = 0; r < 3; r++) for (let x = -(r%2)*17; x < 960; x += 34) { rect(x,r*18-4,32,28,['#d9653b','#c4512f','#a94126'][r],12); rect(x+6,r*18-2,6,22,'#ffffff30',3); }
  rect(0,60,960,8,'#6b3f22',0);
  for (let x = 25; x < 960; x += 38) if (x < 330 || x > 630) { rect(x,68,1,6,'#553',0); rect(x-10,73,20,15,pick2(x),3); rect(x-10,77,20,4,'#fff9',0); }
  rect(345,8,270,66,'#fff',8); rect(350,13,260,38,'#d62f2a',5);
  text('WARTEG',480,42,32,'#fff'); text('SUMBER SAYA MANUSIA',480,68,17,'#b3231f');
  rect(14,100,932,66,grad(100,166,'#9a5a30','#5e3218'),8); rect(14,146,932,8,'#e0a86c',3);
  const icons = {minum:'🥤', piring:'🍽️', bungkus:'📦', sampah:'🗑️', kasir:'💵', hp:'📱'};
  ST.forEach(s => {
    rect(s.x-46,s.y-38,96,78,'#0004',12);
    rect(s.x-48,s.y-42,96,78,grad(s.y-42,s.y+36,'#fffdf4','#f1d7a8'),12);
    rect(s.x-42,s.y-38,84,5,'#fff',3);
    text(icons[s.id] || ICON[s.id], s.x, s.y, 34);
    rect(s.x-45,s.y+12,90,19,'#7a4222',6); text(label(s.id), s.x, s.y+26, 12, '#fff3d6');
    if (s.t !== null) {
      rect(s.x-40,s.y+40,80,10,'#0006',5);
      rect(s.x-40,s.y+40,80*Math.min(1,s.t/4),10, s.t < 4 ? '#ffb000' : s.t > 16 && s.stock === 3 ? '#222' : '#35c06a',5);
      for (let i = 0; i < 3; i++) circle(s.x-18+i*18, s.y-46-((s.t*25+i*9)%24), 6, '#ffffff66');
      if (s.t >= 4) text(s.t > 16 && s.stock === 3 ? 'Gosong' : 'Siap ' + s.stock, s.x, s.y+66, 14, '#fff');
    }
  });
  for (const [x,y] of [[34,250],[34,305]]) { rect(x-20,y-20,40,48,grad(y-20,y+28,'#7fd35a','#2f7a2c'),14); rect(x-10,y-28,20,10,'#2f7a2c',3); }
  rect(12,350,44,62,grad(350,412,'#8fd0ff','#2467b5'),12); rect(24,340,20,12,'#dff',3);
  [170,370,570].forEach(x => { rect(x-66,455,10,40,'#5e3218',2); rect(x+56,455,10,40,'#5e3218',2); rect(x-75,420,150,44,grad(420,464,'#d99a5b','#8a5232'),12); rect(x-68,424,136,6,'#ffffff40',3); });
  for (const [px,py] of [[30,505],[930,505],[930,200]]) { for (let i = 0; i < 9; i++) circle(px+Math.cos(i*2.4)*18, py-20+Math.sin(i*2.4)*13, 13, i%2 ? '#3f9a45' : '#5dbb53'); rect(px-15,py-6,30,30,'#b5532f',6); }
  [...G.list, hero].sort((a,b) => a.y-b.y).forEach(a => {
    person(a, a === hero ? '#2f9e55' : a.color, a === hero);
    text(a.name, a.x, a.y+52, 14);
    if (a.state === 'wait') {
      rect(a.x-55,a.y-100,110,32,'#fff');
      text(a.order.map(k => ICON[k]).join(''), a.x, a.y-78, 18);
      text(a.type === 'makan' ? '🍽️' : '📦', a.x+62, a.y-78, 18);
    }
    if (a.state === 'eat') text('😋 nyam nyam', a.x, a.y-68, 16);
    if (a.state === 'pay') text('💰 bayar', a.x, a.y-68, 18);
  });
  if (hand) {
    const x = hero.x, y = hero.y+4;
    if (hand.box === 'piring') { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x,y,34,13,0,0,7); c.fill(); }
    else rect(x-30,y-12,60,24,'#b98552',5);
    text(hand.items.map(k => ICON[k]).join(''), x, y+5, 15);
    circle(x-30,y+6,6,'#f3c199'); circle(x+30,y+6,6,'#f3c199');
  }
  if (msgT > 0) { rect(150,510,660,28,'#3b2417'); text(msg,480,530,15,'#fff'); }
}

function loop(now) {
  const dt = Math.min(.05, (now-last)/1000); last = now;
  if (!paused) update(dt);
  draw();
  $('#hud').textContent = `Day ${G.day+1}   💰 ${rp(G.money)}   Antrean: ${G.left}   ${G.inbox.length ? '📱 Pesanan baru: ' + G.inbox.length : ''}`;
  requestAnimationFrame(loop);
}

cv.onclick = e => {
  const r = cv.getBoundingClientRect(), x = (e.clientX-r.left)*960/r.width, y = (e.clientY-r.top)*540/r.height;
  const p = G.list.find(p => p.state !== 'out' && Math.abs(p.x-x) < 45 && Math.abs(p.y-20-y) < 70);
  const o = p || ST.find(s => Math.abs(s.x-x) < 50 && Math.abs(s.y-y) < 45);
  hero.goal = o || null;
  hero.tx = o ? (o.id === 'kasir' || o.id === 'hp' ? o.x-75 : o.x) : x;
  hero.ty = Math.max(195, Math.min(500, o ? (p ? o.y-30 : o.y < 160 ? 210 : o.y) : y));
};
onkeydown = e => {
  if (paused) return;
  const k = e.key.toLowerCase(); keys[k] = true;
  if (k.startsWith('arrow')) e.preventDefault();
  if (k === 'e') {
    const near = [...G.list.filter(p => p.state !== 'out'), ...ST].map(o => [Math.hypot(o.x-hero.x, o.y-hero.y), o]).sort((a,b) => a[0]-b[0])[0];
    if (near && near[0] < 110) action(near[1]);
  }
};
onkeyup = e => keys[e.key.toLowerCase()] = false;
$('#hp').onclick = phone;

function baru() {
  modal('<h2>Siapa nama kamu?</h2><p>Ibu menitipkan warteg kepadamu. Tujuh hari untuk membuktikan diri.</p><input id="nm" maxlength="16" value="Sekar"><br>',
    [['Mulai', () => { hero.name = $('#nm').value.replace(/[<>&]/g,'').trim() || 'Sekar'; G = null; startDay(0); }, true]]);
}
$('#reset').onclick = () => {
  if (paused) return;
  modal('<h2>Mulai dari awal?</h2><p>Progres hari dan uang akan diganti.</p>', [['Ya, ulang', baru, true], ['Batal', () => {}]]);
};

startDay(0, false);
modal('<h2>Memuat simpanan...</h2>');
requestAnimationFrame(loop);
load().catch(() => null).then(s => {
  if (!s) return baru();
  modal(`<h2>Halo lagi, ${s.nama}!</h2><p>Simpanan terakhir: Day ${s.hari+1}, ${rp(s.uang)}</p>`, [
    ['Lanjutkan', () => { hero.name = s.nama; G = {money: s.uang}; startDay(s.hari); }],
    ['Mulai dari awal', baru, true]]);
});