import * as T from './vendor/three.module.min.js';
import {OrbitControls} from './vendor/OrbitControls.js';
import {makeHouse,rooms,floorHeight,roomAt} from './model.js?v=2';
import {SoftwareRenderer} from './software-renderer.js?v=2';
import {EYE_HEIGHT, WALK_LENSES, WalkCameraLens} from './walk-camera.js?v=3';

const $=id=>document.getElementById(id),canvas=$('scene');
const coarse=matchMedia('(any-pointer:coarse)').matches||navigator.maxTouchPoints>0||innerWidth<=900;
document.body.classList.toggle('touch-ui',coarse);
let controllerOverride=null;
function syncControllerUI(){const on=controllerOverride??(matchMedia('(any-pointer:coarse)').matches||navigator.maxTouchPoints>0||innerWidth<=900);document.body.classList.toggle('touch-ui',on);$('controlsBtn').classList.toggle('on',on);$('controlsBtn').setAttribute('aria-pressed',String(on));$('joystick').querySelector('span').textContent=mode==='walk'?'ИДТИ':'НАЧАТЬ ПРОГУЛКУ';}

let renderer,software=false;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});}catch(e){try{renderer=new SoftwareRenderer({canvas});software=true;}catch(e){$('loading').innerHTML='<div class="loader-mark">J•</div><p>Браузер не смог открыть 3D.</p><p style="max-width:300px;text-align:center">Попробуй открыть ссылку в Chrome или включить аппаратное ускорение браузера.</p><button class="primary-btn" onclick="location.reload()">Попробовать ещё раз</button>';throw e;}}
renderer.setPixelRatio(Math.min(devicePixelRatio,coarse?1.6:2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
const scene=new T.Scene();scene.background=new T.Color('#cbd9d1');scene.fog=new T.Fog('#cbd9d1',45,105);
// Sheet coordinates run left-to-right and front-to-back. Reflect the render
// world so the main facade matches its drawing rather than appearing mirrored.
scene.scale.x=-1;
const camera=new T.PerspectiveCamera(45,innerWidth/innerHeight,.04,180);
let cameraStorage;try{cameraStorage=window.localStorage;}catch{}
const walkLens=new WalkCameraLens(camera,cameraStorage,matchMedia('(prefers-reduced-motion:reduce)').matches?0:.32);
function syncCameraButtons(){document.querySelectorAll('[data-lens]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lens===walkLens.preset)));$('cameraReadout').textContent=WALK_LENSES[walkLens.preset].fov+'°';}
document.querySelectorAll('[data-lens]').forEach(b=>b.onclick=()=>{walkLens.select(b.dataset.lens);syncCameraButtons();});
syncCameraButtons();
const hemi=new T.HemisphereLight(0xe8f1e7,0xb6b8a2,2.4);scene.add(hemi);
const sun=new T.DirectionalLight(0xfff1d8,3.2);sun.position.set(-12,24,-15);sun.castShadow=true;sun.shadow.mapSize.set(coarse?1024:2048,coarse?1024:2048);sun.shadow.camera.left=-22;sun.shadow.camera.right=22;sun.shadow.camera.top=22;sun.shadow.camera.bottom=-22;sun.shadow.camera.near=1;sun.shadow.camera.far=70;sun.shadow.normalBias=.035;sun.shadow.bias=-.00015;sun.target.position.set(6,0,6);scene.add(sun,sun.target);
const ambient=new T.AmbientLight(0xffffff,.3);scene.add(ambient);
const house=makeHouse(scene);
house.mats.floor.userData.softwareColor='#b9a17a';house.mats.tile.userData.softwareColor='#cbd0c5';
function mesh(geo,mat,x,y,z){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=true;scene.add(m);return m;}
const grassCanvas=document.createElement('canvas');grassCanvas.width=grassCanvas.height=256;const gg=grassCanvas.getContext('2d');gg.fillStyle='#92a180';gg.fillRect(0,0,256,256);for(let i=0;i<6000;i++){const x=(i*83)%256,y=(i*137+i%13*3)%256;gg.fillStyle=i%3?'#798e6c36':'#c6cda838';gg.fillRect(x,y,1,3);}const grTex=new T.CanvasTexture(grassCanvas);grTex.wrapS=grTex.wrapT=T.RepeatWrapping;grTex.repeat.set(28,28);grTex.colorSpace=T.SRGBColorSpace;
const grassMat=new T.MeshStandardMaterial({map:grTex,color:0xd9e1d0,roughness:1});const lawn=mesh(new T.PlaneGeometry(180,180),grassMat,6.8,-.611,6.8);lawn.rotation.x=-Math.PI/2;lawn.castShadow=false;
grassMat.userData.softwareColor='#a0af8c';
const pathMat=new T.MeshStandardMaterial({color:0xbfc4b7,roughness:.95});mesh(new T.BoxGeometry(15.7,.06,15.7),pathMat,6.8,-.615,6.8);
for(let i=0;i<12;i++){mesh(new T.BoxGeometry(1.7,.035,.65),pathMat,9.28,-.575,-2.0-i*.81);mesh(new T.BoxGeometry(3,.03,.8),pathMat,3,-.578,-2.2-i*.83);}
const shrubsMat=new T.MeshStandardMaterial({color:0x70835b,roughness:1});const trunkMat=new T.MeshStandardMaterial({color:0x7d7155,roughness:1});
for(const[x,z,s]of[[-8,10,1.3],[-11,21,1.8],[24,18,1.2],[24,8,1.2],[2,28,1.5],[18,29,1.6]]){mesh(new T.CylinderGeometry(.13,.21,2.5*s,8),trunkMat,x,.4*s,z);for(let j=0;j<3;j++){const f=mesh(new T.IcosahedronGeometry(1.7*s,1),shrubsMat,x+Math.sin(j*3)*.65*s,2.2*s+j*.55*s,z+Math.cos(j*2)*.5*s);f.scale.set(1,1.1,1);}}
for(let i=0;i<8;i++){const sh=mesh(new T.IcosahedronGeometry(.35,1),shrubsMat,15.5,.1,1+i*1.6);sh.scale.set(1.3,1,1.5);}

const orbit=new OrbitControls(camera,canvas);orbit.enableDamping=true;orbit.dampingFactor=.075;orbit.maxPolarAngle=Math.PI/2-.06;orbit.minDistance=10;orbit.maxDistance=65;orbit.enablePan=true;orbit.target.set(6.8,1.6,6.8);
let mode='orbit',roofHidden=false,showDims=false,introVisible=true,currentRoom=null,renderCount=0;
const player=new T.Vector3(9.28,floorHeight(9.28,-2.6)+EYE_HEIGHT,-2.6);let yaw=Math.PI,pitch=0;const keys=new Set();let dragging=null,joy={x:0,y:0,pointer:null};let toastTimer;const clock=new T.Clock();
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3100);}
function offsets(){camera.clearViewOffset();if(mode==='orbit'&&introVisible){if(innerWidth>700)camera.setViewOffset(innerWidth,innerHeight,-innerWidth*.12,0,innerWidth,innerHeight);else camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*.11,innerWidth,innerHeight);}}
function orbitHome(){const dist=innerWidth<600?Math.max(33,25/(innerWidth/innerHeight)):33;const v=new T.Vector3(.58,.42,-.7).normalize().multiplyScalar(dist);orbit.target.set(-6.8,1.7,6.8);camera.position.copy(orbit.target).add(v);camera.lookAt(orbit.target);orbit.update();}
function updateVisibility(){house.roof.visible=mode!=='plan'&&!roofHidden;house.ceilings.visible=mode!=='plan'&&!roofHidden;house.labels.visible=mode==='plan'||(mode==='orbit'&&roofHidden);house.dimensions.visible=showDims&&mode!=='walk';$('roofBtn').classList.toggle('on',roofHidden||mode==='plan');$('roofBtn').setAttribute('aria-pressed',String(roofHidden||mode==='plan'));$('roofBtn').querySelector('span').textContent=roofHidden?'С крышей':'Без крыши';$('dimsBtn').classList.toggle('on',showDims);$('dimsBtn').setAttribute('aria-pressed',String(showDims));}
function hideIntro(){introVisible=false;$('intro').classList.add('out');offsets();}
function setMode(m,{keep=false}={}){
 if(!['walk','orbit','plan'].includes(m))return;
 if(document.pointerLockElement)document.exitPointerLock();keys.clear();joy.x=joy.y=0;$('stick').style.transform='';
 mode=m;if(m==='walk')walkLens.enter();else walkLens.exit();syncControllerUI();document.body.classList.toggle('walking',m==='walk');document.body.classList.toggle('plan-mode',m==='plan');document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===m));
 orbit.enabled=m!=='walk';orbit.enableRotate=m==='orbit';orbit.enablePan=m!=='walk';orbit.maxPolarAngle=m==='plan'?Math.PI:Math.PI/2-.06;
 $('crosshair').hidden=m!=='walk';$('roomStatus').hidden=m==='orbit';$('minimap').hidden=m!=='walk';
 if(m==='walk'){hideIntro();if(!keep){player.set(9.28,floorHeight(9.28,-2.5)+EYE_HEIGHT,-2.5);yaw=Math.PI;pitch=0;}camera.position.set(-player.x,player.y,player.z);setLook();$('viewHint').textContent=coarse?'Левый джойстик — идти · справа — осмотреться':'WASD / стрелки — идти · зажми мышь — осмотреться';$('modeCaption').textContent='ПРОГУЛКА';updateRoom(true);}
 if(m==='plan'){hideIntro();camera.position.set(-6.8,30,6.799);orbit.target.set(-6.8,0,6.8);camera.lookAt(orbit.target);orbit.minDistance=17;orbit.maxDistance=50;orbit.update();$('viewHint').textContent=coarse?'Разведи пальцы для масштаба · «Комнаты» — перейти внутрь':'Колёсико — масштаб · «Комнаты» — перейти внутрь';$('modeCaption').textContent='ВИД СВЕРХУ';$('roomName').textContent='Весь дом';$('roomHint').textContent='Перегородки и мебель в объёме';}
 if(m==='orbit'){orbit.minDistance=10;orbit.maxDistance=65;orbitHome();$('viewHint').textContent=coarse?'Потяни, чтобы повернуть · щипок — масштаб':'Потяни, чтобы повернуть · колёсико — масштаб';}
 offsets();updateVisibility();history.replaceState(null,'',`#view=${m}`);
}
function setLook(){camera.rotation.order='YXZ';camera.rotation.y=-yaw;camera.rotation.x=pitch;camera.rotation.z=0;}
function teleport(id){const r=rooms.find(r=>r.id===id);if(!r)return;player.set(r.point[0],floorHeight(...r.point)+EYE_HEIGHT,r.point[1]);yaw=r.yaw;pitch=0;setMode('walk',{keep:true});$('roomDrawer').hidden=true;document.body.classList.remove('rooms-open');history.replaceState(null,'',`#room=${encodeURIComponent(id)}`);updateRoom(true);toast(r.name);}
function updateRoom(force=false){const r=roomAt(player.x,player.z);const id=r?.id||'outside';if(id===currentRoom&&!force)return;currentRoom=id;$('roomName').textContent=r?.name||'Вокруг дома';$('roomHint').textContent=r?.sub||'Главный вход — со стороны ступеней';document.querySelectorAll('.room-item').forEach(b=>b.classList.toggle('current',b.dataset.room===id));}
function canStand(x,z){const r=.18;if(x< -22||x>36||z< -22||z>36)return false;for(const b of house.obstacles){if(x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r)return false;}return true;}
function step(dx,dz){const parts=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08));for(let i=0;i<parts;i++){if(canStand(player.x+dx/parts,player.z))player.x+=dx/parts;if(canStand(player.x,player.z+dz/parts))player.z+=dz/parts;}}
function movePlayer(dt){let forward=0,side=0;if(keys.has('KeyW')||keys.has('ArrowUp'))forward+=1;if(keys.has('KeyS')||keys.has('ArrowDown'))forward-=1;if(keys.has('KeyD')||keys.has('ArrowRight'))side+=1;if(keys.has('KeyA')||keys.has('ArrowLeft'))side-=1;forward-=joy.y;side+=joy.x;const len=Math.hypot(forward,side);if(len>1){forward/=len;side/=len;}const speed=(keys.has('ShiftLeft')?3.6:2.2)*dt;step((-Math.sin(yaw)*forward-Math.cos(yaw)*side)*speed,(-Math.cos(yaw)*forward+Math.sin(yaw)*side)*speed);player.y=floorHeight(player.x,player.z)+EYE_HEIGHT;camera.position.set(-player.x,player.y,player.z);setLook();updateRoom();}

// Minimap shares exactly the same geometry and openings as the 3D walls.
const map=$('mapCanvas'),mc=map.getContext('2d'),pad=27,extent=14.7,k=(420-2*pad)/extent;
const mp=(x,z)=>[pad+(x+.55)*k,420-pad-(z+.55)*k];
function drawMap(){mc.clearRect(0,0,420,420);mc.fillStyle='#f8fbf2';mc.fillRect(0,0,420,420);for(const r of rooms){const[a,b,c,d]=r.bounds;const[x,y]=mp(a,d);mc.fillStyle=r.id===currentRoom?'#d8e6c6':(['garage','utility'].includes(r.id)?'#e0e5da':'#edf0e3');mc.fillRect(x,y,(c-a)*k,(d-b)*k);}
 mc.lineCap='square';for(const w of house.wallLines){mc.strokeStyle=w.outer?'#485e4a':'#87957f';mc.lineWidth=w.outer?7:3;const coords=q=>w.axis==='x'?mp(q,w.f):mp(w.f,q);let cur=w.s;for(const h of w.holes){const a=coords(cur),b=coords(h.c-h.w/2);mc.beginPath();mc.moveTo(...a);mc.lineTo(...b);mc.stroke();if(['window','patio'].includes(h.type)){const p=coords(h.c-h.w/2),q=coords(h.c+h.w/2);mc.save();mc.lineWidth=2;mc.strokeStyle='#8baaa0';mc.beginPath();mc.moveTo(...p);mc.lineTo(...q);mc.stroke();mc.restore();}cur=h.c+h.w/2;}const a=coords(cur),b=coords(w.e);mc.beginPath();mc.moveTo(...a);mc.lineTo(...b);mc.stroke();}
 if(mode==='walk'){const[x,y]=mp(player.x,player.z);const angle=yaw+Math.PI/2;mc.save();mc.translate(x,y);mc.rotate(angle);mc.fillStyle='#65905425';mc.beginPath();mc.moveTo(0,0);mc.arc(0,0,44,-.45,.45);mc.closePath();mc.fill();mc.restore();mc.fillStyle='#315d37';mc.strokeStyle='#f5fbef';mc.lineWidth=4;mc.beginPath();mc.arc(x,y,9,0,Math.PI*2);mc.fill();mc.stroke();}
}
map.addEventListener('click',e=>{const b=map.getBoundingClientRect();const x=(e.clientX-b.left)/b.width*420,y=(e.clientY-b.top)/b.height*420;const wx=(x-pad)/k-.55,wz=(420-pad-y)/k-.55;const r=roomAt(wx,wz);if(r)teleport(r.id);});

// Desktop look, orbit controls and touch look each own their active mode.
canvas.addEventListener('pointerdown',e=>{if(mode!=='walk'||e.button>0)return;if(e.pointerType==='touch'&&e.clientX<innerWidth*.25)return;dragging={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(mode!=='walk')return;let dx=0,dy=0;if(document.pointerLockElement===canvas){dx=e.movementX;dy=e.movementY;}else if(dragging&&dragging.id===e.pointerId){dx=e.clientX-dragging.x;dy=e.clientY-dragging.y;dragging.x=e.clientX;dragging.y=e.clientY;}else return;yaw+=dx*(coarse?.004:.003);pitch=Math.max(-1.3,Math.min(1.25,pitch-dy*(coarse?.004:.003)));setLook();});
for(const evt of['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evt,()=>{dragging=null;});
canvas.addEventListener('dblclick',async()=>{if(mode==='walk'&&!coarse&&canvas.requestPointerLock){try{await canvas.requestPointerLock();}catch{toast('Для обзора зажми левую кнопку мыши');}}});
document.addEventListener('keydown',e=>{if(mode!=='walk'||document.querySelector('dialog[open]'))return;if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft'].includes(e.code)){keys.add(e.code);e.preventDefault();}});
document.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{keys.clear();joy.x=joy.y=0;});document.addEventListener('visibilitychange',()=>{keys.clear();joy.x=joy.y=0;});
const js=$('joystick');function updateJoy(e){const b=js.getBoundingClientRect();let dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2;const max=b.width*.3,L=Math.hypot(dx,dy);if(L>max){dx*=max/L;dy*=max/L;}joy.x=dx/max;joy.y=dy/max;$('stick').style.transform=`translate(${dx}px,${dy}px)`;}
js.addEventListener('pointerdown',e=>{if(mode!=='walk')teleport('entry');joy.pointer=e.pointerId;js.setPointerCapture(e.pointerId);updateJoy(e);e.preventDefault();});js.addEventListener('pointermove',e=>{if(e.pointerId===joy.pointer){updateJoy(e);e.preventDefault();}});for(const ev of['pointerup','pointercancel','lostpointercapture'])js.addEventListener(ev,()=>{joy={x:0,y:0,pointer:null};$('stick').style.transform='';});

// Navigation, sharing, and room deep links.
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
$('enterBtn').onclick=()=>{teleport('entry');try{if(!localStorage.getItem('jokster-house-help')){$('helpDialog').showModal();localStorage.setItem('jokster-house-help','1');}}catch{}};
$('introPlan').onclick=()=>setMode('plan');$('mapExpand').onclick=()=>setMode('plan');$('resetBtn').onclick=()=>{introVisible=true;$('intro').classList.remove('out');setMode('orbit');};document.querySelector('.brand').onclick=e=>{e.preventDefault();$('resetBtn').click();};
$('roofBtn').onclick=()=>{if(mode==='plan'){roofHidden=false;setMode('orbit');return;}roofHidden=!roofHidden;hideIntro();updateVisibility();};
$('dimsBtn').onclick=()=>{if(mode==='walk'){setMode('orbit');}showDims=!showDims;hideIntro();updateVisibility();};
$('controlsBtn').onclick=()=>{controllerOverride=!document.body.classList.contains('touch-ui');syncControllerUI();if(controllerOverride)toast('Джойстик включён: слева идти, справа осмотреться');};
$('roomsBtn').onclick=()=>{$('roomDrawer').hidden=!$('roomDrawer').hidden;document.body.classList.toggle('rooms-open',!$('roomDrawer').hidden);if(document.pointerLockElement)document.exitPointerLock();};$('closeRooms').onclick=()=>{$('roomDrawer').hidden=true;document.body.classList.remove('rooms-open');};
for(const r of rooms){const b=document.createElement('button');b.className='room-item';b.dataset.room=r.id;const icon=document.createElement('span');icon.className='room-icon';icon.textContent=r.icon;const title=document.createElement('span');const strong=document.createElement('strong');strong.textContent=r.name;const small=document.createElement('small');small.textContent=r.sub;title.append(strong,small);const go=document.createElement('span');go.className='room-go';go.textContent='Войти';b.append(icon,title,go);b.onclick=()=>teleport(r.id);$('roomList').append(b);}
function showDialog(id){if(document.pointerLockElement)document.exitPointerLock();keys.clear();joy.x=joy.y=0;$(id).showModal();}
$('infoBtn').onclick=$('noteBtn').onclick=()=>showDialog('infoDialog');$('helpBtn').onclick=()=>showDialog('helpDialog');
const aboutInHelp=document.createElement('button');aboutInHelp.className='text-btn';aboutInHelp.textContent='О модели и размерах';aboutInHelp.onclick=()=>{$('helpDialog').close();showDialog('infoDialog');};$('helpDialog').append(aboutInHelp);
document.querySelectorAll('dialog').forEach(d=>{d.querySelectorAll('.modal-close,.modal-done').forEach(b=>b.onclick=()=>d.close());d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});});
$('shareBtn').onclick=async()=>{const u=new URL(location.href);u.hash=mode==='walk'&&currentRoom&&currentRoom!=='outside'?`room=${currentRoom}`:`view=${mode}`;if(navigator.share){try{await navigator.share({title:'JOKSTER — прогулка по дому',text:'Загляни в мой дом в 3D. Здесь можно ходить по комнатам.',url:u.href});return;}catch(e){if(e.name==='AbortError')return;}}
 try{await navigator.clipboard.writeText(u.href);toast('Ссылка скопирована. Отправь её другу.');}catch{window.prompt('Скопируй ссылку и отправь другу:',u.href);}};
function openHash(){const p=new URLSearchParams(location.hash.slice(1));if(p.has('room')&&rooms.some(r=>r.id===p.get('room')))teleport(p.get('room'));else setMode(['walk','plan'].includes(p.get('view'))?p.get('view'):'orbit');}
window.addEventListener('hashchange',openHash);
function resize(){syncControllerUI();camera.aspect=innerWidth/innerHeight;walkLens.resize();renderer.setSize(innerWidth,innerHeight);offsets();if(mode==='orbit'&&introVisible)orbitHome();}window.addEventListener('resize',resize);
orbitHome();openHash();drawMap();if(software){const note=document.createElement('p');note.className='muted';note.textContent='Сейчас включён совместимый режим 3D без WebGL: без текстур и теней. Прогулка и планировка доступны.';$('infoDialog').insertBefore(note,$('infoDialog').querySelector('.modal-done'));}
let ready=false;function loop(){requestAnimationFrame(loop);const dt=Math.min(software?.15:.04,clock.getDelta());if(mode==='walk'&&!document.querySelector('dialog[open]'))movePlayer(dt);else if(mode!=='walk')orbit.update();house.updateDoors(player,dt,mode==='walk');walkLens.tick(dt);renderer.render(scene,camera);renderCount++;if(renderCount%5===0&&mode==='walk')drawMap();if(!ready){ready=true;$('loading').classList.add('gone');setTimeout(()=>$('loading').remove(),600);}}
loop();
