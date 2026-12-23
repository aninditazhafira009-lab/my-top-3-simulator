export function isoToScreen(x, y, originX, originY, tileW = 64, tileH = 32) {
  return {
    sx: originX + (x - y) * (tileW / 2),
    sy: originY + (x + y) * (tileH / 2)
  };
}

export function drawRoundedRect(ctx, x, y, w, h, r = 8) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

export function drawShadow(ctx, x, y, rx = 16, ry = 8, alpha = 0.25) {
  ctx.save();
  ctx.fillStyle = `rgba(15, 10, 5, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawCharacter(ctx, x, y, opts = {}) {
  const {
    skin = "#f5d0b5",
    hair = "#2c1e16",
    shirt = "#ea580c",
    pants = "#1e3a8a",
    name = "",
    holding = null,
    walkPhase = 0,
    facing = 1,
    plumbob = false,
    bubble = null
  } = opts;

  const bob = Math.sin(walkPhase) * 2.5;
  const legSwing = Math.sin(walkPhase) * 4;

  ctx.save();
  drawShadow(ctx, x, y + 4, 15, 7, 0.28);

  // Kaki
  ctx.lineCap = "round";
  ctx.lineWidth = 6;
  ctx.strokeStyle = pants;
  ctx.beginPath();
  ctx.moveTo(x - 5, y - 14 + bob);
  ctx.lineTo(x - 6 - legSwing * 0.5, y + 2);
  ctx.moveTo(x + 5, y - 14 + bob);
  ctx.lineTo(x + 6 + legSwing * 0.5, y + 2);
  ctx.stroke();

  // Sepatu
  ctx.fillStyle = "#1f2937";
  ctx.beginPath();
  ctx.ellipse(x - 6 - legSwing * 0.5, y + 2, 4, 2.5, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 6 + legSwing * 0.5, y + 2, 4, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Badan / Baju
  ctx.fillStyle = shirt;
  drawRoundedRect(ctx, x - 11, y - 36 + bob, 22, 24, 7);
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.18)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Lengan
  ctx.strokeStyle = skin;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 32 + bob);
  ctx.lineTo(x - 15, y - 20 + bob - legSwing * 0.4);
  ctx.moveTo(x + 10, y - 32 + bob);
  ctx.lineTo(x + (holding ? 18 : 15), y - (holding ? 26 : 20) + bob);
  ctx.stroke();

  // Kepala
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(x, y - 47 + bob, 11.5, 0, Math.PI * 2);
  ctx.fill();

  // Rambut rapi aesthetic
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.arc(x, y - 49.5 + bob, 12, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();

  // Mata & pipi
  ctx.fillStyle = "#1f2937";
  ctx.beginPath();
  ctx.arc(x - 3.5 + facing * 1.5, y - 46 + bob, 1.5, 0, Math.PI * 2);
  ctx.arc(x + 3.5 + facing * 1.5, y - 46 + bob, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(244, 114, 182, 0.35)";
  ctx.beginPath();
  ctx.arc(x - 6, y - 43 + bob, 2.2, 0, Math.PI * 2);
  ctx.arc(x + 6, y - 43 + bob, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Barang yang dipegang
  if (holding) {
    ctx.font = "18px serif";
    ctx.textAlign = "center";
    ctx.fillText(holding, x + 20, y - 23 + bob);
  }

  // Nama di bawah/atas
  if (name) {
    ctx.font = "700 11px Plus Jakarta Sans";
    const tw = ctx.measureText(name).width + 12;
    ctx.fillStyle = "rgba(15,23,42,0.75)";
    drawRoundedRect(ctx, x - tw / 2, y - 74 + bob, tw, 16, 6);
    ctx.fill();
    ctx.fillStyle = "#fde68a";
    ctx.textAlign = "center";
    ctx.fillText(name, x, y - 62 + bob);
  }

  // Plumbob Sims
  if (plumbob) {
    const py = y - 84 + Math.sin(performance.now() / 220) * 3;
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.moveTo(x, py - 11);
    ctx.lineTo(x + 7, py);
    ctx.lineTo(x, py + 11);
    ctx.lineTo(x - 7, py);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#dcfce7";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Bubble pikiran / review
  if (bubble) {
    ctx.font = "700 11px Plus Jakarta Sans";
    const bw = Math.max(46, ctx.measureText(bubble).width + 16);
    const bx = x - bw / 2;
    const by = y - 102 + bob;
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, bx, by, bw, 22, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#0f172a";
    ctx.textAlign = "center";
    ctx.fillText(bubble, x, by + 15);
  }

  ctx.restore();
}