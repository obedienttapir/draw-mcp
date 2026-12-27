// Wall E faces down the aisle. The local +Z axis points out of the glass.
function laundryMirror(parent,m,fit){
  const {x,width:w,height:h,bottom,depth}=fit.mirror;
  const g=laundryGroup(parent,'E · arched mirror',x,bottom,laundry.far,Math.PI);
  function arch(inset){
    const s=new THREE.Shape(),r=w/2-inset,y=h-w/2,b=inset,k=1.25-inset;
    s.moveTo(-r+k,b);s.lineTo(r-k,b);
    s.absarc(r-k,b+k,k,-Math.PI/2,0);
    s.lineTo(r,y);s.absarc(0,y,r,0,Math.PI);
    s.lineTo(-r,b+k);s.absarc(-r+k,b+k,k,Math.PI,1.5*Math.PI);
    return s;
  }
  // Recessed mounting plate, opal diffuser, folded metal lip and polished reveal.
  const shell=(name,mat,inset,z,thickness,bevel)=>{
    const shape=arch(inset+bevel);
    const geo=new THREE.ExtrudeGeometry(shape,{depth:thickness-2*bevel,
      bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:64});
    const part=meshAt(geo,mat,0,0,z+bevel,g);part.name='E · '+name;
    return part;
  };
  shell('mirror mount',m.shadow,1.1,.025,.79,.06);
  const led=cached('2700 K mirror diffuser',()=>new THREE.MeshBasicMaterial({color:new THREE.Color(3,1.73,.76)}));
  const strip=shell('2700 K diffuser',led,.27,.64,.27,.08);
  shell('mirror rim',m.brushed,0,.89,depth-.95,.075);
  const edge=cached('Mirror bevel',()=>new THREE.MeshStandardMaterial({color:'#d7e3dd',roughness:.14,metalness:.76}));
  shell('polished bevel',edge,.31,depth-.15,.135,.047);
  const geo=new THREE.ShapeGeometry(arch(.45),64);
  const {position,uv}=geo.attributes;
  // Texture coordinates follow world X. The reflected eye looks toward -Z.
  for(let i=0;i<position.count;i++)uv.setXY(i,.5-position.getX(i)/w,position.getY(i)/h);
  const glass=meshAt(geo,GLASS_MIRROR(),0,0,depth,g);
  glass.name='E · mirror glass';

  // Diffuse wall wash. Sample distance to the arch for a continuous falloff
  // even around the two small bottom radii. Stop before the tiled return.
  const pad=4.4,W=w+2*pad,H=h+2*pad;
  const wash=cached('Mirror wall wash '+w+'x'+h,()=>{
    const cv=mkCanvas(384,736),ctx=cv.getContext('2d'),im=ctx.createImageData(cv.width,cv.height);
    for(let j=0;j<cv.height;j++)for(let i=0;i<cv.width;i++){
      const X=Math.abs(((i+.5)/cv.width-.5)*W),Y=h+pad-(j+.5)*H/cv.height;
      const r=w/2,k=1.25,t=Y-(h-r);
      const d=Math.max(0,t>0?Math.hypot(X,t)-r:Math.hypot(Math.max(0,X-r+k),Math.max(0,k-Y))-k);
      const a=Math.exp(-d*.86)*(1-THREE.MathUtils.smoothstep(d,3.25,pad));
      im.data.set([255,255,255,Math.round(255*a)],4*(j*cv.width+i));
    }
    ctx.putImageData(im,0,0);
    const map=canvasTex(cv,false);
    map.wrapS=map.wrapT=THREE.ClampToEdgeWrapping;
    return new THREE.MeshBasicMaterial({map,color:new THREE.Color(1.86,.92,.32),
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
  });
  const halo=meshAt(new THREE.PlaneGeometry(W,H),wash,0,h/2,.068,g);
  halo.name='E · 2700 K halo';
  return {g,glass,strip,halo,fit:fit.mirror};
}

// One off-axis view through the exact rectangle containing the arch. Its near
// plane rejects the rear wall, and UVs on the glass mask the curved top.
// Share a single target across finishes and skip it outside the sightline.
let mirrorPass;
function withLaundryMirror(cam,still,profile,draw){
  const mirror=FX.laundry?.mirror;
  if(!mirror?.g.visible||!cam.isPerspectiveCamera||!house.visible)return draw();
  const {x,width:w,height:h,bottom,depth}=mirror.fit;
  const z=laundry.far-depth,eye=cam.position,d=z-eye.z;
  if(d<.05||eye.z<laundry.near-42||eye.x>laundry.side+1||eye.x<laundry.end)return draw();
  cam.updateMatrixWorld();
  const matrix=new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  const bounds=new THREE.Box3(new THREE.Vector3(x-w/2,bottom,z),new THREE.Vector3(x+w/2,bottom+h,z));
  if(!new THREE.Frustum().setFromProjectionMatrix(matrix).intersectsBox(bounds))return draw();
  if(!mirrorPass){
    const type=renderer.extensions.has('EXT_color_buffer_float')?THREE.HalfFloatType:THREE.UnsignedByteType;
    const rt=new THREE.WebGLRenderTarget(1,1,{type});
    const silver=new THREE.MeshBasicMaterial({map:rt.texture,color:'#f0f5f6',toneMapped:false});
    mirrorPass={rt,silver,view:new THREE.PerspectiveCamera()};
  }
  const {rt,silver,view}=mirrorPass;
  const maxSize=photo.busy||forcePR?2048:profile.mirror;
  const size=still?Math.min(maxSize,Math.max(512,renderer.domElement.height)):288;
  rt.setSize(Math.round(size*w/h),size);
  view.position.set(eye.x,eye.y,z+d);
  view.near=d;view.far=d+300;
  view.projectionMatrix.makePerspective(x-w/2-eye.x,x+w/2-eye.x,bottom+h-eye.y,bottom-eye.y,view.near,view.far);
  view.projectionMatrixInverse.copy(view.projectionMatrix).invert();
  const target=renderer.getRenderTarget(),original=mirror.glass.material;
  mirror.g.visible=false;
  try{
    renderer.setRenderTarget(rt);
    renderer.render(scene,view);
  }finally{
    renderer.setRenderTarget(target);
    mirror.g.visible=true;
  }
  // Restore the physical silver material for exports and environment captures.
  mirror.glass.material=silver;
  try{return draw();}finally{mirror.glass.material=original;}
}
