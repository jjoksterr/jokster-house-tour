import * as T from './vendor/three.module.min.js';

// Small Canvas 2D triangle renderer for browsers without a WebGL context.
// It uses the same scene, camera, geometry and controls as the WebGL renderer.
// Textures and cast shadows are intentionally omitted in this compatibility mode.
export class SoftwareRenderer {
 constructor({canvas}){this.domElement=canvas;this.ctx=canvas.getContext('2d',{alpha:false});if(!this.ctx)throw new Error('Canvas 2D недоступен');this.shadowMap={};this.width=1;this.height=1;this.last=0;this.cache=new WeakMap();this.vp=new T.Matrix4();this.mv=new T.Matrix4();this.frustum=new T.Frustum();this.sun=new T.Vector3(-.4,.85,-.35).normalize();this.vec=new T.Vector3();}
 setPixelRatio(){this.ratio=1;}
 setSize(w,h){const s=Math.min(1,760/w,520/h);this.width=Math.round(w*s);this.height=Math.round(h*s);this.domElement.width=this.width;this.domElement.height=this.height;this.domElement.style.width=w+'px';this.domElement.style.height=h+'px';this.buffer=this.ctx.createImageData(this.width,this.height);this.depth=new Float32Array(this.width*this.height);this.signature='';}
 render(scene,camera){
  const now=performance.now();if(now-this.last<33)return;
  let sig=camera.position.toArray().map(n=>n.toFixed(3)).join()+camera.quaternion.toArray().map(n=>n.toFixed(3)).join()+camera.projectionMatrix.elements.join();
  scene.traverse(o=>{if(o.isGroup)sig+=Number(o.visible)+o.rotation.y.toFixed(2)+o.position.y.toFixed(2);});
  if(sig===this.signature)return;this.signature=sig;this.last=now;
  scene.updateMatrixWorld();camera.updateMatrixWorld();this.vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);this.frustum.setFromProjectionMatrix(this.vp);
  const g=this.ctx,W=this.width,H=this.height,bg=scene.background?.isColor?scene.background:new T.Color('#cbd9d1');g.fillStyle='#'+bg.getHexString();g.fillRect(0,0,W,H);
  const faces=[],sprites=[],lines=[],v=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),normal=new T.Vector3(),ca=new T.Color(),cb=bg;
  const project=p=>{const e=camera.projectionMatrix.elements,x=p[0],y=p[1],z=p[2],w=-z;return[(e[0]*x+e[8]*z)/w*W/2+W/2, -(e[5]*y+e[9]*z)/w*H/2+H/2,z];};
  const clipNear=ps=>{const out=[],plane=-camera.near;for(let i=0;i<ps.length;i++){const A=ps[i],B=ps[(i+1)%ps.length],ina=A[2]<=plane,inb=B[2]<=plane;if(ina)out.push(A);if(ina!==inb){const t=(plane-A[2])/(B[2]-A[2]);out.push([A[0]+t*(B[0]-A[0]),A[1]+t*(B[1]-A[1]),plane]);}}return out;};
  const materialColor=m=>{if(m.userData.softwareColor)return ca.set(m.userData.softwareColor);if(m.map&&m.color?.getHex()===0xffffff)return ca.set('#b9a17a');return ca.copy(m.color||new T.Color('white'));};
  scene.traverseVisible(obj=>{
   if(obj.isSprite){sprites.push(obj);return;}if(obj.isLine){lines.push(obj);return;}if(!obj.isMesh||!obj.geometry?.attributes.position)return;if(obj.frustumCulled&&!this.frustum.intersectsObject(obj))return;
   const geom=obj.geometry,pos=geom.attributes.position,idx=geom.index?.array,n=idx?idx.length:pos.count,materialArray=Array.isArray(obj.material)?obj.material:null,baseMat=materialArray?materialArray[0]:obj.material;if(!baseMat)return;
   this.mv.multiplyMatrices(camera.matrixWorldInverse,obj.matrixWorld);const cm=this.mv.elements,wm=obj.matrixWorld.elements,mirrored=obj.matrixWorld.determinant()<0;
   for(let i=0;i<n;i+=3){const materialGroup=materialArray?geom.groups.find(g=>i>=g.start&&i<g.start+g.count):null;const mat=materialArray?(materialArray[materialGroup?.materialIndex??0]||baseMat):baseMat;if(!mat.visible||mat.opacity<.01)continue;const ps=[],wp=[];for(let j=0;j<3;j++){const k=idx?idx[i+j]:i+j,x=pos.getX(k),y=pos.getY(k),z=pos.getZ(k);ps.push([cm[0]*x+cm[4]*y+cm[8]*z+cm[12],cm[1]*x+cm[5]*y+cm[9]*z+cm[13],cm[2]*x+cm[6]*y+cm[10]*z+cm[14]]);wp.push([wm[0]*x+wm[4]*y+wm[8]*z+wm[12],wm[1]*x+wm[5]*y+wm[9]*z+wm[13],wm[2]*x+wm[6]*y+wm[10]*z+wm[14]]);}
    a.set(wp[1][0]-wp[0][0],wp[1][1]-wp[0][1],wp[1][2]-wp[0][2]);b.set(wp[2][0]-wp[0][0],wp[2][1]-wp[0][1],wp[2][2]-wp[0][2]);normal.crossVectors(a,b).normalize();if(mirrored)normal.negate();v.set(camera.position.x-wp[0][0],camera.position.y-wp[0][1],camera.position.z-wp[0][2]);const facing=normal.dot(v);if(mat.side!==T.DoubleSide&&(mat.side===T.BackSide?facing>0:facing<0))continue;if(facing<0)normal.negate();
    const clipped=clipNear(ps);if(clipped.length<3)continue;const screen=clipped.map(project);if(screen.every(p=>p[0]<0)||screen.every(p=>p[0]>W)||screen.every(p=>p[1]<0)||screen.every(p=>p[1]>H))continue;
    const depth=ps.reduce((s,p)=>s-p[2],0)/3;const intensity=.58+Math.max(0,normal.dot(this.sun))*.42;materialColor(mat);ca.multiplyScalar(intensity);if(mat.emissive)ca.add(mat.emissive.clone().multiplyScalar(mat.emissiveIntensity*.15));if(scene.fog){const f=Math.max(0,Math.min(.9,(depth-scene.fog.near)/(scene.fog.far-scene.fog.near)));ca.lerp(cb,f);}const hex=ca.getHex();faces.push({p:screen,z:depth,r:hex>>16&255,g:hex>>8&255,b:hex&255,alpha:mat.transparent?mat.opacity:1});
   }
  });
  // Rasterize with a perspective-correct depth buffer. Painter ordering alone
  // cannot correctly hide interior walls behind large roof polygons.
  const data=this.buffer.data,depthBuf=this.depth;depthBuf.fill(0);const bc=bg.getHex(),br=bc>>16&255,bgg=bc>>8&255,bb=bc&255;
  for(let i=0;i<data.length;i+=4){data[i]=br;data[i+1]=bgg;data[i+2]=bb;data[i+3]=255;}
  const raster=(A,B,C,f)=>{
   let ax=A[0],ay=A[1],bx=B[0],by=B[1],cx=C[0],cy=C[1];const area=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);if(Math.abs(area)<.001)return;
   const x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))),x1=Math.min(W-1,Math.ceil(Math.max(ax,bx,cx))),y0=Math.max(0,Math.floor(Math.min(ay,by,cy))),y1=Math.min(H-1,Math.ceil(Math.max(ay,by,cy)));
   const ia=1/(-A[2]),ib=1/(-B[2]),ic=1/(-C[2]),invArea=1/area;
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const px=x+.5,py=y+.5,w0=((bx-px)*(cy-py)-(by-py)*(cx-px))*invArea,w1=((cx-px)*(ay-py)-(cy-py)*(ax-px))*invArea,w2=1-w0-w1;if(w0<-.00001||w1<-.00001||w2<-.00001)continue;
    const iz=w0*ia+w1*ib+w2*ic,i=y*W+x;if(iz<depthBuf[i]-.000001)continue;const q=i*4;
    if(f.alpha>=1){data[q]=f.r;data[q+1]=f.g;data[q+2]=f.b;depthBuf[i]=iz;}else{const t=f.alpha,inv=1-t;data[q]=f.r*t+data[q]*inv;data[q+1]=f.g*t+data[q+1]*inv;data[q+2]=f.b*t+data[q+2]*inv;}
   }
  };
  faces.sort((a,b)=>a.alpha===1&&b.alpha!==1?-1:a.alpha!==1&&b.alpha===1?1:b.z-a.z);
  for(const f of faces)for(let i=1;i<f.p.length-1;i++)raster(f.p[0],f.p[i],f.p[i+1],f);
  g.putImageData(this.buffer,0,0);
  for(const obj of lines){const p=obj.geometry.attributes.position;const pts=[];this.mv.multiplyMatrices(camera.matrixWorldInverse,obj.matrixWorld);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(this.mv);if(v.z< -camera.near)pts.push(project([v.x,v.y,v.z]));}if(pts.length<2)continue;g.strokeStyle='#'+obj.material.color.getHexString();g.lineWidth=1.5;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.stroke();}
  for(const obj of sprites){const img=obj.material.map?.image;if(!img)continue;v.setFromMatrixPosition(obj.matrixWorld).applyMatrix4(camera.matrixWorldInverse);if(v.z>=-camera.near)continue;const p=project([v.x,v.y,v.z]);const h=obj.scale.y*camera.projectionMatrix.elements[5]/(-v.z)*H/2,w=h*obj.scale.x/obj.scale.y;if(w<1||w>W*3)continue;g.drawImage(img,p[0]-w/2,p[1]-h/2,w,h);}
 }
}
