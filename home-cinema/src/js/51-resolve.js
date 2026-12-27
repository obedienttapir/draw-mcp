// One scene texture with depth. Compute contact shadows at half width and
// height, then upscale with depth weights to preserve thin furniture edges.
// Glow and edge smoothing use this same pair instead of a composer chain.
const quadV=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const depthTools=`
 varying vec2 vUv;
 uniform sampler2D picture,depthImage;
 uniform vec2 pixel;
 uniform mat4 invProj;
 vec3 pt(vec2 uv){
   // A half-resolution fragment lies on a full-resolution texel boundary.
   // Snap before both the nearest depth lookup and reconstruction so a
   // rounding difference never creates a false crease on a flat wall.
   uv=(floor(uv*vec2(textureSize(depthImage,0)))+.5)*pixel;
   vec4 h=invProj*vec4(uv*2.-1.,texture2D(depthImage,uv).x*2.-1.,1.);
   return h.xyz/h.w;
 }
 vec3 diff(vec2 uv,vec2 stride,vec3 p){
   vec3 a=p-pt(uv-stride),b=pt(uv+stride)-p;
   return abs(a.z)<abs(b.z)?a:b;
 }
 vec3 normalAt(vec2 uv,vec3 p,out float px){
   vec3 tx=diff(uv,vec2(pixel.x,0.),p),ty=diff(uv,vec2(0.,pixel.y),p);
   vec3 n=cross(tx,ty);
   px=max(.001,min(length(tx),length(ty)));
   return n*inversesqrt(max(dot(n,n),1.e-16));
 }
`;
const contactF=`
 ${depthTools}
 uniform int taps;
 void main(){
   vec2 center=(2.*gl_FragCoord.xy-.5)*pixel;
   vec3 p=pt(center);
   float px;
   vec3 n=normalAt(center,p,px);
   float size=clamp(16./px,4.,76.),sum=0.;
   float a=6.283185*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   vec2 dir=vec2(cos(a),sin(a));
   for(int i=0;i<taps;i++){
     float f=(float(i)+.5)/float(taps);
     vec3 r=pt(center+floor(dir*(1.5+f*f*size)+.5)*pixel)-p;
     float s=dot(r,r);
     float d=(dot(n,r)-.028-px*.08)*inversesqrt(s+.004);
     sum+=max(d-.035,0.)*max(0.,1.-s/256.);
     dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
   }
   gl_FragColor=vec4(max(.34,1.-sum*2.4/float(taps)),1.,1.,1.);
 }`;
const glowF=`
 varying vec2 vUv;
 uniform sampler2D picture;
 uniform vec2 pixel;
 void main(){
   vec3 b=vec3(0.);
   for(int y=0;y<2;y++)for(int x=0;x<2;x++){
     vec3 a=texture2D(picture,vUv+pixel*(vec2(float(x),float(y))*2.-1.)).rgb;
     b+=min(max(a-vec3(.94),vec3(0.)),vec3(5.))*.25;
   }
   gl_FragColor=vec4(b,1.);
 }`;
const finishF=`
 ${depthTools}
 ${qTone}
 uniform sampler2D glow,occlusion;
 uniform mat4 proj;
 uniform float emit;
 uniform bool reflectRoom,smoothEdges;
 float contact(vec3 p){
   // Select the four neighbouring low-resolution samples, rejecting depth
   // jumps across e.g. a chair leg. A missing neighbour contributes no shade.
   vec2 grid=vec2(textureSize(occlusion,0)),cell=vUv*grid-.5;
   vec2 base=floor(cell),f=fract(cell);
   float sum=.015,weight=.015;
   for(int i=0;i<4;i++){
     vec2 b=vec2(float(i%2),float(i/2)),uv=(base+b+.5)/grid;
     vec2 w=mix(1.-f,f,b);
     float dz=p.z-pt((2.*(base+b)+.5)*pixel).z;
     float k=w.x*w.y/(1.+dz*dz*.48);
     sum+=texture2D(occlusion,uv).r*k;
     weight+=k;
   }
   return sum/weight;
 }
 // Short screen-space rays only for polished surfaces in High. A miss
 // leaves the material's analytic room light, including off-screen sources.
 vec3 reflectionAt(vec3 p,vec3 c,float amount){
   float px;
   vec3 n=normalAt(vUv,p,px);
   vec3 ray=reflect(normalize(p),n);
   float travel=max(1.3,px*4.);
   for(int i=0;i<11;i++){
     vec3 q=p+n*.35+ray*travel;
     vec4 clip=proj*vec4(q,1.);
     if(clip.w<=0.||clip.z< -clip.w)break;
     vec2 uv=clip.xy/clip.w*.5+.5;
     vec2 edge=min(uv,1.-uv);
     if(min(edge.x,edge.y)<0.)break;
     float delta=pt(uv).z-q.z;
     if(delta>.04 && delta<1.9+travel*.26){
       float k=smoothstep(0.,.1,min(edge.x,edge.y))*(1.-smoothstep(58.,140.,travel));
       vec3 hit=texture2D(picture,uv).rgb;
       return mix(c,min(hit,vec3(2.3)),amount*k);
     }
     travel=travel*1.5+1.;
   }
   return c;
 }
 float luma(vec3 c){return dot(c,vec3(.25,.62,.13));}
 vec3 soften(vec3 c){
   vec3 a=texture2D(picture,vUv-vec2(pixel.x,0.)).rgb,b=texture2D(picture,vUv+vec2(pixel.x,0.)).rgb;
   vec3 d=texture2D(picture,vUv-vec2(0.,pixel.y)).rgb,e=texture2D(picture,vUv+vec2(0.,pixel.y)).rgb;
   vec2 slope=abs(vec2(luma(a-b),luma(d-e)));
   float hi=max(slope.x,slope.y),lo=min(slope.x,slope.y);
   // Leave straight lines and low-contrast grain alone.
   return mix(c,(a+b+d+e)*.25,.52*smoothstep(.04,.22,hi)*lo/(hi+.001));
 }
 void main(){
   vec4 src=texture2D(picture,vUv);
   vec3 p=pt(vUv),c=src.rgb;
   if(smoothEdges)c=soften(c);
   if(reflectRoom && src.a<.976)c=reflectionAt(p,c,1.-src.a);
   c*=contact(p);
   if(emit>.0){
     vec3 b=.2*texture2D(glow,vUv).rgb;
     vec2 off=vec2(1.,0.);
     for(int i=0;i<8;i++){
       b+=.064*texture2D(glow,vUv+pixel*off*5.).rgb+.036*texture2D(glow,vUv+pixel*off*11.).rgb;
       off=mat2(.7071,.7071,-.7071,.7071)*off;
     }
     c+=emit*b;
   }
   gl_FragColor=vec4(displayLight(c),1.);
   #include <colorspace_fragment>
 }`;
let resolved=null;
function finishView(cam,profile){
 const w=renderer.domElement.width,h=renderer.domElement.height;
 if(!resolved){
   const hdr=renderer.extensions.has('EXT_color_buffer_float');
   const type=hdr?THREE.HalfFloatType:THREE.UnsignedByteType;
   const rt=new THREE.WebGLRenderTarget(1,1,{type,depthTexture:new THREE.DepthTexture(1,1)});
   const glow=new THREE.WebGLRenderTarget(1,1,{type,depthBuffer:false});
   const ao=new THREE.WebGLRenderTarget(1,1,{format:THREE.RedFormat,depthBuffer:false});
   const u={picture:{value:rt.texture},depthImage:{value:rt.depthTexture},glow:{value:glow.texture},
     pixel:{value:new THREE.Vector2()},invProj:{value:null},proj:{value:null},emit:{value:0},
     taps:{value:8},occlusion:{value:ao.texture},reflectRoom:{value:false},smoothEdges:{value:false}};
   const mk=f=>new THREE.ShaderMaterial({uniforms:u,vertexShader:quadV,fragmentShader:f,depthTest:false,depthWrite:false,toneMapped:false});
   const post=mk(finishF),bright=mk(glowF),contact=mk(contactF),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),post);
   quad.frustumCulled=false;
   resolved={rt,glow,ao,u,quad,post,bright,contact,eye:new THREE.OrthographicCamera(-1,1,1,-1,0,1)};
 }
 const {rt,glow,ao,u,quad,post,bright,contact,eye}=resolved;
 rt.setSize(w,h);
 ao.setSize(Math.ceil(w/2),Math.ceil(h/2));
 u.proj.value=cam.projectionMatrix;u.invProj.value=cam.projectionMatrixInverse;
 u.emit.value=state.light.bloom&&mode!=='plan'?.58:0;
 u.pixel.value.set(1/w,1/h);
 u.taps.value=profile.taps;
 u.reflectRoom.value=cam.isPerspectiveCamera&&profile===profiles.high;
 u.smoothEdges.value=profile!==profiles.fast;
 try{
   renderer.setRenderTarget(rt);renderer.render(scene,cam);
   quad.material=contact;
   renderer.setRenderTarget(ao);renderer.render(quad,eye);
   if(u.emit.value){
     glow.setSize(Math.ceil(w/4),Math.ceil(h/4));
     quad.material=bright;
     renderer.setRenderTarget(glow);renderer.render(quad,eye);
   }
   quad.material=post;
   renderer.setRenderTarget(null);renderer.render(quad,eye);
 }finally{renderer.setRenderTarget(null);}
}
