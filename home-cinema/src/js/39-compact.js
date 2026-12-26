// Rounded parts have the same topology for each subdivision count. Reuse
// the corner directions and indices and size a fresh position buffer for
// each part, so draped fabrics and pillows can still be shaped individually.
const cornerPatterns=new Map();
function partGeometry(w,h,d,r=1.5,segments=3){
 const rad=Math.min(r,w*.5-.01,h*.5-.01,d*.5-.01);
 if(rad<.04||!segments)return new THREE.BoxGeometry(w,h,d);
 const seg=isFast()?Math.min(segments,rad<.43?1:rad>1.7?3:2):segments;
 let t=cornerPatterns.get(seg);
 if(!t){
  const grid=2*seg+1,g=new THREE.BoxGeometry(1,1,1,grid,grid,grid),p=g.attributes.position.array,n=g.attributes.normal.array,j=g.index.array;
  const dirs=new Float32Array(p.length),sign=new Int8Array(p.length),uvAxes=new Int8Array(p.length/3*2);
  for(let i=0;i<p.length;i+=3){
   const x=p[i],y=p[i+1],z=p[i+2];
   const a=Math.round(x*grid-.5*Math.sign(x)),b=Math.round(y*grid-.5*Math.sign(y)),c=Math.round(z*grid-.5*Math.sign(z));
   const inv=1/Math.max(1,Math.sqrt(a*a+b*b+c*c));
   dirs[i]=a*inv;dirs[i+1]=b*inv;dirs[i+2]=c*inv;
   sign[i]=Math.sign(x);sign[i+1]=Math.sign(y);sign[i+2]=Math.sign(z);
   const u=i/3*2;
   uvAxes[u]=n[i]?-3*n[i]:n[i+2]?n[i+2]:1;
   uvAxes[u+1]=n[i+1]?-3*n[i+1]:2;
  }
  t={dirs,sign,uvAxes,j};cornerPatterns.set(seg,t);
 }
 const {dirs,sign,uvAxes,j}=t;
 const pos=new Float32Array(dirs.length),uv=new Float32Array(uvAxes.length),a=w/2-rad,b=h/2-rad,c=d/2-rad;
 const side=[0,1/w,1/h,1/d];
 for(let i=0,u=0;i<pos.length;i+=3,u+=2){
  pos[i]=a*sign[i]+rad*dirs[i];pos[i+1]=b*sign[i+1]+rad*dirs[i+1];pos[i+2]=c*sign[i+2]+rad*dirs[i+2];
  const x=uvAxes[u],y=uvAxes[u+1],j1=Math.abs(x),j2=Math.abs(y);
  uv[u]=.5+Math.sign(x)*pos[i+j1-1]*side[j1];uv[u+1]=.5+Math.sign(y)*pos[i+j2-1]*side[j2];
 }
 const res=new THREE.BufferGeometry();
 res.setIndex(new THREE.BufferAttribute(j,1));res.setAttribute('position',new THREE.BufferAttribute(pos,3));
 res.setAttribute('normal',new THREE.BufferAttribute(dirs.slice(),3));res.setAttribute('uv',new THREE.BufferAttribute(uv,2));
 return res;
}
// Join opaque, static siblings with the same finish. Furniture, openings,
// hardware, floor meshes and lighting controls retain their own parent groups.
function batchParts(group,spatial=false){
 const bins=new Map();
 for(const o of group.children){
  if(!o.isMesh||o.isInstancedMesh||o.children.length||o.name||!o.visible||o.renderOrder||Object.keys(o.userData).length)continue;
  const m=o.material,geo=o.geometry;
  if(Array.isArray(m)||m.transparent||m.isShaderMaterial||!geo.attributes.normal||!geo.attributes.uv)continue;
  let key=m.id;
  if(spatial)key=key*16+(o.position.z>120?8:o.position.z>0?4:0)+(o.position.x>35?2:o.position.x>-45?1:0);
  if(!bins.has(key))bins.set(key,[]);
  bins.get(key).push(o);
 }
 const transform=new THREE.Matrix3();
 for(const list of bins.values()){
  if(list.length<2)continue;
  let count=0,indices=0;
  for(const o of list){const g=o.geometry;count+=g.attributes.position.count;indices+=g.index?g.index.count:g.attributes.position.count;}
  const pos=new Float32Array(3*count),norm=new Float32Array(3*count),uv=new Float32Array(2*count);
  const idx=count>65535?new Uint32Array(indices):new Uint16Array(indices);
  let start=0,at=0;
  for(const o of list){
   const g=o.geometry;
   o.updateMatrix();const m=o.matrix.elements,n=transform.getNormalMatrix(o.matrix).elements;
   const a=g.attributes.position.array,b=g.attributes.normal.array;
   for(let j=0,i=3*start;j<a.length;j+=3,i+=3){
    const x=a[j],y=a[j+1],z=a[j+2],dx=b[j],dy=b[j+1],dz=b[j+2];
    pos[i]=m[0]*x+m[4]*y+m[8]*z+m[12];pos[i+1]=m[1]*x+m[5]*y+m[9]*z+m[13];pos[i+2]=m[2]*x+m[6]*y+m[10]*z+m[14];
    const u=n[0]*dx+n[3]*dy+n[6]*dz,v=n[1]*dx+n[4]*dy+n[7]*dz,w=n[2]*dx+n[5]*dy+n[8]*dz;
    const k=1/(Math.sqrt(u*u+v*v+w*w)||1);norm[i]=u*k;norm[i+1]=v*k;norm[i+2]=w*k;
   }
   uv.set(g.attributes.uv.array,start*2);
   if(g.index){const elems=g.index.array;for(let i=0;i<elems.length;i++)idx[at++]=start+elems[i];}
   else for(let i=0;i<a.length/3;i++)idx[at++]=start+i;
   start+=a.length/3;group.remove(o);
  }
  const combined=new THREE.BufferGeometry();
  combined.setAttribute('position',new THREE.BufferAttribute(pos,3));combined.setAttribute('normal',new THREE.BufferAttribute(norm,3));
  combined.setAttribute('uv',new THREE.BufferAttribute(uv,2));combined.setIndex(new THREE.BufferAttribute(idx,1));
  group.add(new THREE.Mesh(combined,list[0].material));
 }
}
