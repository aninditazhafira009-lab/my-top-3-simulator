const $ = s => document.querySelector(s);
const cv = $('#game'), c = cv.getContext('2d');
const pick = a => a[Math.random()*a.length|0];
function move(a, speed, dt) {
  const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy), s = speed*dt;
  if (d <= s) { a.x = a.tx; a.y = a.ty; return true; }
  a.x += dx/d*s; a.y += dy/d*s; a.step = (a.step||0) + dt*12; return false;
}

function rect(x,y,w,h,color,r=10) { c.fillStyle = color; c.beginPath(); c.roundRect(x,y,w,h,r); c.fill(); }
function circle(x,y,r,color) { c.fillStyle = color; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); }
function text(t,x,y,size=14,color='#3b2417') { c.fillStyle = color; c.font = `800 ${size}px 'Baloo 2',sans-serif`; c.textAlign = 'center'; c.fillText(t,x,y); }
function grad(y0,y1,a,b) { const g = c.createLinearGradient(0,y0,0,y1); g.addColorStop(0,a); g.addColorStop(1,b); return g; }
function person(a, shirt, chef) {
  const {x,y} = a, s = Math.sin(a.step||0)*5, girl = ['#d6457a','#8e5bd0','#2f9e55'].includes(shirt);
  const limb = (x1,y1,x2,y2,col,w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke(); };
  const oval = (px,py,rx,ry,col) => { c.fillStyle = col; c.beginPath(); c.ellipse(px,py,rx,ry,0,0,7); c.fill(); };
  oval(x,y+35,22,7,'#0004');
  if (girl) rect(x-18,y-52,36,46,'#2b1710',16);
  limb(x-7,y+6,x-8,y+30+s*.6,'#2d3a5c',10); limb(x+7,y+6,x+8,y+30-s*.6,'#2d3a5c',10);
  oval(x-9,y+33+s*.6,8,4,'#f4f4f4'); oval(x+9,y+33-s*.6,8,4,'#f4f4f4');
  limb(x-15,y-13,x-21,y+8+s,'#eeb88f',7); limb(x+15,y-13,x+21,y+8-s,'#eeb88f',7);
  rect(x-16,y-22,32,34,shirt,11); rect(x-16,y-22,32,34,grad(y-22,y+12,'#fff3','#0004'),11);
  limb(x-14,y-15,x-18,y-5,shirt,10); limb(x+14,y-15,x+18,y-5,shirt,10);
  if (chef) rect(x-11,y-8,22,26,'#fff8e7',5);
  rect(x-4,y-27,8,8,'#dfa57c',2);
  oval(x,y-39,14,16,'#f6c9a0');
  oval(x,y-50,16,9,'#2b1710'); oval(x-9,y-47,8,7,'#2b1710'); oval(x+4,y-52,9,5,'#5a3a28');
  for (const d of [-5,5]) { oval(x+d,y-38,2.8,3.2,'#fff'); oval(x+d,y-37.5,1.8,2.4,'#3a2015'); limb(x+d-3,y-43,x+d+3,y-43.5,'#3a2015',1.4); oval(x+d*1.8,y-32,3,2,'#f2847a66'); }
  limb(x-3,y-30,x+3,y-30,'#b4483c',2);
}