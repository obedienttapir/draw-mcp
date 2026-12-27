let openingFrame=true,moveScale=1,stillScale=1;
function liveRatio(moving){
  return forcePR || displayRatio(quality,Math.max(1,stage.clientWidth),Math.max(1,stage.clientHeight),
    window.devicePixelRatio||1,phone,moving,moving?moveScale:stillScale,renderer.capabilities.maxTextureSize);
}
const stillPR=()=>liveRatio(false),movePR=()=>liveRatio(true);
function livePixels(moving){
  if(photo.busy||forcePR)return;
  const ratio=liveRatio(moving);
  if(Math.abs(renderer.getPixelRatio()-ratio)>.001)renderer.setPixelRatio(ratio);
}

// One cached depth map for the room's overhead light. The oblique projection
// keeps the near plane parallel to the ceiling, excluding the slab and pots.
// Furniture, open cabinets and the stair rails cast shadows. Orbiting does
// not render the room again from the light or invalidate the cache.
let shadowPass=null,shadowsDirty=true,shadowBuilds=0;
const shadowMatrix=new THREE.Matrix4(),shadowUniform={value:null};
function markShadowsDirty(){shadowsDirty=true;invalidate(1);}
function releaseShadow(){
  if(!shadowPass?.stamp)return;
  // Free GPU storage but keep the compiled depth shader across switches.
  shadowPass.rt.dispose();
  shadowPass.stamp=null;
  shadowUniform.value=null;
}
function prepareShadow(size){
  const key=mode==='walk'?0:roomKey;
  const [west,south,east,north]=houseRooms[key];
  const height=key===5?laundry.ceiling:key===0?80:state.room.ceiling;
  const span=Math.max(east-west,north-south)+40;
  const stamp=[size,key,west,south,east,north,height,houseInterior.visible,itemsGroup.visible,
    key===5?shot:null,FX.stairCut.visible,
    FX.laundry?.pair.visible,FX.laundry?.tower?.upper.parent.visible,FX.screen?.cur].join('|');
  if(!shadowsDirty && shadowPass?.stamp===stamp)return;
  if(!shadowPass){
    const rt=new THREE.WebGLRenderTarget(1,1,{depthTexture:new THREE.DepthTexture(1,1)});
    const material=new THREE.MeshDepthMaterial({colorWrite:false,side:THREE.DoubleSide});
    const eye=new THREE.OrthographicCamera(-1,1,1,-1,2,120);
    eye.up.set(0,0,-1);
    shadowPass={eye,rt,material,stamp:null};
  }
  const {eye,rt,material}=shadowPass;
  const x=(west+east)/2,z=-(south+north)/2;
  eye.position.set(x,height,z);eye.lookAt(x,0,z);
  Object.assign(eye,{left:-span/2,right:span/2,top:span/2,bottom:-span/2,far:height+2});
  eye.updateMatrixWorld();eye.updateProjectionMatrix();
  const projection=eye.projectionMatrix;
  projection.elements[8]=.32/span;
  projection.elements[9]=-.23/span;
  eye.projectionMatrixInverse.copy(projection).invert();
  shadowMatrix.multiplyMatrices(projection,eye.matrixWorldInverse);
  const hidden=[],target=renderer.getRenderTarget(),prev=scene.overrideMaterial;
  try{
    world.traverseVisible(o=>{
      if(o===helpersGroup||o===labelsGroup||o===lightsGroup||o===FX.ceiling||o.userData.noShadow||
        (o.material&&(o.material.transparent||o.material.isMeshBasicMaterial||!o.isMesh))){
        hidden.push(o);o.visible=false;
      }
    });
    rt.setSize(size,size);
    scene.overrideMaterial=material;
    renderer.setRenderTarget(rt);renderer.render(scene,eye);
    shadowPass.stamp=stamp;shadowsDirty=false;shadowBuilds++;
  }finally{
    scene.overrideMaterial=prev;renderer.setRenderTarget(target);
    for(const o of hidden)o.visible=true;
  }
}

// All tiers share the same forward materials. Motion goes straight to the
// canvas. Only a settled view needs the colour/depth pair and final pass.
function drawView(cam,which,key=quality){
  houseSync(cam);
  if(openingFrame){
    openingFrame=false;
    const cover=$('#loading');
    cover.classList.add('done');cover.replaceChildren();
  }
  const still=which==='still',profile=profiles[key];
  const shadow=still&&cam.isPerspectiveCamera?profile.shadow:0;
  if(shadow)prepareShadow(shadow);
  // Keep motion on the same texture formats used by the opening frame.
  // Binding a depth sampler here can force a driver to compile another
  // pipeline during the first orbit, even when shadow sampling is off.
  shadowUniform.value=shadow?shadowPass.rt.depthTexture:null;
  quickDraw(cam,still,profile,shadow);
}
function drawStillAt(cam,W,H,key=quality){
  renderer.setDrawingBufferSize(W,H,1);
  drawView(cam,'still',key);
}
