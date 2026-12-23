import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export const K = { name:"rbx_name", theme:"rbx_theme", coins:"rbx_coins", warteg:"rbx_w5", sims:"rbx_s5", dragon:"rbx_d5", obby:"rbx_o5" };
export const getName = () => localStorage.getItem(K.name) || "Anin";
export const setName = (v) => localStorage.setItem(K.name, (v||"").trim() || "Anin");
export const getTheme = () => localStorage.getItem(K.theme) || "";
export const setTheme = (v) => localStorage.setItem(K.theme, v || "");
export const getCoins = () => Number(localStorage.getItem(K.coins) || 250);
export const addCoins = (n) => { const v = Math.max(0, getCoins() + n); localStorage.setItem(K.coins, String(v)); return v; };
export const load = (k, fb) => { try { return { ...fb, ...JSON.parse(localStorage.getItem(k)||"{}") }; } catch { return { ...fb }; } };
export const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export function toast(msg) {
  let el = document.getElementById("rbxToast");
  if (!el) { el = document.createElement("div"); el.id="rbxToast"; el.className="toast"; document.body.appendChild(el); }
  el.textContent = msg; el.classList.add("show");
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("show"), 2200);
}

export function studTex(base="#4ade80", stud="#22c55e") {
  const c = document.createElement("canvas"); c.width=c.height=128; const x=c.getContext("2d");
  x.fillStyle=base; x.fillRect(0,0,128,128);
  for (let i=0;i<4;i++) for (let j=0;j<4;j++) {
    const px=i*32+6, py=j*32+6;
    x.fillStyle=stud; x.beginPath(); x.arc(px+10,py+10,10,0,Math.PI*2); x.fill();
    x.fillStyle="rgba(255,255,255,.28)"; x.beginPath(); x.arc(px+7,py+7,4,0,Math.PI*2); x.fill();
  }
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(18,18); return t;
}

export function makeRbxRig({ shirt=0x38bdf8, pants=0x1e3a8a, skin=0xfbbf24, label="" }={}) {
  const g=new THREE.Group();
  const mS=new THREE.MeshStandardMaterial({color:skin,roughness:.45}), mT=new THREE.MeshStandardMaterial({color:shirt,roughness:.5}), mP=new THREE.MeshStandardMaterial({color:pants,roughness:.65});
  const torso=new THREE.Mesh(new THREE.BoxGeometry(1.2,1.3,0.65),mT); torso.position.y=1.85; g.add(torso);
  const head=new THREE.Mesh(new THREE.BoxGeometry(1.05,1.05,1.05),mS); head.position.y=3.08; g.add(head);
  const eMat=new THREE.MeshBasicMaterial({color:0x0f172a});
  const eL=new THREE.Mesh(new THREE.BoxGeometry(.16,.22,.08),eMat); eL.position.set(-.22,3.12,.54);
  const eR=eL.clone(); eR.position.x=.22; g.add(eL,eR);
  const armL=new THREE.Mesh(new THREE.BoxGeometry(.55,1.25,.55),mS); armL.position.set(-.9,1.88,0);
  const armR=armL.clone(); armR.position.x=.9; g.add(armL,armR);
  const legL=new THREE.Mesh(new THREE.BoxGeometry(.56,1.2,.56),mP); legL.position.set(-.31,.6,0);
  const legR=legL.clone(); legR.position.x=.31; g.add(legL,legR);
  if (label) {
    const c=document.createElement("canvas"); c.width=256; c.height=64; const x=c.getContext("2d");
    x.fillStyle="rgba(15,23,42,.82)"; x.fillRect(10,10,236,44); x.strokeStyle="#fde047"; x.lineWidth=4; x.strokeRect(10,10,236,44);
    x.fillStyle="#fff"; x.font="bold 24px sans-serif"; x.textAlign="center"; x.fillText(label,128,40);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true}));
    sp.scale.set(2.8,.7,1); sp.position.y=4.15; g.add(sp);
  }
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  g.userData={armL,armR,legL,legR,walk:0};
  return g;
}

export function createRbxStage(container, { sky=0x5ab2ff, baseColor=0x4ade80, studColor=0x22c55e, camPos=[14,11,16] }={}) {
  const scene=new THREE.Scene(); scene.background=new THREE.Color(sky); scene.fog=new THREE.FogExp2(sky,.0045);
  const camera=new THREE.PerspectiveCamera(56,innerWidth/innerHeight,.2,900); camera.position.set(...camPos);
  const renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setPixelRatio(Math.min(devicePixelRatio||1,2)); renderer.setSize(innerWidth,innerHeight); renderer.shadowMap.enabled=true;
  container.appendChild(renderer.domElement);
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.enableDamping=true; controls.dampingFactor=.08; controls.rotateSpeed=.95; controls.maxPolarAngle=Math.PI*.49; controls.minDistance=4; controls.maxDistance=95;
  addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
  scene.add(new THREE.HemisphereLight(0xffffff,0x334155,1.25));
  const sun=new THREE.DirectionalLight(0xfffbeb,1.9); sun.position.set(26,42,20); sun.castShadow=true; scene.add(sun);
  const base=new THREE.Mesh(new THREE.BoxGeometry(120,2,120),new THREE.MeshStandardMaterial({map:studTex("#"+baseColor.toString(16).padStart(6,"0"),"#"+studColor.toString(16).padStart(6,"0"))}));
  base.position.y=-1; base.receiveShadow=true; scene.add(base);
  return {scene,camera,renderer,controls,sun};
}

export function bindRbxMover(player, controls, { speed=12, jump=14, minY=0, bounds=52 }={}) {
  const keys={}; let vy=0, grounded=true;
  addEventListener("keydown",e=>{const k=e.key.toLowerCase(); keys[k]=true; if(e.code==="Space"&&grounded){vy=jump;grounded=false;} if(k==="q")controls.autoRotate=!controls.autoRotate;});
  addEventListener("keyup",e=>{keys[e.key.toLowerCase()]=false;});
  return (dt,t)=>{
    const f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);
    const s=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
    const dir=new THREE.Vector3(); cameraForward(controls,dir);
    const right=new THREE.Vector3().crossVectors(dir,THREE.Object3D.DEFAULT_UP).normalize();
    const move=new THREE.Vector3().addScaledVector(dir,f).addScaledVector(right,s);
    const spd=speed*(keys.shift?1.65:1);
    if(move.lengthSq()>.001){
      move.normalize();
      player.position.addScaledVector(move,spd*dt);
      const targetYaw=Math.atan2(move.x,move.z);
      let diff=targetYaw-player.rotation.y;
      while(diff>Math.PI)diff-=Math.PI*2; while(diff<-Math.PI)diff+=Math.PI*2;
      player.rotation.y+=diff*.22;
      player.userData.walk+=dt*(keys.shift?16:11);
    } else player.userData.walk=0;
    const sw=Math.sin(player.userData.walk)*.75;
    player.userData.legL.rotation.x=sw; player.userData.legR.rotation.x=-sw;
    player.userData.armL.rotation.x=-sw*.7; player.userData.armR.rotation.x=sw*.7;
    vy-=32*dt; player.position.y+=vy*dt;
    if(player.position.y<=minY){player.position.y=minY;vy=0;grounded=true;}
    player.position.x=Math.max(-bounds,Math.min(bounds,player.position.x));
    player.position.z=Math.max(-bounds,Math.min(bounds,player.position.z));
    const prev=controls.target.clone();
    const nextT=player.position.clone().add(new THREE.Vector3(0,2.6,0));
    controls.target.lerp(nextT,.22);
    controls.object.position.add(controls.target.clone().sub(prev));
    controls.update();
    if(t!==undefined&&player.userData.bob)player.userData.bob.rotation.y=t*2;
  };
}
function cameraForward(controls,out){out.subVectors(controls.target,controls.object.position);out.y=0;if(out.lengthSq()<.001)out.set(0,0,-1);out.normalize();}
