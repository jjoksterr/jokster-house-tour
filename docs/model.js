import * as T from './vendor/three.module.min.js';

export const rooms=[
 {id:'living',name:'Кухня-гостиная',sub:'Общее пространство',icon:'◷',bounds:[11.12,0,13.6,11.2],point:[12.3,5.0],yaw:0},
 {id:'hall',name:'Холл',sub:'В центре дома',icon:'⌘',bounds:[7.8,3.8,11.12,6.2],point:[9.3,5.3],yaw:Math.PI/2},
 {id:'bed1',name:'Спальня у входа',sub:'Комната 4 на плане',icon:'▱',bounds:[6,0,8.5,3.8],point:[7.8,2.9],yaw:0},
 {id:'bed2',name:'Спальня в сад',sub:'Комната 10 на плане',icon:'▱',bounds:[6,10.4,8.7,13.6],point:[8.05,11.05],yaw:Math.PI},
 {id:'bed3',name:'Большая спальня',sub:'Комната 11 на плане',icon:'▱',bounds:[8.7,9,11.12,13.6],point:[9.3,10.3],yaw:Math.PI},
 {id:'bath',name:'Ванная',sub:'Комната 9 на плане',icon:'∪',bounds:[6,6.5,7.8,10.4],point:[7.1,7.75],yaw:0},
 {id:'wc',name:'Санузел',sub:'Комната 8 на плане',icon:'◉',bounds:[8.7,6.2,10,9],point:[9.35,6.85],yaw:Math.PI},
 {id:'closet1',name:'Гардеробная',sub:'У гаража · комната 5',icon:'▥',bounds:[6,4.5,7.8,6.5],point:[7.15,5.15],yaw:Math.PI/2},
 {id:'closet2',name:'Гардеробная спальни',sub:'Комната 7 на плане',icon:'▥',bounds:[10,6.2,11.12,9],point:[10.55,7.1],yaw:Math.PI},
 {id:'boiler',name:'Техническая комната',sub:'Теплогенераторная',icon:'⚙',bounds:[10.05,1.6,11.12,4.5],point:[10.58,2.8],yaw:Math.PI},
 {id:'entry',name:'Тамбур',sub:'Главный вход',icon:'⊞',bounds:[8.5,1.6,10.05,4.5],point:[9.28,3.8],yaw:Math.PI},
 {id:'garage',name:'Гараж',sub:'Отметка пола −0,400 м',icon:'▰',bounds:[0,0,6,8.7],point:[4.9,4.1],yaw:Math.PI/2},
 {id:'utility',name:'Мастерская',sub:'Вспомогательное помещение',icon:'⌑',bounds:[0,8.7,6,13.6],point:[1.1,9.5],yaw:Math.PI},
 {id:'veranda',name:'Веранда',sub:'Со стороны сада',icon:'☷',bounds:[11.12,11.2,13.6,13.6],point:[12.35,12.0],yaw:Math.PI},
];

function tex(draw,s=512){const c=document.createElement('canvas');c.width=c.height=s;draw(c.getContext('2d'),s);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;}
const brick=tex((g,s)=>{g.fillStyle='#ded9c8';g.fillRect(0,0,s,s);for(let y=0;y<16;y++){for(let x=-1;x<9;x++){const q=((x*43+y*29+257)%19);g.fillStyle=`rgb(${224+q/2},${219+q/2},${200+q/2})`;g.fillRect(x*64+(y%2)*32+1,y*32+1,61,29);g.fillStyle='#fff4';g.fillRect(x*64+(y%2)*32+2,y*32+2,59,1);}}});brick.repeat.set(.5,.8);
const oak=tex((g,s)=>{g.fillStyle='#ba9f79';g.fillRect(0,0,s,s);for(let i=0;i<8;i++){const shade=(i*17%20);g.fillStyle=`rgb(${176+shade},${146+shade},${109+shade})`;g.fillRect(i*64,0,63,s);for(let j=0;j<20;j++){g.strokeStyle=j%3?'#7b542c15':'#f0d7b134';g.lineWidth=.5;g.beginPath();g.moveTo(i*64+3+j*3,0);g.bezierCurveTo(i*64+7+j*3,s*.3,i*64+j*3,s*.7,i*64+2+j*3,s);g.stroke();}g.fillStyle='#6f543447';g.fillRect(i*64,(i%3)*160,64,1);}});oak.repeat.set(3,3);
const tiles=tex((g,s)=>{g.fillStyle='#d3d5cf';g.fillRect(0,0,s,s);g.strokeStyle='#b9bfb7';g.lineWidth=2;g.strokeRect(0,0,s,s);});tiles.repeat.set(7,7);
const roofTex=tex((g,s)=>{g.fillStyle='#3c4848';g.fillRect(0,0,s,s);for(let j=0;j<16;j++){g.fillStyle=j%2?'#475451':'#414d4b';g.fillRect(0,j*32,s,30);g.fillStyle='#263432';g.fillRect(0,j*32+28,s,3);for(let i=0;i<10;i++){g.fillStyle='#6d7b6d22';g.fillRect(i*64+(j%2)*32,j*32+1,1,29);}}});roofTex.repeat.set(.7,.7);

export function makeHouse(scene){
 const group=new T.Group();scene.add(group);const roof=new T.Group(),ceilings=new T.Group(),labels=new T.Group(),dimensions=new T.Group();group.add(roof,ceilings,labels,dimensions);
 const obstacles=[],wallLines=[],doors=[];
 const mats={outer:new T.MeshStandardMaterial({color:0xf5eddb,map:brick,roughness:.9}),inner:new T.MeshStandardMaterial({color:0xc5b6a1,roughness:.95}),dark:new T.MeshStandardMaterial({color:0x313d39,roughness:.85}),plinth:new T.MeshStandardMaterial({color:0x60645b,roughness:.95}),floor:new T.MeshStandardMaterial({map:oak,roughness:.76}),tile:new T.MeshStandardMaterial({map:tiles,roughness:.7}),ceiling:new T.MeshStandardMaterial({color:0xfafbf8,side:T.DoubleSide,roughness:1}),frame:new T.MeshStandardMaterial({color:0x2d3d36,roughness:.5}),glass:new T.MeshStandardMaterial({color:0xb6d5d0,transparent:true,opacity:.19,roughness:.18,metalness:.1,depthWrite:false,side:T.DoubleSide}),roof:new T.MeshStandardMaterial({color:0x64726c,map:roofTex,roughness:.86,side:T.DoubleSide}),wood:new T.MeshStandardMaterial({color:0xb39975,roughness:.75}),white:new T.MeshStandardMaterial({color:0xefeee6,roughness:.68}),green:new T.MeshStandardMaterial({color:0x727d61,roughness:1}),fabric:new T.MeshStandardMaterial({color:0xb8bca7,roughness:1}),linen:new T.MeshStandardMaterial({color:0xe1dfd1,roughness:1}),black:new T.MeshStandardMaterial({color:0x202c27,roughness:.5}),metal:new T.MeshStandardMaterial({color:0x7d8981,metalness:.5,roughness:.4})};
 const roomColors={living:0xc7b49b,hall:0xa9b8a5,bed1:0xcbb2a0,bed2:0xb9b7a3,bed3:0xa9b5b7,bath:0x91a7a4,wc:0x9cabb4,closet1:0xc0b9ab,closet2:0xc0b9ab,boiler:0xb6b9b3,entry:0xa9b8a5,garage:0xb4b8af,utility:0xb4b8af,veranda:0xc9b99d};
 const bathTile=tex((g,s)=>{g.fillStyle='#f8fbf8';g.fillRect(0,0,s,s);g.strokeStyle='#c2cec9';g.lineWidth=3;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*s/4,0);g.lineTo(i*s/4,s);g.stroke();g.beginPath();g.moveTo(0,i*s/4);g.lineTo(s,i*s/4);g.stroke();}});bathTile.repeat.set(2,2);
 const roomMats=Object.fromEntries(Object.entries(roomColors).map(([id,color])=>[id,new T.MeshStandardMaterial({color,roughness:['bath','wc'].includes(id)?.6:.97,map:['bath','wc'].includes(id)?bathTile:null})]));
 mats.trim=new T.MeshStandardMaterial({color:0xf4f4eb,roughness:.8});
 const cube=(x,y,z,w,h,d,mat,parent=group)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),typeof mat==='string'?mats[mat]:mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
 const cyl=(x,y,z,r,h,mat,parent=group)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,h,16),typeof mat==='string'?mats[mat]:mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
 function rectFloor(x0,z0,x1,z1,y=0,mat='floor'){cube((x0+x1)/2,y-.09,(z0+z1)/2,x1-x0,.18,z1-z0,mat);}
 rectFloor(0,0,6,13.6,-.4,'tile');rectFloor(6,0,13.6,13.6,0,'floor');
 for(const r of rooms){if(['wc','bath','boiler','entry','hall','closet1','closet2','veranda'].includes(r.id)){const [a,b,d,e]=r.bounds;rectFloor(a+.06,b+.06,d-.06,e-.06,.007,'tile');}const[a,b,d,e]=r.bounds;cube((a+d)/2,3.07,(b+e)/2,d-a,.08,e-b,'ceiling',ceilings);if(!['garage','utility','veranda'].includes(r.id)){cube((a+d)/2,2.999,(b+e)/2,.4,.018,.4,new T.MeshStandardMaterial({color:0xf9f4dc,emissive:0xffebc3,emissiveIntensity:.3}),ceilings);}}
 // The L-shaped hall has its own continuation toward the bedrooms.
 cube(8.25,3.07,8.3,.9,.08,4.2,'ceiling',ceilings);
 function block(axis,fixed,s,e,b,t,mat,thick,parent=group){
  if(e-s<.002||t-b<.002)return;
  const basic=(a,z,material)=>axis==='x'?cube((a+z)/2,(b+t)/2,fixed,z-a,t-b,thick,material,parent):cube(fixed,(b+t)/2,(a+z)/2,thick,t-b,z-a,material,parent);
  if(!['inner','outer'].includes(mat))return basic(s,e,mat);
  const bounds=[s,...new Set(rooms.flatMap(r=>axis==='x'?[r.bounds[0],r.bounds[2]]:[r.bounds[1],r.bounds[3]]).filter(q=>q>s+.001&&q<e-.001)),e].sort((a,b)=>a-b);
  let result;
  for(let i=0;i<bounds.length-1;i++){
   const a=bounds[i],z=bounds[i+1],q=(a+z)/2,off=thick/2+.03;
   const side=sign=>{const r=axis==='x'?roomAt(q,fixed+sign*off):roomAt(fixed+sign*off,q);return r?roomMats[r.id]:mats[mat];};
   const faces=Array(6).fill(mats[mat]);faces[2]=mats.trim;
   if(axis==='x'){faces[4]=side(1);faces[5]=side(-1);}else{faces[0]=side(1);faces[1]=side(-1);}
   result=basic(a,z,faces);
  }
  return result;
 }
 function collider(axis,f,s,e,t){if(e-s<.002)return;obstacles.push(axis==='x'?{x0:s,x1:e,z0:f-t/2,z1:f+t/2}:{x0:f-t/2,x1:f+t/2,z0:s,z1:e});}
 function windowAt(axis,f,h,thick){
  const y=h.s+h.h/2,w=h.w;const point=(q,z)=>axis==='x'?[q,y+z,f]:[f,y+z,q];
  const rect=(q,dy,W,H,D,mat)=>{const p=point(q,dy);return cube(p[0],p[1],p[2],axis==='x'?W:D,H,axis==='x'?D:W,mat);};
  rect(h.c,0,w,h.h,.035,'glass');rect(h.c,-h.h/2,w+.1,.055,thick+.035,'white');rect(h.c,h.h/2,w,.065,.09,'frame');rect(h.c,-h.h/2,w,.065,.09,'frame');rect(h.c-w/2,0,.065,h.h,.09,'frame');rect(h.c+w/2,0,.065,h.h,.09,'frame');
  const n=w>1.8?3:w>1.1?2:1;for(let i=1;i<n;i++)rect(h.c-w/2+w*i/n,0,.045,h.h,.09,'frame');
  if(h.type==='patio'){rect(h.c, -h.h*.2,w,.04,.09,'frame');}
 }
 function doorAt(axis,f,h,thick){
  const isGarage=h.type==='garage';let pivot=new T.Group();pivot.position.set(axis==='x'?h.c-h.w/2:f,h.s,axis==='x'?f:h.c-h.w/2);pivot.rotation.y=axis==='x'?0:-Math.PI/2;group.add(pivot);
  const baseYaw=pivot.rotation.y;
  const dm=isGarage?new T.MeshStandardMaterial({color:0x6a726a,metalness:.2,roughness:.8}):h.external?mats.dark:mats.white;
  cube(h.w/2,h.h/2,0,h.w-.04,h.h-.035,.045,dm,pivot);
  if(isGarage){for(let j=.1;j<h.h;j+=.15)cube(h.w/2,j,-.03,h.w-.05,.01,.015,'metal',pivot);}else{
   cube(h.w-.13,h.h*.48,-.045,.1,.025,.045,'metal',pivot);
   if(h.external)cube(h.w/2,h.h*.78,-.03,h.w-.18,.35,.025,'glass',pivot);
   else for(const z of [.32,.66])cube(h.w/2,h.h*z,-.026,h.w-.18,h.h*.23,.01,'linen',pivot);
  }
  block(axis,f,h.c-h.w/2-.04,h.c-h.w/2+.015,h.s,h.s+h.h+.04,'frame',thick+.03);
  block(axis,f,h.c+h.w/2-.015,h.c+h.w/2+.04,h.s,h.s+h.h+.04,'frame',thick+.03);
  block(axis,f,h.c-h.w/2-.04,h.c+h.w/2+.04,h.s+h.h-.02,h.s+h.h+.04,'frame',thick+.03);
  doors.push({pivot,baseYaw,axis,f,c:h.c,w:h.w,type:h.type,angle:0,baseY:h.s});
 }
 function wall(axis,f,s,e,holes=[],outer=false,thick=outer?.51:.12){
  const mat=outer?'outer':'inner',b=outer?-.6:0,t=3.3;const hs=holes.map(h=>({...h,c:Math.max(s+h.w/2,Math.min(e-h.w/2,h.c))})).sort((a,b)=>a.c-b.c);let cur=s;
  for(const h of hs){const l=Math.max(s,h.c-h.w/2),r=Math.min(e,h.c+h.w/2);block(axis,f,cur,l,b,t,mat,thick);collider(axis,f,cur,l,thick);block(axis,f,l,r,b,h.s,mat,thick);block(axis,f,l,r,h.s+h.h,t,mat,thick);if(h.type==='window'||h.type==='patio'){windowAt(axis,f,h,thick);collider(axis,f,l,r,thick);}else doorAt(axis,f,h,thick);cur=Math.max(cur,r);}
  block(axis,f,cur,e,b,t,mat,thick);collider(axis,f,cur,e,thick);
  wallLines.push({axis,f,s,e,holes:hs.map(h=>({c:h.c,w:h.w,type:h.type})),outer});
  const highCuts=[s,...hs.filter(h=>h.s+h.h>2.96).flatMap(h=>[h.c-h.w/2,h.c+h.w/2]),e];
  for(let i=0;i<highCuts.length-1;i+=2)block(axis,f,highCuts[i],highCuts[i+1],2.96,3.015,'trim',thick+.025);
  // Skirting on interior walls stops at doors, leaving passages clear.
  const bounds=[s,...hs.filter(h=>h.s<=.05&&!['window','patio'].includes(h.type)).flatMap(h=>[h.c-h.w/2,h.c+h.w/2]),e];
  for(let i=0;i<bounds.length-1;i+=2)block(axis,f,bounds[i],bounds[i+1],.01,.11,'trim',thick+.035);
 }
 const W=(c,w,h,s=.9)=>({c,w,h,s,type:'window'}),D=(c,w=.9,h=2.1,s=0,external=false)=>({c,w,h,s,type:'door',external});
 wall('x',0,0,8.5,[{c:3,w:2.7,h:2.4,s:-.4,type:'garage',external:true},W(7.25,2,1.7)],true);
 wall('x',0,11.12,13.6,[W(12.36,2.2,1.7)],true);
 wall('z',0,0,13.6,[W(1.35,1.3,1.1,1.2),W(3.9,1.3,1.1,1.2),W(6.6,1.3,1.1,1.2),W(10.2,1.3,1.1,1.2),W(12.25,1.3,1.1,1.2)],true);
 wall('z',13.6,0,13.6,[W(3.3,2.5,2.6,0),W(8,2.5,2.6,0),W(12.35,2.09,3,0)],true);
 wall('x',13.6,0,11.12,[D(1.2,1,2.1,-.4,true),W(3.45,2,1.7),W(7.35,2.0,1.7),W(9.85,2.0,1.7)],true);
 wall('x',13.6,11.12,13.6,[{c:12.36,w:2.1,h:3,s:0,type:'patio'}],true);
 // Recessed front entrance and veranda partition.
 wall('x',1.6,8.5,10.05,[D(9.28,1,2.5,0,true)],true);
 wall('x',1.6,10.05,11.12,[W(10.58,1,1.7)],true);
 wall('z',8.5,0,1.6,[],true);
 wall('z',11.12,0,1.6,[],true);
 wall('x',11.2,11.12,13.6,[D(12.35,2.2,2.6)],false,.18);
 // Main spine and partitions traced from sheet 3, then adapted to revised axes.
 wall('z',6,0,13.6,[D(4.1,.8,2.1,-.4)],false,.38);
 wall('x',8.7,0,6,[D(1.1,.9,2.1,-.4)],false,.18);
 wall('x',3.8,6,8.5,[D(7.75,.9)]);
 wall('z',8.5,1.6,4.5);
 wall('x',4.5,8.5,11.12,[D(9.28,1)]);
 wall('z',10.05,1.6,4.5,[D(2.8,.9)]);
 wall('z',11.12,1.6,11.2,[D(5.25,1.4,2.4)]);
 wall('x',4.5,6,7.8);
 wall('x',6.5,6,7.8);
 wall('z',7.8,4.5,10.4,[D(5.15,.7),D(7.8,.7)]);
 wall('x',10.4,6,8.7,[D(8.05,.9)]);
 wall('z',8.7,6.2,13.6,[D(9.65,.9)]);
 wall('x',6.2,8.7,11.12,[D(9.35,.7),D(10.55,.7)]);
 wall('x',9,8.7,11.12);
 wall('z',10,6.2,9);

 // Dark plinth, gutter and facade quoins keep the reference character.
 const baseRanges=[['x',0,0,1.65],['x',0,4.35,8.5],['x',0,11.12,13.6],['z',0,0,13.6],['z',13.6,0,13.6],['x',13.6,0,.7],['x',13.6,1.7,13.6]];
 for(const [a,f,s,e]of baseRanges)block(a,f,s,e,-.6,0,'plinth',.54);
 for(const x of[0,6,8.5,11.12,13.6])for(let y=.2;y<3.25;y+=.4)cube(x,y,-.273,.24,.19,.025,'plinth');
 for(const x of[0,13.6])for(const z of[0,13.6])for(let y=.2;y<3.25;y+=.4){cube(x===0?-.273:13.873,y,z,.025,.19,.28,'plinth');cube(x,y,z===0?-.273:13.873,.24,.19,.025,'plinth');}
 for(const[axis,f]of[['x',-.29],['x',13.89],['z',-.29],['z',13.89]]){block(axis,f,-.36,13.96,3.26,3.38,'white',.24,roof);block(axis,f,-.5,14.1,3.37,3.46,'frame',.13,roof);}
 const A=[-.5,3.43,-.5],B=[14.1,3.43,-.5],C=[14.1,3.43,14.1],E=[-.5,3.43,14.1],R1=[4.95,7.16,6.8],R2=[8.65,7.16,6.8];
 const positions=[],uvs=[];for(const tri of [[A,B,R2],[A,R2,R1],[B,C,R2],[C,E,R1],[C,R1,R2],[E,A,R1]])for(const v of tri){positions.push(...v);uvs.push(v[0],v[2]);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.computeVertexNormals();const rm=new T.Mesh(g,mats.roof);rm.castShadow=true;rm.receiveShadow=true;roof.add(rm);
 cube(6.8,7.18,6.8,3.8,.08,.13,'dark',roof);
 function chimney(x,z,w,d,top){cube(x,(top+4.8)/2,z,w,top-4.8,d,'outer',roof);cube(x,top-.12,z,w+.14,.12,d+.14,'dark',roof);cube(x,top-.3,z,w+.03,.17,d+.03,'black',roof);cube(x,top,z,w+.2,.08,d+.2,'dark',roof);}
 chimney(8.8,8.7,.52,.52,7.7);chimney(4,4.2,1.1,.6,6.7);
 // Porch and a gentle ramp at the garage.
 for(let i=0;i<4;i++){const h=.15*(i+1);cube(9.28,-.6+h/2,-.85+i*.28,2.15,h,.32,'tile');}cube(9.28,-.09,.75,2.15,.18,1.7,'tile');
 for(const x of[8.3,10.25]){for(const z of[-.75,-.1,.7])cyl(x,.4,z,.025,.8,'dark');const rail=cube(x,.79,0,.045,.045,1.7,'dark');rail.rotation.x=-.13;}
 const ramp=new T.BufferGeometry();ramp.setAttribute('position',new T.Float32BufferAttribute([1.62,-.4,0,4.38,-.4,0,4.38,-.59,-1.7,1.62,-.4,0,4.38,-.59,-1.7,1.62,-.59,-1.7],3));ramp.computeVertexNormals();const rmp=new T.Mesh(ramp,mats.tile);rmp.material.side=T.DoubleSide;group.add(rmp);

 // Furniture is deliberately simple, with ordinary dimensions as scale cues.
 function bed(x,z,w=1.5,d=2.0){cube(x,.19,z,w,.3,d,'wood');cube(x,.44,z,w-.04,.25,d-.04,'linen');cube(x,.59,z+.12,w-.08,.12,d*.65,'fabric');cube(x,.44,z+d/2+.05,w+.06,.84,.09,'wood');for(const dx of[-w/4,w/4])cube(x+dx,.61,z-d*.33,w*.4,.13,.36,'white');}
 bed(7.15,1.65,1.35,2);bed(7.1,12.05,1.35,2);bed(10.2,12.0,1.45,2);
 for(const[x,z,w,d]of[[6.3,2.6,.45,1.2],[6.3,11.5,.4,1.4],[10.75,9.8,.4,1.15],[6.35,5.5,.5,1.55],[7.3,6.2,.8,.42],[10.78,8,.38,1.6]]){cube(x,1.15,z,w,2.3,d,'white');cube(x,1.15,z-d/2-.005,w-.06,2.17,.02,'linen');}
 // Kitchen line, compact dining and living zones in the long right-hand room.
 for(let z=1.1;z<4.2;z+=.6){cube(13.13,.45,z,.6,.87,.58,'green');cube(13.12,.91,z,.66,.07,.61,'white');cube(13.22,2.15,z,.4,.7,.57,'linen');}
 cube(13.08,.96,2.2,.5,.025,.45,'black');for(const dz of[-.12,.12])for(const dx of[-.12,.12])cyl(13.08+dx,.98,2.2+dz,.055,.01,'metal');
 cube(13.08,.96,3.4,.48,.03,.43,'metal');cyl(13.21,1.12,3.43,.017,.32,'metal');
 cube(13.1,1.1,4.45,.65,2.2,.6,'white');
 cube(12.36,.74,5.9,1.35,.08,.78,'wood');for(const dx of[-.5,.5])for(const dz of[-.25,.25])cube(12.36+dx,.36,5.9+dz,.04,.72,.04,'dark');
 for(const z of[5.18,6.63]){cube(12.36,.43,z,.45,.07,.45,'fabric');cube(12.36,.72,z+(z<6?-.2:.2),.45,.52,.05,'wood');for(const dx of[-.17,.17])for(const dz of[-.17,.17])cube(12.36+dx,.2,z+dz,.035,.4,.035,'wood');}
 cube(12.88,.27,9.1,.83,.4,2.05,'fabric');cube(13.23,.65,9.1,.16,.65,2.15,'green');for(const z of[8.09,10.11])cube(12.9,.52,z,.88,.4,.16,'green');cube(12.01,.38,9.15,.62,.06,1.0,'wood');cube(11.25,1.3,9,.045,.7,1.05,'black');cube(11.39,.25,9,.45,.35,1.4,'white');
 function plant(x,z,y=0,r=.18){cyl(x,y+.22,z,r,.4,'white');for(let i=0;i<5;i++){const leaf=new T.Mesh(new T.SphereGeometry(r*.55,8,6),mats.green);leaf.scale.set(1,2.4,1);leaf.position.set(x+Math.sin(i*2)*r*.6,y+.58+Math.sin(i*3)*.07,z+Math.cos(i*2)*r*.6);group.add(leaf);}}
 plant(12.2,10.8);plant(11.65,12.8);plant(10.62,3.98,0,.1);cube(12.3,.4,12.6,1.25,.08,.65,'wood');
 // Bath, shower tray, sanitary fittings, boiler.
 cube(6.65,.27,9.33,.75,.53,1.65,'white');cube(6.65,.55,9.33,.58,.02,1.4,new T.MeshStandardMaterial({color:0xb8d0ca,roughness:.35}));
 cube(6.3,.8,7,.5,.7,.6,'white');cube(6.3,1.45,7,.03,.75,.58,'metal');
 cyl(9.4,.27,8.4,.22,.52,'white');cube(9.4,.66,8.65,.4,.6,.16,'white');cube(9.2,.84,7.3,.52,.06,.42,'white');
 cyl(10.72,1.43,3.78,.22,.8,'white');cube(10.75,.55,3.4,.5,.75,.55,'white');
 cube(3.5,.05,12.95,4.1,.85,.55,'wood');for(const x of[1.9,3.1,4.3])cube(x,1.55,13.02,.9,1,.4,'green');
 // Low-poly parked car with an open pedestrian lane along its right side.
 const car=new T.Group();car.position.set(2.65,-.4,4);group.add(car);cube(0,.55,0,1.75,.5,3.9,'green',car);cube(0,.95,.15,1.54,.43,2.1,'green',car);cube(0,1.19,.1,1.38,.03,1.85,'black',car);cube(0,1.01,-.94,1.43,.35,.035,'glass',car);cube(0,1.01,1.2,1.43,.35,.035,'glass',car);for(const x of[-.86,.86])for(const z of[-1.2,1.2]){const tire=new T.Mesh(new T.CylinderGeometry(.3,.3,.16,16),mats.black);tire.rotation.z=Math.PI/2;tire.position.set(x,.31,z);car.add(tire);}for(const x of[-.57,.57])cube(x,.56,-1.97,.35,.15,.035,'white',car);
 // Room labels and dimension graphics are visible only in inspection modes.
 function sprite(words,x,y,z,size=1.5){const cv=document.createElement('canvas');cv.width=512;cv.height=160;const g=cv.getContext('2d');g.fillStyle='#fbfff5ef';g.beginPath();g.roundRect(2,2,508,156,22);g.fill();g.fillStyle='#254231';g.textAlign='center';g.font='600 35px sans-serif';g.fillText(words,256,89);const sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cv),depthTest:false,transparent:true}));sp.position.set(x,y,z);sp.scale.set(size,size*.3125,1);return sp;}
 const shortNames={living:'Кухня',hall:'Холл',bed1:'Спальня 1',bed2:'Спальня 2',bed3:'Спальня 3',bath:'Ванная',wc:'Санузел',closet1:'Гардероб',closet2:'Гардероб',boiler:'Котельная',entry:'Тамбур',garage:'Гараж',utility:'Мастерская',veranda:'Веранда'};
 for(const r of rooms){const[a,b,d,e]=r.bounds;const sp=sprite(shortNames[r.id],(a+d)/2,3.38,(b+e)/2,2.4);const cv=sp.material.map.image,g=cv.getContext('2d');g.clearRect(0,0,512,160);g.fillStyle='#fbfff5ef';g.beginPath();g.roundRect(2,2,508,156,22);g.fill();g.fillStyle='#254231';g.textAlign='center';g.font='600 64px sans-serif';g.fillText(shortNames[r.id],256,102);sp.material.map.needsUpdate=true;labels.add(sp);}
 const dimMat=new T.LineBasicMaterial({color:0x315e4b,depthTest:false});function dl(points){dimensions.add(new T.Line(new T.BufferGeometry().setFromPoints(points.map(a=>new T.Vector3(...a))),dimMat));}
 for(const[a,b]of[[[-1.6,.05,0],[-1.6,.05,13.6]],[[0,.05,-2.5],[13.6,.05,-2.5]]]){dl([a,b]);for(const p of[a,b])dl([[p[0]-.13,p[1],p[2]-.13],[p[0]+.13,p[1],p[2]+.13]]);}
 dl([[0,.05,-.8],[0,.05,-2.8]]);dl([[13.6,.05,-.8],[13.6,.05,-2.8]]);dl([[-.8,.05,0],[-1.9,.05,0]]);dl([[-.8,.05,13.6],[-1.9,.05,13.6]]);
 dimensions.add(sprite('13 600 мм в осях',6.8,.2,-2.5,3.4));dimensions.add(sprite('13 600 мм в осях',-2,.2,6.8,3.4));dimensions.add(sprite('Конёк +7,160 м',7,8,6.8,3.3));dimensions.visible=false;labels.visible=false;
 roof.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 const world={group,roof,ceilings,labels,dimensions,obstacles,wallLines,doors,mats};
 world.updateDoors=(pos,dt,walk)=>{for(const d of doors){const x=d.axis==='x'?d.c:d.f,z=d.axis==='x'?d.f:d.c;const near=walk&&Math.hypot(pos.x-x,pos.z-z)<(d.type==='garage'?3:1.75);const target=near?1:0;d.angle+=(target-d.angle)*Math.min(1,dt*5);if(d.type==='garage')d.pivot.position.y=d.baseY+d.angle*2.7;else d.pivot.rotation.y=d.baseYaw-d.angle*Math.PI*.48;}};
 return world;
}

export function floorHeight(x,z){if(x>-.3&&x<6&&z>-.3&&z<13.9)return -.4;if(x>=6&&x<13.85&&z>=0&&z<13.85)return 0;if(x>8.15&&x<10.4&&z> -1&&z<1.6)return Math.max(-.6,Math.min(0,(z+1)*.6));if(x>1.6&&x<4.4&&z> -1.7&&z<0)return -.4+z*.12;return -.6;}

export function roomAt(x,z){for(const r of rooms){if(r.id==='hall')continue;const[a,b,c,d]=r.bounds;if(x>a&&x<c&&z>b&&z<d)return r;}if(x>6&&x<11.12&&z>3.8&&z<10.4)return rooms.find(r=>r.id==='hall');return null;}
