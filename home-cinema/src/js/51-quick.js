// All display settings share a forward shader for solids, mapped finishes, glass
// and self-lit screens. The full materials stay on the model between draws for
// picking and GLB export. There are no per-light variants.
const QV=`
 varying vec3 WP, N, T;
 varying vec2 UV;
 uniform vec4 base;
 uniform vec2 repeatMap;
 void main(){
   vec4 p=vec4(position,1.);
   vec3 n=normal;
   T=base.rgb;
   #ifdef USE_INSTANCING
    p=instanceMatrix*p;
    mat3 a=mat3(instanceMatrix);
    n=a*(n/vec3(dot(a[0],a[0]),dot(a[1],a[1]),dot(a[2],a[2])));
   #endif
   #ifdef USE_INSTANCING_COLOR
    T*=instanceColor;
   #endif
   WP=(modelMatrix*p).xyz;
   N=normalize((normalMatrix*n)*mat3(viewMatrix));
   UV=uv*repeatMap;
   gl_Position=projectionMatrix*modelViewMatrix*p;
 }
`;

// In linear colour throughout. Fit the shoulder to the bright ceramic and the
// LED channels, retaining contrast in dark paint and the weave on the couch.
const qTone=`
 vec3 displayLight(vec3 c){
  c=max(c,vec3(0.));
  return clamp(c*(1.15+1.81*c)/(1.+c*(1.06+1.76*c)),0.,1.);
 }
`;
const QF=`
 varying vec3 WP,N,T;
 varying vec2 UV;
 uniform sampler2D img,grain;
 uniform vec4 base,surface,lit,detail,bay,shell,screen,lamp;
 uniform vec3 emission,fleurPower;
 uniform vec2 grainRepeat;
 uniform float strength,resolve,shadowStep;
 uniform sampler2D overhead;
 uniform mat4 shadowView;
 // Filter the depth comparisons instead of blurring the whole scene. A
 // grazing surface receives less overhead light and needs a larger bias.
 float castShade(vec3 n){
   vec3 p=(shadowView*vec4(WP,1.)).xyz*.5+.5;
   if(any(lessThan(p,vec3(.001)))||any(greaterThan(p,vec3(.999))))return 0.;
   float z=p.z-.006-.011*(1.-abs(n.y));
   float shade=0.;
   for(int i=0;i<8;i++){
     float a=float(i)*2.39996;
     vec2 delta=vec2(cos(a),sin(a))*sqrt(float(i)+.5)*shadowStep;
     shade+=step(texture2D(overhead,p.xy+delta).x,z);
   }
   return shade*.125;
 }
 ${qTone}
 float point(vec3 p,vec3 n,float power){
   float d2=max(dot(p,p),.01);
   float inv=inversesqrt(d2);
   return power*max(dot(n,p)*inv,0.)*smoothstep(.46,.90,p.y*inv)/(100.+d2);
 }
 float strip(float d,float below){
   return (55./(16.+d*d+below*below)+.24/(1.+abs(below)*.05))*smoothstep(-1.2,.3,below);
 }
 void main(){
   vec4 mapCol=texture2D(img,UV);
   float opacity=mapCol.a*base.a;
   vec3 col=mapCol.rgb*T;
   if(surface.w<.5){
     vec3 n=normalize(N);
     if(!gl_FrontFacing)n=-n;
     vec3 v=normalize(cameraPosition-WP);
     if(surface.z>.0 && resolve>.5){
       float t=texture2D(grain,UV*grainRepeat).r;
       vec3 dx=dFdx(WP),dy=dFdy(WP);
       vec3 r1=cross(dy,n),r2=cross(n,dx);
       float det=dot(dx,r1);
       vec3 grad=(dFdx(t)*r1+dFdy(t)*r2)*sign(det)/max(1.e-5,abs(det));
       n=normalize(n-surface.z*grad/(1.+length(grad)));
       col*=1.+surface.z*.48*(t-.5);
     }
     vec3 warm=vec3(1.,.766,.519), amber=vec3(1.,.54,.216);
     float sky=.58+.31*n.y+.11*dot(n,vec3(.65,0.,.75));
     vec3 light, l;
     float x=WP.x, y=-WP.z, h=WP.y;
     float vd=clamp(dot(n,v),0.,1.);
     float metallic=surface.x, gloss=1.-surface.y;
     if(x>=-.45 && (y>=-.2 || (x>=44.9 && y>=-86.))){
       // Same recessed fixture spacing as buildLights, in inches.
       float x0=shell.z+22., x1=screen.w-22.;
       vec3 a=vec3(x0-x,shell.y-h-.5,y-bay.w*.24);
       vec3 b=vec3((x0+x1)*.5-x,a.y,a.z), c=vec3(x1-x,a.y,a.z);
       float s=point(a,n,5000.)+point(b,n,5000.)+point(c,n,5000.);
       a.z-=bay.w*.5;b.z=a.z;c.z=a.z;
       s+=point(a,n,5000.)+point(b,n,5000.)+point(c,n,5000.);
       if(x<shell.z+26. && shell.z>12.){
         a=vec3(shell.z*.5+4.-x,shell.w-h-.5,y-detail.z);
         s+=point(a+vec3(0.,0.,34.),n,5200.)+point(a-vec3(0.,0.,34.),n,5200.);
       }
       if(y>bay.w-50. && screen.z>.5){
         a=vec3(screen.x-x,shell.y-h-.55,y-bay.z+screen.y+7.);
         s+=point(a-vec3(24.,0.,0.),n,4900.)+point(a+vec3(24.,0.,0.),n,4900.);
       }
       if(y<36.)s+=point(vec3(58.-x,shell.w-h,y+20.),n,4400.)+point(vec3(113.-x,shell.y-h,y+83.),n,5600.);
       l=normalize(vec3(screen.x-x,shell.y-h+.1,y-bay.w*.55));
       light=vec3(.94,.89,.86)*(.011+.020*sky+(lit.x*.65+.060*lit.y+.034*lit.z)*(.47+sky*.64));
       light+=warm*(s*lit.x);
       // Five segments of cove, including the two 45-degree facets.
       float wall=min(x-bay.x,bay.y-x), back=bay.z-y;
       // The TV is centred on the flat wall. The two 45° cuts differ by the offset of its centre.
       float cut=x<screen.x ? lamp.w : lamp.w+bay.x+bay.y-2.*screen.x;
       float dist=min(min(wall,back),.707107*(wall+back-cut));
       float rim=length(vec2(dist-1.2,min(y-bay.w,0.)));
       float under=shell.x-.3-h;
       float spill=strip(rim,under)*smoothstep(-3.,1.,wall)/(1.+rim*rim*.002);
       float edge=length(vec2(x-shell.z+1.2,max(max(-y,y-lamp.z),0.)));
       if(shell.z>1.)spill+=strip(edge,shell.w-.3-h)/(1.+edge*edge*.005);
       float slot=length(vec2(x-1.3,min(abs(y-.9),abs(lamp.z-.9-y))));
       spill+=95./(58.+slot*slot);
       light+=lit.y*amber*(.095+spill*1.09);
       vec3 u=vec3(lamp.x-x,57.-h,y-lamp.y);
       light+=lit.z*vec3(1.,.64,.32)*1650./(515.+dot(u,u))*(.18+.82*max(dot(n,normalize(u)),0.));
       vec3 f=vec3(3.-x,40.-h,y-detail.z);
       light+=vec3(1.,.275,.065)*detail.y*930./(280.+dot(f,f));
       float tvFall=back*back+pow(max(abs(x-screen.x)-32.,0.),2.)+.5*(h-43.)*(h-43.);
       light+=vec3(.48,.65,1.)*(detail.x*1800./(1600.+tvFall)+detail.w*390./(100.+tvFall));
       // Rolling off near the alcove plinth keeps the return edges legible.
       if(y>bay.w && wall>=-.1)light*=1.-.23*(1.-smoothstep(0.,8.,dist))*max(0.,n.y);
       if(lit.w>.5)light+=vec3(.23,.22,.2);
     } else {
       vec2 center;
       if(y>0.) center=vec2(-83.,-65.);
       else if(y> -123.) center=vec2(x>138.?179.:-54.,63.);
       else if(x< -45.)center=vec2(-98.,189.);
       else if(x<35.)center=vec2(-5.,186.);
       else center=vec2(x<155.?95.:194.,184.);
       vec3 u=vec3(center.x-x,shell.y-h,center.y+y);
       l=normalize(u);
       float direct=7500./(2200.+dot(u,u))*(.12+.88*max(dot(n,l),0.));
       light=vec3(.89,.925,1.)*(.164+.305*sky)+vec3(1.,.874,.72)*direct;
       if(y>0.) {
         vec3 w=vec3(-153.-x,84.-h,y-70.);
         light+=vec3(.82,.915,1.)*(.12+.88*max(0.,dot(n,normalize(w))))*4900./(1550.+dot(w,w));
       }
       if(y< -122. && x<34.){
         float part=y< -194.?-67.:-43.;
         float d=min(abs(y+257.),min(abs(x+155.),abs(x-part)));
         // Include the recessed surfaces of D in the laundry lighting zone.
         float wallD=${laundry.end.toFixed(2)},backD=${laundry.niche.backX.toFixed(2)};
         bool inNiche=x>=backD-.01 && x<wallD && -y>=${laundry.niche.zMin.toFixed(2)}-.01
           && -y<=${laundry.niche.zMax.toFixed(2)}+.01 && h>=${laundry.niche.sill.toFixed(2)}-.01
           && h<=${(laundry.niche.sill+laundry.niche.height).toFixed(2)}+.01;
         if(x>part || inNiche){
           if(fleurPower.x>.5){
             // The two laundry circuits share the model’s actual spot centres.
             // Warm camera adaptation and a low diffuse bounce at the ceiling.
             float energy=0.,best=-1.;
             vec3 delta;
             float value;
             ${fleurSpots.map(({key,x,z})=>`
             delta=vec3(${x.toFixed(2)}-x,${(laundry.ceiling-.31).toFixed(2)}-h,${z.toFixed(2)}+y);
             value=fleurPower.${key==='A'?'z':'y'}/(1350.+dot(delta,delta));
             if(value>best){l=normalize(delta);best=value;}
             energy+=value*(.12+.88*max(dot(n,normalize(delta)),0.)*smoothstep(.1,.93,normalize(delta).y));`).join('')}
             float bounce=(.78*fleurPower.y+.22*fleurPower.z);
             light=vec3(.96,.91,.88)*(.075+(.23+.21*sky)*bounce)+vec3(1.,.81,.61)*energy*1720.;
           }else{
             // Two downlights on the lower ceiling, with soft wall bounce.
             vec3 p=vec3(-16.-x,84.5-h,156.+y),q=p+vec3(0.,0.,66.);
             l=normalize(dot(p,p)<dot(q,q)?p:q);
             float energy=(.2+.8*max(0.,dot(n,normalize(p))))/(1400.+dot(p,p))
                         +(.2+.8*max(0.,dot(n,normalize(q))))/(1400.+dot(q,q));
             light=vec3(.91,.87,.9)*(.16+.26*sky)+vec3(1.,.89,.84)*energy*2550.;
           }
           d=min(min(abs(x-33.),abs(x-part)),min(abs(y+252.5),abs(y+125.)));
           if(inNiche)light*=1.-.34*smoothstep(0.,wallD-backD,wallD-x);
           light*=1.-.16*(1.-smoothstep(0.,9.,abs(h-84.75)))*(1.-abs(n.y));
         }
         light*=1.-.27*max(0.,n.y)*(1.-smoothstep(0.,10.,d));
       }
     }
     float hl=max(dot(n,normalize(l+v)),0.);
     float fres=pow(1.-vd,4.);
     vec3 reflection=reflect(-v,n);
     vec3 room=vec3(.35,.31,.27)+vec3(.69,.67,.62)*smoothstep(-.075,.25,reflection.y);
     bool polished=metallic>.93 && y< -125. && x<34. && x> -10.;
     if(polished){
       // Curved brushed trim picks up a bright ceiling, dark cabinet edges and floor.
       float band=reflection.y+.08*reflection.z;
       room=mix(vec3(.17,.142,.12),vec3(.98,.93,.86),smoothstep(-.33,-.21,band));
       room=mix(room,vec3(.026),smoothstep(-.07,-.04,band));
       room+=vec3(.98)*smoothstep(.06,.13,band)+vec3(2.35)*smoothstep(.89,.97,abs(reflection.z));
     }
     vec3 spec=mix(vec3(.028),col,metallic)*(gloss*gloss*pow(hl,12.+50.*gloss)*2.4+room*(.5*gloss+.77*metallic));
     spec+=vec3(.014+.095*gloss)*fres;
     // Oblique floor reflection and shadow at the base of the wall.
     if(n.y>.4 && h<.4){
       float ambient=y>0. && x>0.?.87:.73;
       if(x<34. && y< -122.)ambient=.93;
       light*=ambient;
       // The open hall shares the same planks as the landing. Feather the
       // two lighting zones across it so there is no artificial floor seam.
       if(h<.08&&y< -30.&&y> -126.&&x<139.){
         float mixFloor=smoothstep(-131.,-113.,y)*(1.-smoothstep(-60.,-32.,y))*smoothstep(-16.,24.,x);
         light=mix(light,vec3(.68,.59,.49),mixFloor);
       }
       if(lit.w>.5 && h<.08 && !(x<34.&&y<=-124.))light=vec3(.90,.80,.675);
     }
     float edge=1.-smoothstep(0.,9.,min(abs(h-shell.y),abs(h-3.)));
     light*=1.-.20*edge*(1.-abs(n.y));
     light*=1.-.24*(1.-smoothstep(0.,14.,h))*(1.-max(0.,n.y));
     float matte=polished ? .10 : 1.-.55*metallic;
     if(shadowStep>0.){
       float energy=y>0.&&x>0.?lit.x:y< -122.&&x<34.&&fleurPower.x>.5?fleurPower.y:.72;
       float shade=castShade(n);
       light*=1.-shade*(.12+.23*clamp(energy,0.,1.))*(.46+.54*max(n.y,0.));
     }
     // Opaque pixels use spare alpha to tell the reflection pass how much
     // light to return. Real opacity is preserved on glass and decals.
     if(resolve>1.5 && opacity==1.){
       float shine=gloss*gloss*(.085+.27*metallic+.27*fres);
       if(h<.45 && n.y>.8)shine=max(shine,.034+.12*fres);
       opacity=1.-clamp(shine,0.,.38);
     }
     col=(col*matte+spec)*light+mapCol.rgb*emission;
     col*=strength;
   }
   gl_FragColor=vec4(resolve>.5?col:displayLight(col),opacity);
   #include <colorspace_fragment>
 }
`;
const qBay=new THREE.Vector4(),qShell=new THREE.Vector4(),qScreen=new THREE.Vector4(),qLamp=new THREE.Vector4();
let qResolve=0;
const shadowStep={value:0};
const whitePixel=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);
whitePixel.needsUpdate=true;
const qFleur=new THREE.Vector3();
const qLit=new THREE.Vector4(),qDetail=new THREE.Vector4(),qBase=new WeakMap(),qList=[];
let qTick=0;
function quickMaterial(m){
 if(!m||!m.isMeshStandardMaterial&&!m.isMeshBasicMaterial)return m;
 let q=qBase.get(m);
 if(!q){
  q=new THREE.ShaderMaterial({
    vertexShader:QV,fragmentShader:QF,toneMapped:false,
    uniforms:{base:{value:new THREE.Vector4()},surface:{value:new THREE.Vector4()},
      overhead:shadowUniform,shadowView:{value:shadowMatrix},shadowStep,
      fleurPower:{value:qFleur},bay:{value:qBay},shell:{value:qShell},screen:{value:qScreen},lamp:{value:qLamp},
      grain:{value:null},grainRepeat:{value:new THREE.Vector2()},resolve:{value:0},img:{value:null},repeatMap:{value:new THREE.Vector2()},lit:{value:qLit},detail:{value:qDetail},
      strength:{value:1},emission:{value:new THREE.Color(0)}}
  });
  qBase.set(m,q);
  m.addEventListener('dispose',()=>{q.dispose();qBase.delete(m)});
 }
 if(q.frameNumber===qTick)return q;
 q.frameNumber=qTick;
 const u=q.uniforms,map=m.map||m.emissiveMap||whitePixel;
 q.transparent=m.transparent;q.visible=m.visible;q.depthWrite=m.depthWrite;q.depthTest=m.depthTest;
 q.blending=m.blending;q.side=m.side;q.forceSinglePass=true;
 q.polygonOffset=m.polygonOffset;q.polygonOffsetFactor=m.polygonOffsetFactor;q.polygonOffsetUnits=m.polygonOffsetUnits;
 u.resolve.value=m.transparent?Math.min(qResolve,1):qResolve;
 u.grain.value=qResolve&&m.bumpScale>.025&&m.bumpMap||whitePixel;
 u.grainRepeat.value.copy(u.grain.value.repeat).divide(map.repeat);
 u.img.value=map;u.repeatMap.value.copy(map.repeat);
 u.base.value.set(m.color.r,m.color.g,m.color.b,m.opacity);
 u.surface.value.set(m.metalness||0,m.roughness??1,m.bumpMap&&m.bumpScale>.025?Math.min(.95,m.bumpScale*1.55):0,m.isMeshBasicMaterial?1:0);
 if(m.emissive)u.emission.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity);
 u.strength.value=renderer.toneMappingExposure/1.05;
 return q;
}
function qSwap(o){
 if(!o.isMesh)return;
 const m=o.material;
 const q=Array.isArray(m)?m.map(quickMaterial):quickMaterial(m);
 if(m!==q){qList.push(o,m);o.material=q;}
}
function quickDraw(cam,still,profile,shadow){
 const L=state.light,r=state.room,G=geom(),lamp=state.items.find(i=>i.type==='floorLamp');
 qBay.set(r.bayLeft,r.bayRight,r.depth,G.mainY);
 qShell.set(r.soffitBottom,r.ceiling,r.beamDepth,r.beamBottom);
 qScreen.set(G.tvX,r.soffitDepth,L.bayPots?1:0,r.width);
 qLamp.set(lamp?.x??-500,lamp?.y??-500,G.westY,G.bay[2][0]-r.bayLeft);
 qResolve=!still?0:profile===profiles.high&&cam.isPerspectiveCamera?2:1;
 shadowStep.value=shadow?1.12/shadow:0;
 flameUniforms.uDirect.value=still&&L.bloom?0:1;
 const levels=fleurLevels();
 qFleur.set(laundryDesign()?.joinery?1:0,levels.task,levels.entry);
 qLit.set(L.pots,L.leds,L.lamp?1:0,mode==='plan'?1:0);
 qDetail.set(L.tv?1:0,L.fire?1:0,state.fireplace.center,L.bias?1:0);
 qTick++;
 try{
   world.traverseVisible(qSwap);
   withLaundryMirror(cam,still,profile,()=>still?finishView(cam,profile):renderer.render(scene,cam));
 }
 finally{
   for(let i=0;i<qList.length;i+=2)qList[i].material=qList[i+1];
   qList.length=0;
 }
}
