import { initCloud, loadGame, saveGame, resetGame, getPlayerName } from "./supabase.js";
import { drawCharacter, drawRoundedRect } from "./canvas-utils.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

// Menu berbeda dari Day 1 sampai Day 7
const DAILY_MENUS = {
  1: { story: "Pembukaan Warteg! Fokus masak ayam bakar & goreng, sayur sop hangat, dan seduh minuman sachet.", foods: ["Nasi Ayam Bakar", "Nasi Ayam Goreng", "Sayur Sop"], drinks: ["Es Nutrisari", "Teh SariWangi", "Kopi Kapal Api"] },
  2: { story: "Ramai anak kos! Hari ini ada tongkol balado dan tempe orek manis.", foods: ["Nasi Tongkol Balado", "Nasi Tempe Orek", "Sayur Asem"], drinks: ["Es Marimas", "Es Milo", "Teh Tarik"] },
  3: { story: "Hujan turun, pelanggan cari yang hangat dan pedas!", foods: ["Nasi Telur Dadar", "Nasi Rendang", "Soto Ayam"], drinks: ["Jahe Hangat", "Kopi Good Day", "Teh Manis"] },
  4: { story: "Hari gajian, banyak pesanan kantor lewat GrabFood & ShopeeFood.", foods: ["Nasi Udang Balado", "Nasi Cumi Hitam", "Capcay"], drinks: ["Es Jasjus", "Pop Ice Coklat", "Es Teh"] },
  5: { story: "Jumat berkah! Banyak yang pesan bungkus buat dibagikan.", foods: ["Nasi Semur Jengkol", "Nasi Ayam Kecap", "Lodeh"], drinks: ["Es Nutrisari", "Susu Dancow", "Teh Tarik"] },
  6: { story: "Akhir pekan santai, pelanggan suka makan di tempat bareng teman.", foods: ["Nasi Lele Goreng", "Nasi Ati Ampela", "Tumis Kangkung"], drinks: ["Es Pop Ice", "Kopi Hitam", "Es Jeruk"] },
  7: { story: "Minggu puncak! Rating bagus bikin warteg makin terkenal.", foods: ["Nasi Spesial Komplit", "Nasi Kikil Pedas", "Sayur Sop"], drinks: ["Es Milo", "Teh SariWangi", "Nutrisari"] }
};

const CUSTOMER_NAMES = ["Budi", "Siti", "Raka", "Dewi", "Fajar", "Nadia", "Agus", "Lina", "Tono", "Wulan"];
const REVIEWS_GOOD = ["Enak banget!", "Mantap jiwa!", "Porsinya pas!", "Langganan nih!"];
const REVIEWS_OK = ["Lumayan lah.", "Cukup enak."];

let state = {
  day: 1,
  money: 150000,
  rating: 5.0,
  reviewsCount: 1,
  player: { x: 460, y: 360, holding: null, walkPhase: 0, facing: 1 },
  customers: [],
  onlineOrders: [],
  activePayCustomer: null
};

const keys = {};
window.addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;
  if (e.key.toLowerCase() === "e") performAction();
});
window.addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });

function getCurrentMenu() {
  return DAILY_MENUS[((state.day - 1) % 7) + 1];
}

function updateHUD() {
  document.getElementById("hudDay").textContent = `Day ${state.day}`;
  document.getElementById("hudMoney").textContent = `Rp ${state.money.toLocaleString("id-ID")}`;
  document.getElementById("hudRating").textContent = `⭐ ${state.rating.toFixed(1)}`;
  document.getElementById("holdingText").textContent = state.player.holding || "Kosong";
  document.getElementById("phoneCount").textContent = state.onlineOrders.length;
  const menu = getCurrentMenu();
  document.getElementById("storyTitle").textContent = `Cerita Hari Ini: Day ${state.day}`;
  document.getElementById("storyText").innerHTML = `${menu.story} <br><b>WASD/Panah</b> jalan • <b>E</b> layani pelanggan.`;

  const mb = document.getElementById("menuButtons");
  mb.innerHTML = "";
  [...menu.foods, ...menu.drinks].forEach(item => {
    const b = document.createElement("button");
    b.className = "toolbar-btn" + (state.player.holding === item ? " active" : "");
    b.textContent = item;
    b.onclick = () => { state.player.holding = item; updateHUD(); };
    mb.appendChild(b);
  });
}

function spawnCustomer() {
  if (state.customers.length >= 4) return;
  const menu = getCurrentMenu();
  const food = menu.foods[Math.floor(Math.random() * menu.foods.length)];
  const drink = menu.drinks[Math.floor(Math.random() * menu.drinks.length)];
  const dineIn = Math.random() > 0.45;
  const payMethod = Math.random() > 0.45 ? "CASH" : "QRIS";
  const price = 15000 + Math.floor(Math.random() * 4) * 5000;
  const paid = payMethod === "CASH" ? (Math.ceil(price / 50000) * 50000) : price;
  const slot = state.customers.length;

  state.customers.push({
    id: Date.now() + Math.random(),
    name: CUSTOMER_NAMES[Math.floor(Math.random() * CUSTOMER_NAMES.length)],
    order: Math.random() > 0.3 ? food : drink,
    dineIn,
    payMethod,
    price,
    paid,
    x: 240 + slot * 165,
    y: 470,
    targetX: 240 + slot * 165,
    targetY: 470,
    status: "waiting", // waiting -> eating -> leaving
    timer: 0,
    bubble: `${dineIn ? "🍽️" : "🛍️"} ${Math.random() > 0.3 ? food : drink}`,
    shirt: ["#2563eb", "#16a34a", "#9333ea", "#db2777", "#0d9488"][slot % 5]
  });
  // Samakan bubble dengan order
  const c = state.customers[state.customers.length - 1];
  c.bubble = `${dineIn ? "🍽️ Makan sini" : "🛍️ Bungkus"}: ${c.order}`;
}

function spawnOnlineOrder() {
  if (state.onlineOrders.length >= 3) return;
  const menu = getCurrentMenu();
  const app = Math.random() > 0.5 ? "GrabFood" : "ShopeeFood";
  const item = menu.foods[Math.floor(Math.random() * menu.foods.length)];
  state.onlineOrders.push({
    id: Date.now() + Math.random(),
    app,
    customer: CUSTOMER_NAMES[Math.floor(Math.random() * CUSTOMER_NAMES.length)],
    item,
    price: 22000 + Math.floor(Math.random() * 3) * 5000
  });
  updateHUD();
}

function openCashier(cust) {
  state.activePayCustomer = cust;
  const change = cust.paid - cust.price;
  document.getElementById("cashierDetail").innerHTML = `
    Pelanggan: <b>${cust.name}</b> (${cust.dineIn ? "Makan di Tempat • Piring" : "Bungkus • Kertas Minyak"})<br>
    Pesanan: <b>${cust.order}</b><br>
    Metode: <b>${cust.payMethod}</b> | Total: <b>Rp ${cust.price.toLocaleString("id-ID")}</b><br>
    ${cust.payMethod === "CASH" ? `Uang Diberikan: <b>Rp ${cust.paid.toLocaleString("id-ID")}</b> (Kembalian: Rp ${change.toLocaleString("id-ID")})` : "Scan QRIS berhasil, tidak perlu kembalian."}
  `;
  document.getElementById("cashBox").style.display = cust.payMethod === "CASH" ? "block" : "none";
  document.getElementById("changeInput").value = change;
  document.getElementById("cashierModal").classList.add("open");
}

document.getElementById("btnConfirmPay").onclick = async () => {
  const cust = state.activePayCustomer;
  if (!cust) return;
  const expected = cust.paid - cust.price;
  const given = Number(document.getElementById("changeInput").value || 0);
  const perfect = cust.payMethod === "QRIS" || given === expected;

  state.money += cust.price;
  state.rating = ((state.rating * state.reviewsCount) + (perfect ? 5 : 3.5)) / (state.reviewsCount + 1);
  state.reviewsCount++;
  state.player.holding = null;

  document.getElementById("cashierModal").classList.remove("open");

  if (cust.dineIn) {
    cust.status = "eating";
    cust.timer = 4.5;
    cust.targetY = 550;
    cust.bubble = "🍽️ Nyam nyam...";
  } else {
    cust.status = "leaving";
    cust.timer = 2.0;
    cust.bubble = perfect ? REVIEWS_GOOD[Math.floor(Math.random() * REVIEWS_GOOD.length)] : REVIEWS_OK[0];
  }
  updateHUD();
  await saveGame("warteg", { day_number: state.day, money: state.money, rating: state.rating, state: { reviewsCount: state.reviewsCount } });
};

function performAction() {
  const near = state.customers.find(c => c.status === "waiting" && Math.hypot(c.x - state.player.x, c.y - state.player.y) < 120);
  if (!near) return;
  if (!state.player.holding) {
    near.bubble = `Ambil ${near.order} dulu!`;
    return;
  }
  if (state.player.holding !== near.order) {
    near.bubble = `Bukan itu, mau ${near.order}!`;
    return;
  }
  openCashier(near);
}

document.getElementById("btnAction").onclick = performAction;

document.getElementById("btnPhone").onclick = () => {
  const list = document.getElementById("onlineOrdersList");
  list.innerHTML = state.onlineOrders.length === 0 ? "<p>Belum ada orderan online masuk.</p>" : "";
  state.onlineOrders.forEach((ord, idx) => {
    const div = document.createElement("div");
    div.style.cssText = "background:#0f172a;padding:12px;border-radius:12px;border:1px solid #334155;display:flex;justify-content:space-between;align-items:center;";
    div.innerHTML = `<div><b style="color:${ord.app === 'GrabFood' ? '#4ade80' : '#fb923c'}">${ord.app}</b> • ${ord.customer}<br><small>${ord.item} (Rp ${ord.price.toLocaleString("id-ID")})</small></div>`;
    const b = document.createElement("button");
    b.className = "toolbar-btn active";
    b.textContent = "Kemas & Kirim";
    b.onclick = async () => {
      state.money += ord.price;
      state.onlineOrders.splice(idx, 1);
      updateHUD();
      document.getElementById("btnPhone").click();
      await saveGame("warteg", { day_number: state.day, money: state.money, rating: state.rating, state: { reviewsCount: state.reviewsCount } });
    };
    div.appendChild(b);
    list.appendChild(div);
  });
  document.getElementById("phoneModal").classList.add("open");
};

document.getElementById("btnNextDay").onclick = async () => {
  state.day++;
  state.customers = [];
  spawnCustomer();
  updateHUD();
  await saveGame("warteg", { day_number: state.day, money: state.money, rating: state.rating, state: { reviewsCount: state.reviewsCount } });
};

document.getElementById("btnResetWarteg").onclick = async () => {
  if (!confirm("Reset Warteg ke Day 1?")) return;
  await resetGame("warteg");
  location.reload();
};

function drawWartegScene() {
  const w = canvas.width, h = canvas.height;
  // Background luar & aspal
  ctx.fillStyle = "#d9c2a3";
  ctx.fillRect(0, 0, w, h);

  // Jalan raya di bawah
  ctx.fillStyle = "#3f3f46";
  ctx.fillRect(0, h - 130, w, 130);
  ctx.strokeStyle = "#fde68a";
  ctx.lineWidth = 4;
  ctx.setLineDash([28, 22]);
  ctx.beginPath();
  ctx.moveTo(0, h - 65);
  ctx.lineTo(w, h - 65);
  ctx.stroke();
  ctx.setLineDash([]);

  // Dinding bata hangat ala Warung Life Simulator
  ctx.fillStyle = "#b45309";
  ctx.fillRect(40, 75, w - 80, 170);
  ctx.fillStyle = "#92400e";
  ctx.fillRect(40, 235, w - 80, 18);

  // Atap genteng terakota
  for (let x = 30; x < w - 30; x += 36) {
    ctx.fillStyle = (x / 36) % 2 === 0 ? "#c2410c" : "#ea580c";
    drawRoundedRect(ctx, x, 42, 34, 48, 8);
    ctx.fill();
  }

  // Papan nama merah putih
  ctx.fillStyle = "#dc2626";
  drawRoundedRect(ctx, 70, 95, 290, 56, 8);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = "800 22px Fredoka";
  ctx.textAlign = "left";
  ctx.fillText("WARTEG SUMBER", 86, 128);
  ctx.fillStyle = "#fef3c7";
  drawRoundedRect(ctx, 70, 154, 290, 32, 6);
  ctx.fill();
  ctx.fillStyle = "#991b1b";
  ctx.font = "700 15px Plus Jakarta Sans";
  ctx.fillText("SAYA MANUSIA", 140, 176);

  // Rak sachet warna-warni
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#ec4899"][i % 5];
    ctx.fillRect(410 + i * 24, 110, 16, 30);
    ctx.fillRect(410 + i * 24, 148, 16, 30);
  }

  // Etalase kaca warteg
  ctx.fillStyle = "#78350f";
  drawRoundedRect(ctx, 100, 290, w - 200, 62, 12);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 251, 235, 0.25)";
  drawRoundedRect(ctx, 115, 298, w - 230, 24, 6);
  ctx.fill();

  // Meja makan di tempat
  ctx.fillStyle = "#9a3412";
  drawRoundedRect(ctx, 180, 565, 220, 42, 8);
  ctx.fill();
  drawRoundedRect(ctx, 480, 565, 220, 42, 8);
  ctx.fill();
}

let lastTime = performance.now();
let spawnTimer = 0;
let onlineTimer = 0;

function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  // Gerak karakter pemain
  let vx = 0, vy = 0;
  if (keys["w"] || keys["arrowup"]) vy -= 1;
  if (keys["s"] || keys["arrowdown"]) vy += 1;
  if (keys["a"] || keys["arrowleft"]) { vx -= 1; state.player.facing = -1; }
  if (keys["d"] || keys["arrowright"]) { vx += 1; state.player.facing = 1; }
  if (vx || vy) {
    const len = Math.hypot(vx, vy);
    state.player.x = Math.max(80, Math.min(canvas.width - 80, state.player.x + (vx / len) * 230 * dt));
    state.player.y = Math.max(255, Math.min(canvas.height - 90, state.player.y + (vy / len) * 200 * dt));
    state.player.walkPhase += dt * 11;
  }

  spawnTimer += dt;
  onlineTimer += dt;
  if (spawnTimer > 5.5) { spawnCustomer(); spawnTimer = 0; }
  if (onlineTimer > 12) { spawnOnlineOrder(); onlineTimer = 0; }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawWartegScene();

  // Gambar pemain
  drawCharacter(ctx, state.player.x, state.player.y, {
    name: getPlayerName(),
    shirt: "#ea580c",
    pants: "#1e293b",
    holding: state.player.holding ? "🍱" : null,
    walkPhase: state.player.walkPhase,
    facing: state.player.facing
  });

  // Update & gambar pelanggan
  state.customers = state.customers.filter(c => {
    c.y += (c.targetY - c.y) * dt * 2.5;
    if (c.status === "eating" || c.status === "leaving") {
      c.timer -= dt;
      if (c.status === "eating" && c.timer <= 0) {
        c.status = "leaving";
        c.timer = 2.0;
        c.bubble = REVIEWS_GOOD[Math.floor(Math.random() * REVIEWS_GOOD.length)];
      } else if (c.status === "leaving" && c.timer <= 0) {
        return false;
      }
    }
    drawCharacter(ctx, c.x, c.y, {
      name: c.name,
      shirt: c.shirt,
      bubble: c.bubble,
      holding: c.status === "eating" ? "🍽️" : null
    });
    return true;
  });

  requestAnimationFrame(loop);
}

(async () => {
  await initCloud();
  const saved = await loadGame("warteg");
  if (saved) {
    state.day = saved.day_number || 1;
    state.money = saved.money ?? 150000;
    state.rating = Number(saved.rating || 5.0);
    state.reviewsCount = saved.state?.reviewsCount || 1;
  }
  spawnCustomer();
  spawnCustomer();
  spawnOnlineOrder();
  updateHUD();
  requestAnimationFrame(loop);
})();