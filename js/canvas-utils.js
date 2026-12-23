export function drawRoundedRect(ctx, x, y, w, h, r = 8) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.closePath(); }
export function drawCharacter(ctx, x, y, opts = {}) {
  const { skin = "#f5d0b5", hair = "#231914", shirt = "#ea580c", pants = "#1e3a8a", name = "", holding = null, walkPhase = 0, facing = 1, plumbob = false, bubble = null } = opts;
  const bob = Math.sin(walkPhase) * 2.5, swing = Math.sin(walkPhase) * 4.5;
  ctx.save();
  ctx.fillStyle = "rgba(15,10,5,0.25)"; ctx.beginPath(); ctx.ellipse(x, y + 4, 16, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.lineCap = "round"; ctx.lineWidth = 6.5; ctx.strokeStyle = pants;
  ctx.beginPath(); ctx.moveTo(x - 5, y - 14 + bob); ctx.lineTo(x - 6 - swing * 0.5, y + 2); ctx.moveTo(x + 5, y - 14 + bob); ctx.lineTo(x + 6 + swing * 0.5, y + 2); ctx.stroke();
  ctx.fillStyle = shirt; drawRoundedRect(ctx, x - 12, y - 38 + bob, 24, 26, 8); ctx.fill();
  ctx.strokeStyle = skin; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x - 10, y - 33 + bob); ctx.lineTo(x - 16, y - 20 + bob - swing * 0.35); ctx.moveTo(x + 10, y - 33 + bob); ctx.lineTo(x + (holding ? 19 : 16), y - (holding ? 26 : 20) + bob); ctx.stroke();
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(x, y - 49 + bob, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(x, y - 51.5 + bob, 12.5, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(x - 3.8 + facing * 1.4, y - 48 + bob, 1.6, 0, Math.PI * 2); ctx.arc(x + 3.8 + facing * 1.4, y - 48 + bob, 1.6, 0, Math.PI * 2); ctx.fill();
  if (holding) { ctx.font = "19px serif"; ctx.textAlign = "center"; ctx.fillText(holding, x + 22, y - 24 + bob); }
  if (name) { ctx.font = "700 11px system-ui, sans-serif"; const tw = ctx.measureText(name).width + 12; ctx.fillStyle = "rgba(15,23,42,0.82)"; drawRoundedRect(ctx, x - tw / 2, y - 77 + bob, tw, 16, 6); ctx.fill(); ctx.fillStyle = "#fde68a"; ctx.textAlign = "center"; ctx.fillText(name, x, y - 65 + bob); }
  if (plumbob) { const py = y - 88 + Math.sin(performance.now() / 220) * 3; ctx.fillStyle = "#22c55e"; ctx.beginPath(); ctx.moveTo(x, py - 11); ctx.lineTo(x + 7, py); ctx.lineTo(x, py + 11); ctx.lineTo(x - 7, py); ctx.closePath(); ctx.fill(); }
  if (bubble) { ctx.font = "700 11px system-ui, sans-serif"; const bw = Math.max(54, ctx.measureText(bubble).width + 18); ctx.fillStyle = "#fff"; ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 1.5; drawRoundedRect(ctx, x - bw / 2, y - 108 + bob, bw, 23, 10); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#0f172a"; ctx.textAlign = "center"; ctx.fillText(bubble, x, y - 93 + bob); }
  ctx.restore();
}
