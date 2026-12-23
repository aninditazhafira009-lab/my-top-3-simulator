import { initCloud, loadGame, saveGame, resetGame, getPlayerName } from "./supabase.js";
import { drawCharacter, drawRoundedRect } from "./canvas-utils.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
window.addEventListener("resize", resize);
resize();

const CHAT_LINES = ["Hai! Rumahmu rapi ya!", "Mau nonton TV bareng?", "Cuaca hari ini adem banget!", "Suka banget sama sofa birunya!", "Kopi dulu yuk ☕"];

let state = {
  day: 1,
  money: 5000000,
  mode: "move",
  furniture: [
    { type: "sofa", x: 340, y: 400 },
    { type: "table", x: 640, y: 270 },
    { type: "plant", x: 220, y: 500 },
    { type: "clock", x: 760, y: 460 },
    { type: "tv", x: 180, y: 390 }
  ],
  sims: [
    { name: getPlayerName(), x: 420, y: 370, tx: 420, ty: 370, shirt: "#ffffff", pants: "#2563eb", bubble: null, active: true, walkPhase: 0 },
    { name: "Rani", x: 580, y: 340, tx: 580, ty: 340, shirt: "#f472b6", pants: "#334155", bubble: "Hai!", active: false, walkPhase: 0 },
    { name: "Dimas", x: 660, y: 380, tx: 660, ty: 380, shirt: "#38bdf8", pants: "#1e293b", bubble: null, active: false, walkPhase: 0 }
  ]
};

document.querySelectorAll("[data-item]").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll("[data-item]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.mode = btn.dataset.item;
  };
});

canvas.addEventListener("click", async (e) => {
  const x = e.clientX, y = e.clientY;
  if (state.mode === "move") {
    state.sims[0].tx = x;
    state.sims[0].ty = y;
  } else {
    if (state.money >= 250000) {
      state.money -= 250000;
      state.furniture.push({ type: state.mode, x, y });
      document.getElementById("hudMoney").textContent = `Rp ${state.money.toLocaleString("id-ID")}`;
      await saveGame("sims", { day_number: state.day, money: state.money, state: { furniture: state.furniture } });
    }
  }
});

document.getElementById("btnChat").onclick = () => {
  const line = CHAT_LINES[Math.floor(Math.random() * CHAT_LINES.length)];
  state.sims[0].bubble = line;
  state.sims[1].bubble = "Setuju banget! 😊";
  setTimeout(() => { state.sims[0].bubble = null; state.sims[1].bubble = null; }, 3200);
};

document.getElementById("btnResetSims").onclick = async () => {
  if (!confirm("Reset rumah ke awal?")) return;
  await resetGame("sims");
  location.reload();
};

function drawFurniture(f) {
  ctx.save();
  if (f.type === "sofa") {
    ctx.fillStyle = "#1d4ed8";
    drawRoundedRect(ctx, f.x - 58, f.y - 24, 116, 40, 10);
    ctx.fill();
    ctx.fillStyle = "#2563eb";
    drawRoundedRect(ctx, f.x - 54, f.y - 34, 108, 20, 8);
    ctx.fill();
  } else if (f.type === "table") {
    ctx.fillStyle = "#78350f";
    drawRoundedRect(ctx, f.x - 65, f.y - 32, 130, 56, 8);
    ctx.fill();
    ctx.fillStyle = "#b45309";
    drawRoundedRect(ctx, f.x - 58, f.y - 26, 116, 44, 6);
    ctx.fill();
  } else if (f.type === "plant") {
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath(); ctx.arc(f.x, f.y + 4, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#15803d";
    ctx.beginPath(); ctx.arc(f.x, f.y - 10, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#22c55e";
    ctx.beginPath(); ctx.arc(f.x - 8, f.y - 14, 10, 0, Math.PI * 2); ctx.fill();
  } else if (f.type === "clock") {
    ctx.fillStyle = "#7c2d12";
    drawRoundedRect(ctx, f.x - 16, f.y - 54, 32, 68, 6);
    ctx.fill();
    ctx.fillStyle = "#fef3c7";
    ctx.beginPath(); ctx.arc(f.x, f.y - 34, 10, 0, Math.PI * 2); ctx.fill();
  } else if (f.type === "tv") {
    ctx.fillStyle = "#1f2937";
    drawRoundedRect(ctx, f.x - 28, f.y - 30, 56, 36, 6);
    ctx.fill();
    ctx.fillStyle = "#38bdf8";
    drawRoundedRect(ctx, f.x - 22, f.y - 25, 44, 24, 3);
    ctx.fill();
  }
  ctx.restore();
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  const w = canvas.width, h = canvas.height;
  // Lantai karpet merah marun klasik Sims
  ctx.fillStyle = "#7f1d1d";
  ctx.fillRect(0, 0, w, h);

  // Area parket kayu
  ctx.fillStyle = "#92400e";
  ctx.fillRect(w * 0.42, 0, w * 0.58, h * 0.56);
  ctx.strokeStyle = "rgba(253, 230, 138, 0.14)";
  ctx.lineWidth = 1;
  for (let x = w * 0.42; x < w; x += 48) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h * 0.56); ctx.stroke();
  }
  for (let y = 0; y < h * 0.56; y += 48) {
    ctx.beginPath(); ctx.moveTo(w * 0.42, y); ctx.lineTo(w, y); ctx.stroke();
  }

  // Furnitur
  state.furniture.forEach(drawFurniture);

  // Gerak Sims & AI obrolan
  state.sims.forEach((s, idx) => {
    const dx = s.tx - s.x, dy = s.ty - s.y;
    if (Math.hypot(dx, dy) > 4) {
      s.x += dx * dt * 3;
      s.y += dy * dt * 3;
      s.walkPhase += dt * 10;
    } else if (idx > 0 && Math.random() < 0.008) {
      s.tx = 220 + Math.random() * (w - 440);
      s.ty = 200 + Math.random() * (h - 320);
    }
    drawCharacter(ctx, s.x, s.y, {
      name: s.name,
      shirt: s.shirt,
      pants: s.pants,
      plumbob: s.active,
      bubble: s.bubble,
      walkPhase: s.walkPhase
    });
  });

  requestAnimationFrame(loop);
}

(async () => {
  await initCloud();
  const saved = await loadGame("sims");
  if (saved) {
    state.day = saved.day_number || 1;
    state.money = saved.money ?? 5000000;
    if (saved.state?.furniture) state.furniture = saved.state.furniture;
  }
  document.getElementById("hudMoney").textContent = `Rp ${state.money.toLocaleString("id-ID")}`;
  requestAnimationFrame(loop);
})();