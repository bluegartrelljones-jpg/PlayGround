import * as THREE from 'three';

const app=document.getElementById('app');
app.innerHTML=`<style>
*{box-sizing:border-box}html,body,#app{margin:0;width:100%;height:100%;overflow:hidden;background:#05070a;font-family:'Trebuchet MS',sans-serif}canvas{display:block}
#hud{position:fixed;inset:0;pointer-events:none;color:#e8edf2;text-shadow:0 2px 8px #000}#top{position:absolute;top:22px;left:24px}.label{font-size:11px;letter-spacing:.32em;color:#9ca8b4}.value{font:700 26px/1 monospace;margin-top:7px}#power{right:24px;left:auto;text-align:right}.bar{width:150px;height:5px;background:#24272a;margin-top:9px}.fill{height:100%;width:100%;background:#a8d3ba}
#room{position:absolute;left:24px;bottom:24px;border-left:3px solid #bdab72;padding-left:12px}#room b{display:block;font-size:18px}
#map{position:absolute;right:24px;bottom:24px;width:220px;height:152px;border:1px solid rgba(255,255,255,.18);background:rgba(8,12,15,.72);padding:8px;opacity:.95}.mapgrid{position:relative;width:100%;height:100%;border:1px solid #30363a}.room{position:absolute;border:1px solid #777;font-size:7px;text-align:center;padding-top:7px;color:#aaa}.dot{position:absolute;width:5px;height:5px;border-radius:50%;box-shadow:0 0 6px currentColor}
#scan{position:absolute;inset:0;border:1px solid rgba(220,235,255,.05);background:radial-gradient(circle at center,transparent 35%,rgba(0,0,0,.32) 100%)}
#title{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle,#1b2024 0,#080b0d 70%,#020303 100%);pointer-events:auto;transition:.8s}#title.hidden{opacity:0;pointer-events:none}h1{font:900 46px Georgia,serif;letter-spacing:.12em;margin:0;color:#d4c8a5;text-shadow:0 4px 22px #000}h1 span{display:block;text-align:center;font:12px monospace;letter-spacing:.55em;color:#9fa5a5;margin-top:12px}#start{margin-top:38px;padding:15px 35px;border:1px solid #c9b879;background:#171b1c;color:#eee;letter-spacing:.25em;font-weight:bold;cursor:pointer}#start:hover{background:#c9b879;color:#111}#controls{position:absolute;bottom:24px;font-size:10px;letter-spacing:.16em;color:#777}
.touch-stick{display:none;position:fixed;z-index:20;width:112px;height:112px;border-radius:50%;border:1px solid rgba(220,230,230,.26);background:radial-gradient(circle,rgba(180,200,200,.11) 0,rgba(20,28,30,.24) 62%,rgba(0,0,0,.32) 100%);touch-action:none;pointer-events:auto}.touch-stick.move{left:22px;bottom:28px}.touch-stick.look{right:22px;bottom:28px}.touch-knob{position:absolute;width:48px;height:48px;left:32px;top:32px;border-radius:50%;border:1px solid rgba(255,255,255,.42);background:rgba(150,170,170,.22);box-shadow:0 3px 14px rgba(0,0,0,.6)}
#flash{position:absolute;inset:0;background:white;opacity:0;pointer-events:none}#screamer{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:#140000}#screamer.show{display:flex}#death{font:900 72px Georgia,serif;color:#eee;transform:rotate(-4deg);text-shadow:8px 5px #5b0000}
@media(max-width:700px){#map{transform:scale(.78);transform-origin:bottom right}#room{bottom:18px}.value{font-size:21px}h1{font-size:32px}}
@media(hover:none),(pointer:coarse){.touch-stick{display:block}#controls{display:none}}@media(max-width:700px){#room{bottom:150px}}@media(orientation:landscape){.touch-stick.move{left:18px;bottom:18px}.touch-stick.look{right:18px;bottom:18px}}
</style><div id="hud"><div id="scan"></div><div id="top"><div class="label">NIGHT</div><div class="value" id="night">∞</div></div><div id="top" style="left:auto" id="power"><div class="label">POWER</div><div class="value" id="powerText">100%</div><div class="bar"><div class="fill" id="powerFill"></div></div></div><div id="room"><div class="label">CAMERA / LOCATION</div><b id="location">MAIN DINING</b></div><div id="map"><div class="mapgrid" id="mapgrid"><div class="room" style="left:5%;top:5%;width:28%;height:28%">STAGE</div><div class="room" style="left:36%;top:5%;width:29%;height:28%">DINING A</div><div class="room" style="right:5%;top:5%;width:27%;height:28%">DINING B</div><div class="room" style="left:5%;bottom:5%;width:28%;height:27%">KITCHEN</div><div class="room" style="left:36%;bottom:5%;width:29%;height:27%">SERVICE</div><div class="room" style="right:5%;bottom:5%;width:27%;height:27%">BACKSTAGE</div><div class="room" style="left:36%;top:36%;width:29%;height:27%">MAIN AREA</div></div></div><div id="flash"></div><div id="screamer"><div id="death">GAME OVER</div></div></div><div id="moveStick" class="touch-stick move"><div class="touch-knob"></div></div><div id="lookStick" class="touch-stick look"><div class="touch-knob"></div></div><div id="title"><h1>MIDNIGHT<span>INFINITE NIGHT</span></h1><button id="start">ENTER THE PIZZERIA</button><div id="controls">WASD MOVE · MOUSE LOOK · F FLASHLIGHT · C SECURITY MAP · SHIFT RUN</div></div>`;

const scene=new THREE.Scene();scene.background=new THREE.Color(0x090b0c);scene.fog=new THREE.FogExp2(0x090b0c,.035);
const camera=new THREE.PerspectiveCamera(74,innerWidth/innerHeight,.05,160);camera.position.set(0,1.65,8);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.72;app.prepend(renderer.domElement);

const hemi=new THREE.HemisphereLight(0x6c7a82,0x17120f,.24);scene.add(hemi);const amb=new THREE.AmbientLight(0xb7c6ca,.12);scene.add(amb);
const mat=(c,r=.0)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const box=(x,y,z,w,h,d,m,px=0,py=0,pz=0)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(px+x,py+y,pz+z);o.castShadow=o.receiveShadow=true;scene.add(o);return o};

// Building shell
box(0,0,0,34,.25,34,mat(0x17191a));
box(0,3,-17,34,6,.35,mat(0x252323));box(0,3,17,34,6,.35,mat(0x252323));box(-17,3,0,.35,6,34,mat(0x252323));box(17,3,0,.35,6,34,mat(0x252323));
// Room dividers and passages
box(-10,2,-8,5,4,.35,mat(0x39322b));box(10,2,-8,5,4,.35,mat(0x39322b));box(-15,2,-12,.35,4,10,mat(0x302e2b));box(15,2,-12,.35,4,10,mat(0x302e2b));box(0,2,-12,7,4,.35,mat(0x302e2b));
// Main dining tables
for(let i=-12;i<=12;i+=6){for(let j=-6;j<=6;j+=6){if((i*j)%12===0)continue;const t=box(i,1,j,4,.18,2.4,mat(0x554b3c));for(let k=-1;k<=1;k+=2){box(i+k*1.5,.48,j,1,.55,1.3,mat(0x8d3d32));}}}
// Stage
box(0,1,-14,10,.45,4,mat(0x5a211c));box(-3,2.2,-14,2.8,4,.2,mat(0x8d4e59));box(3,2.2,-14,2.8,4,.2,mat(0x8d4e59));
// Kitchen/service details
box(-14,1.2,-13,5,2,6,mat(0x60666a));for(let i=-15;i<-12;i+=1.5)box(i,2,-14,.9,1.5,.9,mat(0x9a9a91));
box(13,1,-13,5,.45,7,mat(0x3d4a52));
// Backstage boxes
for(let i=0;i<4;i++)box(12+i%2*2.2,.7,13+i*1.1,1.8,1.4,1.2,mat(i%2?0x463f34:0x6a4b3a));
// Party room decorations
for(let i=-15;i<=15;i+=5){box(i,2.5,16,.12,2.5,.12,mat(0x6b5d38));}

const lights=[];for(const p of [[-10,4,-10],[10,4,-10],[0,4,0],[13,4,12],[-13,4,12]]){const l=new THREE.PointLight(0xffe1a8,p[0]===0?1.1:.65,12);l.position.set(...p);l.castShadow=false;scene.add(l);lights.push(l)}

function makeGuard(name,color,hair,shirt){const g=new THREE.Group();const skin=mat(0xd3a68a);const body=mat(shirt);const head=new THREE.Mesh(new THREE.SphereGeometry(.35,16,12),skin);head.position.y=1.65;g.add(head);const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.75,4,8),body);torso.position.y=.85;g.add(torso);for(const s of [-1,1]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.12,.65,3,6),skin);arm.position.set(s*.55,.9,0);arm.rotation.z=s*.12;g.add(arm);const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.68,3,6),mat(0x20272c));leg.position.set(s*.22,.05,0);g.add(leg)}const hairMat=mat(hair);const haird=new THREE.Mesh(new THREE.SphereGeometry(.37,12,8,0,Math.PI*2,0,Math.PI*.55),hairMat);haird.position.set(0,1.76,0);g.add(haird);for(const s of [-1,1]){const lash=new THREE.Mesh(new THREE.BoxGeometry(.08,.025,.02),mat(0x111111));lash.position.set(s*.12,1.69,.33);lash.rotation.z=s*.25;g.add(lash)}g.userData={name,baseY:0,phase:Math.random()*6};g.position.set(0,0,3);scene.add(g);return g}
const guards=[makeGuard('PURPLE GUARD',0x0,0x6c4b8c,0x4b4f73),makeGuard('YELLOW GUARD',0x0,0xb9a23e,0x9b7134),makeGuard('BROWN GUARD',0x0,0x4b3022,0x304650),makeGuard('RED GUARD',0x0,0x8d2f28,0x3f5c57),makeGuard('GOLD GUARD',0x0,0xb89b3a,0x5a4b67)];guards.forEach((g,i)=>g.position.set(-5+i*2.5,0,7));

function animatronic(type,color,accent,position){const g=new THREE.Group();const fur=mat(color,.55),dark=mat(accent,.35);const body=new THREE.Mesh(new THREE.CapsuleGeometry(.55,1.15,5,10),fur);body.position.y=1.15;g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.58,18,14),fur);head.position.y=2.15;g.add(head);for(const s of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),mat(s<0?0xff4e62:0xe3dfd1));eye.position.set(s*.22,2.22,.51);g.add(eye);const ear=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,.55,10),fur);ear.position.set(s*.42,2.72,0);ear.rotation.z=s*.12;g.add(ear);const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.85,4,8),fur);arm.position.set(s*.7,1.15,0);arm.rotation.z=s*.15;g.add(arm);const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.18,.72,4,8),dark);leg.position.set(s*.28,.05,0);g.add(leg)}g.position.copy(position);g.userData={type,phase:Math.random()*6,route:Math.floor(Math.random()*7),speed:type==='Foxy'?1.25:.48};scene.add(g);return g}
const chars=[
 animatronic('Foxy',0x70402e,0x2b1d18,new THREE.Vector3(-12,0,-12)),
 animatronic('Freddy',0x3b2b23,0x9b7b39,new THREE.Vector3(-3,0,-13)),
 animatronic('Bonnie',0x3a3e63,0x261d32,new THREE.Vector3(3,0,-13)),
 animatronic('Chica',0xd4b84c,0xe18c72,new THREE.Vector3(8,0,-11)),
 animatronic('Golden Freddy',0xb8a76d,0x18120b,new THREE.Vector3(-15,0,14)),
 animatronic('Shadow Freddy',0x171827,0x08090d,new THREE.Vector3(14,0,-14))
];

const routes=[new THREE.Vector3(-12,0,-12),new THREE.Vector3(-10,0,-5),new THREE.Vector3(-5,0,-8),new THREE.Vector3(0,0,-2),new THREE.Vector3(8,0,-6),new THREE.Vector3(13,0,-12),new THREE.Vector3(13,0,12),new THREE.Vector3(5,0,12),new THREE.Vector3(-8,0,12),new THREE.Vector3(-13,0,5),new THREE.Vector3(-13,0,-10),new THREE.Vector3(14,0,-14)];

const keys={};let started=false,flash=false,power=100,yaw=0,pitch=0;let selectedGuard=0,last=performance.now();
const touchMove={x:0,y:0};
const touchLook={x:0,y:0};

function setupStick(id,vector){
 const stick=document.getElementById(id);const knob=stick.querySelector('.touch-knob');let active=false;
 const update=e=>{const touch=e.touches ? [...e.touches].find(t=>t.identifier===active) : null;if(!touch)return;const r=stick.getBoundingClientRect();const cx=r.left+r.width/2,cy=r.top+r.height/2;const dx=Math.max(-40,Math.min(40,touch.clientX-cx));const dy=Math.max(-40,Math.min(40,touch.clientY-cy));vector.x=dx/40;vector.y=dy/40;knob.style.transform=`translate(${dx}px,${dy}px)`};
 stick.addEventListener('touchstart',e=>{e.preventDefault();active=e.changedTouches[0].identifier;update(e)},{passive:false});
 stick.addEventListener('touchmove',e=>{e.preventDefault();update(e)},{passive:false});
 const reset=e=>{if(e.changedTouches&&active!==e.changedTouches[0].identifier)return;active=false;vector.x=0;vector.y=0;knob.style.transform='translate(0,0)'};
 stick.addEventListener('touchend',reset,{passive:false});stick.addEventListener('touchcancel',reset,{passive:false});
}
setupStick('moveStick',touchMove);setupStick('lookStick',touchLook);

const flashLight=new THREE.SpotLight(0xeef3ff,4,18,.42,.5,1);camera.add(flashLight);flashLight.position.set(.1,-.1,.1);flashLight.target.position.set(0,0,-1);camera.add(flashLight.target);scene.add(camera);

addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyF')flash=!flash;if(e.code==='Digit1')selectedGuard=0;if(e.code==='Digit2')selectedGuard=1;if(e.code==='Digit3')selectedGuard=2;if(e.code==='Digit4')selectedGuard=3;if(e.code==='Digit5')selectedGuard=4});addEventListener('keyup',e=>keys[e.code]=false);
app.addEventListener('mousemove',e=>{if(!started||document.pointerLockElement!==renderer.domElement)return;yaw-=e.movementX*.002;pitch-=e.movementY*.002;pitch=Math.max(-1.2,Math.min(1.2,pitch))});
renderer.domElement.addEventListener('click',()=>{if(started)renderer.domElement.requestPointerLock()});
document.getElementById('start').addEventListener('click',()=>{started=true;document.getElementById('title').classList.add('hidden');renderer.domElement.requestPointerLock()});

function scare(char){if(!started)return;started=false;document.exitPointerLock?.();document.getElementById('screamer').classList.add('show');setTimeout(()=>location.reload(),2200)}

function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.05);last=now;
 camera.rotation.set(pitch,yaw,0,'YXZ');
 yaw-=touchLook.x*dt*1.5;
 pitch-=touchLook.y*dt*1.15;
 pitch=Math.max(-1.2,Math.min(1.2,pitch));
 if(started){const dir=new THREE.Vector3();const f=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));const r=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));if(keys.KeyW)dir.add(f);if(keys.KeyS)dir.sub(f);if(keys.KeyA)dir.sub(r);if(keys.KeyD)dir.add(r);dir.addScaledVector(f,-touchMove.y);dir.addScaledVector(r,touchMove.x);if(dir.length()){dir.normalize();const run=(keys.ShiftLeft||keys.ShiftRight||Math.hypot(touchMove.x,touchMove.y)>0.85)?1.9:1.1;camera.position.addScaledVector(dir,run*dt);camera.position.x=Math.max(-15.5,Math.min(15.5,camera.position.x));camera.position.z=Math.max(-15.5,Math.min(15.5,camera.position.z))}power=Math.max(0,power-dt*.085*(flash?.22:0));document.getElementById('powerFill').style.width=power+'%';document.getElementById('powerText').textContent=Math.ceil(power)+'%' }
 flashLight.intensity=flash&&power>0?4:0;document.getElementById('flash').style.opacity=flash&&power>0?.055:0;
 chars.forEach((c,i)=>{if(!started)return;const u=c.userData;if(c===chars[5]){c.visible=now%7000<1000;c.rotation.y+=dt*.8}else{const target=routes[u.route%routes.length];const delta=target.clone().sub(c.position);if(delta.length()<.7){u.route=(u.route+1)%routes.length}else{delta.normalize();c.position.addScaledVector(delta,u.speed*dt*(i===0?1.45:1));c.lookAt(target)}c.position.y=Math.sin(now*.005+u.phase)*.025;c.rotation.z=Math.sin(now*.008+u.phase)*.018;c.children.forEach((ch,j)=>{if(j>=7&&j<=9)ch.rotation.x=Math.sin(now*.009+u.phase)*.18})}if(c.position.distanceTo(camera.position)<1.05)scare(c)});
 // Guards move independently and look at the guard selected with the camera/number keys
 guards.forEach((g,i)=>{const u=g.userData;if(started){g.position.x+=Math.sin(now*.0007+u.phase)*dt*.18;g.position.z+=Math.cos(now*.0005+u.phase)*dt*.12;g.rotation.y=Math.sin(now*.001+u.phase)*.5;if(i===selectedGuard&&g.position.distanceTo(camera.position)<2.5)g.lookAt(camera.position)}});
 // Location label
 const z=camera.position.z,x=camera.position.x;let loc='MAIN DINING';if(z<-10)loc=x<-5?'KITCHEN / STAGE':'DINING / STAGE';else if(z>10)loc='BACKSTAGE';else if(x>10)loc='SERVICE';else if(x<-10)loc='KITCHEN';else if(Math.abs(x)<5&&Math.abs(z)<5)loc='MAIN AREA';document.getElementById('location').textContent=loc;
 // Map dots
 let grid=document.getElementById('mapgrid');grid.querySelectorAll('.dot').forEach(d=>d.remove());chars.forEach((c,i)=>{const d=document.createElement('div');d.className='dot';d.style.left=(50+c.position.x/34*100)+'%';d.style.top=(50+c.position.z/34*100)+'%';d.style.background=['#bd6044','#8a6e42','#686ba4','#d2b54c','#d8cf87','#74749a'][i];grid.appendChild(d)});
 renderer.render(scene,camera);
}
requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
