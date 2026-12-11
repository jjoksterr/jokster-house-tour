import assert from 'node:assert/strict';
// Texture generation does not affect wall geometry; a canvas stub keeps this
// integration check independent of browser, GPU and external rendering assets.
const noop=()=>{};
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({},{get:()=>noop,set:()=>true})})};
const T=await import('../dist/vendor/three.module.min.js');
const {makeHouse,rooms}=await import('../dist/model.js');
const h=makeHouse(new T.Scene());
const ok=(x,z)=>!h.obstacles.some(b=>x>b.x0-.18&&x<b.x1+.18&&z>b.z0-.18&&z<b.z1+.18);
const min=-2,max=15.6,step=.05,n=Math.round((max-min)/step)+1;
const cell=(x,z)=>[Math.round((x-min)/step),Math.round((z-min)/step)];
const key=(i,j)=>i*n+j;
const start=cell(9.28,-1.5),queue=[start],seen=new Set([key(...start)]);let head=0;
while(head<queue.length){const[i,j]=queue[head++];for(const[a,b]of[[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){if(a<0||b<0||a>=n||b>=n||seen.has(key(a,b)))continue;if(!ok(min+a*step,min+b*step))continue;seen.add(key(a,b));queue.push([a,b]);}}
for(const r of rooms){assert(ok(...r.point),`${r.id}: точка входа внутри стены`);assert(seen.has(key(...cell(...r.point))),`${r.id}: нет проходимого маршрута от входа`);console.log(`PASS ${r.id}`);}
assert.equal(rooms.length,14);assert(h.doors.length>=14);console.log(`Проверено 14 помещений, ${h.wallLines.length} стен, ${h.doors.length} дверей.`);
