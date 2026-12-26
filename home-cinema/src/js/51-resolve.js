// One colour/depth image for Standard. The full screen pass runs once after
// movement. Use the camera's inverse projection for both orthographic plans
// and perspectives so contact shadows always have the same physical radius.
const quadV=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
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
 varying vec2 vUv;
 uniform sampler2D picture,depthImage,glow;
 uniform vec2 pixel;
 uniform mat4 invProj;
 uniform float radius,emit;
 ${qTone}
 vec3 pt(vec2 uv){
   vec4 h=invProj*vec4(uv*2.-1.,texture2D(depthImage,uv).x*2.-1.,1.);
   return h.xyz/h.w;
 }
 vec3 diff(vec2 stride,vec3 p){
   vec3 a=p-pt(vUv-stride),b=pt(vUv+stride)-p;
   return abs(a.z)<abs(b.z)?a:b;
 }
 float contact(){
   if(texture2D(depthImage,vUv).r>.999999)return 1.;
   vec3 p=pt(vUv);
   vec3 tx=diff(vec2(pixel.x,0.),p),ty=diff(vec2(0.,pixel.y),p);
   vec3 n=cross(tx,ty);n*=inversesqrt(max(dot(n,n),1.e-16));
   float px=max(.001,min(length(tx),length(ty)));
   float size=clamp(radius/px,4.,74.);
   float sum=0.;
   // Interleaved noise breaks up rings on featureless painted surfaces.
   float a=6.283185*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   vec2 dir=vec2(cos(a),sin(a));
   for(int i=0;i<16;i++){
     float f=(float(i)+.5)/16.;
     vec2 uv=vUv+floor(dir*(1.5+f*f*size)+.5)*pixel;
     vec3 r=pt(uv)-p;
     float s=dot(r,r);
     float d=(dot(n,r)-.028-px*.08)*inversesqrt(s+.004);
     sum+=max(d-.035,0.)*max(0.,1.-s/(radius*radius));
     dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
   }
   return max(.32,1.-sum*.142);
 }
 vec3 glowAt(vec2 u){return texture2D(glow,u).rgb;}
 void main(){
   vec3 c=texture2D(picture,vUv).rgb;
   c*=contact();
   if(emit>.0){
     vec3 b=.2*glowAt(vUv);
     vec2 off=vec2(1.,0.);
     for(int i=0;i<8;i++){
       b+=.064*glowAt(vUv+pixel*off*5.)+.036*glowAt(vUv+pixel*off*11.);
       off=mat2(.7071,.7071,-.7071,.7071)*off;
     }
     c+=emit*b;
   }
   gl_FragColor=vec4(displayLight(c),1.);
   #include <colorspace_fragment>
 }`;
let resolved=null;
function finishView(cam){
 const w=renderer.domElement.width,h=renderer.domElement.height;
 if(!resolved){
   const hdr=renderer.extensions.has('EXT_color_buffer_float');
   const type=hdr?THREE.HalfFloatType:THREE.UnsignedByteType;
   const rt=new THREE.WebGLRenderTarget(1,1,{type,depthTexture:new THREE.DepthTexture(1,1)});
   const glow=new THREE.WebGLRenderTarget(1,1,{type,depthBuffer:false});
   const u={picture:{value:rt.texture},depthImage:{value:rt.depthTexture},glow:{value:glow.texture},pixel:{value:new THREE.Vector2()},invProj:{value:null},radius:{value:16},emit:{value:.6}};
   const mk=f=>new THREE.ShaderMaterial({uniforms:u,vertexShader:quadV,fragmentShader:f,depthTest:false,depthWrite:false,toneMapped:false});
   const post=mk(finishF),bright=mk(glowF),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),post);
   quad.frustumCulled=false;
   resolved={rt,glow,u,quad,post,bright,eye:new THREE.OrthographicCamera(-1,1,1,-1,0,1)};
 }
 const {rt,glow,u,quad,post,bright,eye}=resolved;
 const samples=phone||w*h>2200000?0:Math.min(renderer.capabilities.maxSamples,4);
 if(rt.samples!==samples){rt.samples=samples;rt.dispose();}
 rt.setSize(w,h);
 u.invProj.value=cam.projectionMatrixInverse;
 u.emit.value=state.light.bloom&&mode!=='plan'?.58:0;
 u.pixel.value.set(1/w,1/h);
 try{
   renderer.setRenderTarget(rt);renderer.render(scene,cam);
   if(u.emit.value){
     glow.setSize(Math.ceil(w/4),Math.ceil(h/4));
     quad.material=bright;
     renderer.setRenderTarget(glow);renderer.render(quad,eye);
   }
   quad.material=post;
   renderer.setRenderTarget(null);renderer.render(quad,eye);
 }finally{renderer.setRenderTarget(null);}
}
