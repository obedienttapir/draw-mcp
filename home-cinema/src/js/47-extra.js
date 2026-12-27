// Recovered layouts in inches. Keep floor coordinates aligned with the cinema model.
const houseNames=['All rooms','Cinema','Bedroom','Furnace','Storage','Laundry','Bathroom','Hall'];
// The bedroom shares the fireplace-side shoulder, not the exterior
// shoulder or either 45° turn. Walk limits, sizes and furniture use this
// same finished face even after a layout import, a slider edit or Undo.
const houseRooms={
  get 0(){return [-155,-257,state.room.width,state.room.depth];},
  get 1(){return [0,0,state.room.width,state.room.depth];},
  get 2(){return [-155,0,-6,state.room.fireWall];},
  3:[37,-234,153,-130],4:[142,-216,228,0],
  5:[laundry.end,-laundry.far,laundry.side,-laundry.near],
  6:[-155,-257,-47,-125],7:[-155,-121,25,0]
};
let roomKey=2,shot='room',house,houseCuts,houseInterior,houseLeaves,studyDetails;

const roomColors={pearl:'#faf6ed',ivory:'#e8decd',moss:'#606346',indigo:'#384e64',cedar:'#994e38',clay:'#b97352',sage:'#758881',sand:'#bd9e7b',charcoal:'#42444a',blue:'#516579'};
const woods={walnut:'#704b37',teak:'#a67c57',oak:'#c89e71',ebony:'#382c26'};
const bedSizeMap={twin:[38,75],xl:[38,80],full:[54,75],queen:[60,80],king:[76,80],cal:[72,84]};
const opts=(key,label,obj)=>[key,label,Object.keys(obj).map(k=>[k,k[0].toUpperCase()+k.slice(1)])];
const finish=opts('wood','Wood',woods),tex=(key,title)=>opts(key,title,roomColors),yesNo=(key,title)=>[key,title,[['yes','Yes'],['no','No']]];
const defRoom=(label,defaults,params=[],options=[],note='Bedroom furniture')=>({label,defaults,params,options,note});
const standardDims=[['w','Width',24,76],['d','Depth',14,30],['h','Height',26,48]];
// The Brick's dimension sheet gives the outside envelope, body depth and
// chaise length. The split between the loveseat and chaise is estimated.
const BRICK=Object.freeze({width:127,depth:96,height:34,body:37,chaise:65,split:88,arm:6});
const roomTypes={
 bedFrame:defRoom('Bed',{size:'queen',wood:'walnut',linen:'pearl',accent:'moss',throw:'moss',height:59,top:24,board:'scallop'},[['height','Headboard',36,64],['top','Mattress height',18,29]],[['size','Mattress',[['twin','Twin'],['xl','Twin XL'],['full','Double'],['queen','Queen'],['king','King'],['cal','Cal. king']]],['board','Headboard',[['scallop','Channel arch'],['padded','Upholstered'],['solid','Wood'],['none','None']]],finish,tex('accent','Upholstery'),tex('linen','Bedding'),tex('throw','Throw')]),
 workDesk:defRoom('Bedroom work desk',{w:54,d:24,h:30,wood:'walnut',built:'yes',monitor:25,display:'monitor',sconces:'on'},[['w','Width',36,72],['d','Depth',18,32],['h','Height',28,35],['monitor','Monitor size',21,32]],[finish,yesNo('built','Fitted desk'),['display','Desktop',[['monitor','Monitor'],['off','Desk only']]],['sconces','Lights',[['on','On'],['off','Off']]]]),
 roomWardrobe:defRoom('Wardrobe',{w:34,d:24,h:102,wood:'walnut',front:'fluted'},[['w','Width',26,72],['d','Depth',18,30],['h','Height',64,106]],[finish,['front','Doors',[['fluted','Fluted'],['plain','Plain']]]]),
 bedroomCabinet:defRoom('Bedroom cabinet',{w:34,d:18,h:33,wood:'walnut',mirror:'on',drawers:'3',decor:'styled'},standardDims,[finish,['mirror','Mirror',[['on','Round'],['off','None']]],['drawers','Drawers',[['2','Two'],['3','Three'],['4','Four']]],['decor','Decor',[['styled','Vase and books'],['off','Clear']]]]),
 bedside:defRoom('Nightstand',{w:22,d:17,h:25,wood:'walnut',built:'yes'},[['w','Width',12,30],['d','Depth',12,26],['h','Height',16,32]],[finish,yesNo('built','Floating with sconce')]),
 bedsideLight:defRoom('Table lamp',{w:10,h:17,base:23,shade:'ivory'},[['w','Diameter',6,14],['h','Height',10,30],['base','Base elevation',0,40]],[tex('shade','Shade')]),
 wovenMat:defRoom('Bedroom rug',{w:108,d:84,tone:'clay',trim:'ivory'},[['w','Width',32,140],['d','Depth',36,140]],[tex('tone','Pattern'),tex('trim','Trim')]),
 taskChair:defRoom('Rolling office chair',{seat:18,tone:'moss',arms:'off'},[['seat','Seat height',16,22]],[tex('tone','Seat fabric'),['arms','Arms',[['on','With arms'],['off','Armless']]]]),
 ashcroft:defRoom('Ashcroft writing desk',{wood:'walnut',display:'monitor',monitor:27},[['monitor','Screen size',20,34]],[finish,['display','Screen',[['monitor','Monitor'],['off','Off']]]],'Costco · 60″ × 28″'),
 enval:defRoom('The Brick · ENVAL',{color:'almond',layout:'sofa'},[],[['color','Fabric',[['almond','Almond'],['fog','Fog']]],['layout','Layout',[['sofa','Sofa'],['bed','Sleeper']]]],'U-shaped sleeper · 127″ × 96″ × 34″'),
 zigane:defRoom('Meubles RD 915677',{color:'olive',recline:'closed',head:12},[['head','Headrest tilt',0,28]],[['color','Fabric',[['olive','Olive'],['grey','Grey']]],['recline','Right seat',[['closed','Upright'],['full','Reclined']]]],'Power recliner · 105″ × 90″')
};
Object.assign(CATALOG,roomTypes);
function houseSize(k,p){
 if(k==='bedFrame'){const [a,b]=bedSizeMap[p.size]||bedSizeMap.queen;return [a+4,b+(p.board==='scallop'?5:7)];}
 return ({enval:[BRICK.width,BRICK.depth],zigane:[105,90],ashcroft:[60,28],taskChair:[27,27],bedsideLight:[p.w,p.w]})[k]||[p.w,p.d];
}
const bedroomPalettes=[['Olive & walnut','walnut','moss','moss','clay'],['Ink & oak','oak','indigo','sand','blue'],['Clay & linen','teak','cedar','sand','sand']];
function bedroomPieces(type=0,palette=0,out=false){
 const [,wood,accent,cover,tone]=bedroomPalettes[palette],a=[],north=houseRooms[2][3];
 // Keep the fitted pieces at their wall offsets when the shared wall moves.
 function add(id,k,x,y,rot,params={}){
  const p={...roomTypes[k].defaults,...params},[w,d]=houseSize(k,p);
  const half=(rot%180?w:d)/2;
  a.push({id,type:k,x:x-155,y:clamp(y,half,north-half),rot,p});
 }
 if(!type){
 add('bedroom-rug','wovenMat',90,north-61,180,{tone});
 add('bedroom-bed','bedFrame',90,north-43.5,180,{wood,accent,throw:cover});
 add('nightstand1','bedside',135,north-9.5,180,{wood});
 add('bedroom-desk','workDesk',28,north-13,180,{wood});
 add('bedroom-chair','taskChair',18,north-22.5-(out?19:0),0,{tone:accent});
 add('bedroom-cabinet','bedroomCabinet',10,52,270,{wood});
 add('bedroom-wardrobe','roomWardrobe',13,18,270,{wood});
 }else{
 const n=type===2,q=type===3,f=n?180:90;
 add('bedroom-rug','wovenMat',n?89:93,n?north-56:north/2,f,{w:n?91:98,d:n?78:80,tone:'sand'});
 add('bedroom-bed','bedFrame',n?89:104.5,n?north-44.5:north/2,f,{wood:'oak',height:44,linen:'ivory',throw:'sage',board:'padded',accent:'ivory'});
 for(const t of [-1,1]){
  add('nightstand'+t,'bedside',n?89+t*43:140.5,n?north-8.5:north/2+t*43,f,{built:'no',w:16,d:15,h:23});
  add('bedlamp'+t,'bedsideLight',n?89+t*43:141,n?north-8:north/2+t*43,f);
 }
 add('bedroom-desk','workDesk',q?20:11,q?north-11:north-31,q?180:270,{wood:'oak',w:q?38:54,d:20,built:'no'});
 const shift=18.5+(out?19:0);
 add('bedroom-chair','taskChair',q?20:shift,q?north-shift:north-31,q?0:90,{tone:'charcoal',arms:'on'});
 add('bedroom-cabinet','bedroomCabinet',10,q?36:32,270,{w:54,wood:'oak',mirror:'off'});
 }
 return a;
}
function storageSections(){
  return [[142,-121,228,0],[157,-216,228,-121]];
}
function setCinemaSectional(type){
 const part={id:'sectional',type,rot:0,p:{},...(type==='enval'?{x:158,y:55}:{x:153.5,y:52})};
 const existing=state.items.find(it=>it.id===part.id);
 if(existing)return Object.assign(existing,part);
 state.items.push(part);
 return part;
}
function setupHouse(starter=false){
 if(state.basementFurnished)return;
 // Legacy multi-room imports may predate the setup flag. Do not superimpose
 // the starter bedroom and office on the owner's existing furniture.
 if(pendingNorthRepair && state.items.some(it=>it.type==='bedFrame' && it.x<0 && it.y>0)){
   state.basementFurnished=true;
   return;
 }
 state.basementFurnished=true;state.officeRevision=2;state.room.westRun=20;
 state.items.push(...bedroomPieces(),{id:'office',type:'ashcroft',x:-140,y:-62,rot:270,p:{}},{id:'office-chair',type:'taskChair',x:-103,y:-68,rot:104,p:{tone:'charcoal',arms:'on'}});
 if(starter){
   state.items=state.items.filter(i=>i.id!=='ottoman');
   setCinemaSectional('enval');
 }
}
function houseTools(group){
 const mat=(color,metalness=0)=>cached('hc'+color+metalness,()=>new THREE.MeshStandardMaterial({color,metalness,roughness:metalness?.38:.76}));
 const box=(m,x,y,z,w,h,d,r=0)=>meshAt(r?rbox(w,h,d,r,phone?1:2):new THREE.BoxGeometry(w,h,d),m,x,y,z,group);
 const cyl=(m,x,y,z,a,h,b=a)=>meshAt(new THREE.CylinderGeometry(a,b,h,24),m,x,y,z,group);
 const disc=(m,x,y,z,a,h)=>{let o=cyl(m,x,y,z,a,h);o.rotation.x=Math.PI/2;return o};
 const ball=(m,x,y,z,a,b,c)=>{let o=meshAt(new THREE.SphereGeometry(1,16,10),m,x,y,z,group);o.scale.set(a,b,c);return o};
 const brass=mat('#b89058',.61),black=mat('#232526'),white=mat('#f4efe4'),cream=mat('#dfcfb5'),glow=cached('house-opal',()=>new THREE.MeshBasicMaterial({color:'#ffdfa8'}));
 function books(x,y,z){
 for(let i=0;i<3;i++)box([black,white,mat('#aa603a')][i],x,y+.51+i*1.02,z,9.3-.5*i,1,6.3,.09).rotation.y=.11*(i-1);}
 function plant(x,y,z,s){
 const vase=meshAt(new THREE.LatheGeometry([[0,0],[2.7,0],[3.6,3],[3.2,6],[1.4,8],[1.5,9],[1.17,9],[1,7]].map(([u,v])=>new THREE.Vector2(u*s,v*s)),24),white,x,y,z,group);
 for(let i=0;i<5;i++){
 let u=Math.cos(i*2.4)*s*7,v=Math.sin(i*2.4)*s*5,t=(16+6*Math.sin(i*3.6))*s;
 strut(group,mat('#53402b'),[x,y+s*7,z],[x+u,y+t,z+v],.07);
 for(let j=0;j<6;j++){
 let b=.42+j*.115,k=j%2?1:-1;
 ball(mat(j%2?'#535a31':'#838758'),x+u*b+k*s*.75,y+7*s+(t-7*s)*b,z+v*b,.85*s,1.9*s,.38*s).rotation.z=-k*.84;
 }}}
 return {mat,box,cyl,disc,ball,brass,black,white,cream,glow,books,plant};
}
function bedroomObject(p,it){
 const group=new THREE.Group(),k=it.type,[w,d]=houseSize(k,p),H=p.h,W=w/2,D=d/2;
 const {mat,box,cyl,disc,ball,brass,black,white,cream,glow,books,plant}=houseTools(group);
 const timber=woodMat(woods[p.wood]||woods.walnut),dark=mat('#3b291e'),cloth=k=>coverMat('linen',roomColors[k]||'#eee3d2');
 function drawers(x,y,z,width,height,count){
 box(dark,x,y,z-.65,width,height,1.1);
 for(let j=0;j<count;j++){let q=height/count,t=y-height/2+q*(j+.5);box(timber,x,t,z,width-.22,q-.21,.78,.1);box(brass,x,t+q*.16,z+.75,Math.min(width*.5,10),.33,.86,.11);}
 }
 function sconce(x){
 box(timber,0,26,-D+.66,w,52,1.32,.5);
 for(let i=-10;i<=10;i++)box(timber,x+i*.77,(51+H)/2,-D+1.39,.59,51-H,.59,.25);
 if(p.sconces==='off')return;
 disc(brass,x,43,-D+2.05,3.12,.9);disc(dark,x,43,-D+3,.52,2);
 cyl(glow,x,43,-D+4.4,1.71,11.5);
 for(let s of [-1,1])cyl(brass,x,43+6*s,-D+4.4,1.77,.68);
 }
 if(k==='bedFrame'){
 const t=p.top,h=p.height;
 box(dark,0,5,0,w-7,9,d-6,1);box(timber,0,t-13,0,w-.3,Math.max(4,t-15),d-.2,1.2);
 if(p.board!=='none'){
 const arch=p.board==='scallop',r=arch?11:2;
 const a=new THREE.Shape();a.moveTo(-W,0);a.lineTo(W,0);a.lineTo(W,h-r);a.quadraticCurveTo(W,h,W-r,h);a.lineTo(-W+r,h);a.quadraticCurveTo(-W,h,-W,h-r);a.closePath();
 meshAt(new THREE.ExtrudeGeometry(a,{depth:1.6,bevelEnabled:false}),timber,0,0,-D,group);
 if(p.board!=='solid'){
 const n=arch?Math.round(w/4.2):3,z=(w-2.2)/n;
 for(let i=0;i<n;i++){const x=z*(i-(n-1)/2),e=Math.max(0,Math.abs(x)+z/2-W+r+1.1),ht=h-1-r+Math.sqrt(Math.max(0,r*r-e*e));box(cloth(p.accent),x,ht/2,-D+1.95,z+.07,ht,2.4,1.12);}
 }}
 box(white,0,t-5.2,1,w-4,10,d-5,2.7);
 function pillow(m,x,y,z,a,b,c,tilt,seed){
 const geo=rbox(a,b,c,Math.min(b,c)*.47,4),v=geo.attributes.position;
 for(let j=0;j<v.count;j++){
 let u=v.getX(j)/(a/2),f=v.getY(j)/(b/2);
 v.setZ(j,v.getZ(j)*(1.2-.23*u*u-.19*f*f)+.24*Math.sin(14*f+seed)*u**6);v.setY(j,v.getY(j)+.34*Math.cos(4*u+seed));
 }geo.computeVertexNormals();meshAt(geo,m,x,y,z,group).rotation.x=tilt;
 }
 let n=w<48?1:2;
 for(let i=0;i<n;i++){const j=i-(n-1)/2;pillow(cloth(p.linen),j*(w-4)/n,t+9,-D+10,(w-4)/n-.2,21,7.7,-.26,i);pillow(cloth('ivory'),j*(w-9)/n,t+7,-D+17,(w-9)/n-.25,16.8,7,-.27,2+i);}
 pillow(mat('#b06035'),0,t+5.2,-D+23.2,Math.min(32,w-7),10.2,6.9,-.18,3);

 function drape(m,start,len,lift,fall){
 const g=new THREE.PlaneGeometry(1,1,64,40),v=g.attributes.position;
 for(let j=0;j<v.count;j++){
 const a=2*v.getX(j),b=.5-v.getY(j),u=Math.abs(a),e=Math.max(0,(u-.91)/.09),f=fall?Math.max(0,(b-.92)/.08):0;
 const x=Math.sign(a)*((W-2.3)*Math.min(1,u/.91)+2.16*Math.sin(Math.min(1,1.55*e)*1.57));
 v.setXYZ(j,x,t+1.85+lift+.34*Math.sin(14*a+b*4)+.13*Math.cos(42*a+b*7)+.21*Math.cos(b*16)-.91*a*a-(8+lift)*e*e-6*f*f+4*e*f,start+len*Math.min(1,b/(fall?.94:1))+.38*Math.cos(a*7));
 }g.computeVertexNormals();meshAt(g,m,0,0,0,group);
 }
 drape(cloth(p.linen),-D+16,d-16.3,0,true);drape(cloth(p.linen),-D+22,8,.77,false);
 box(cloth(p.linen),0,t+2,-D+30,w-2,1.6,2,.7);
 drape(cloth(p.throw),D-31,21,1.45,false);

 }else if(k==='workDesk'||k==='ashcroft'){
 const ash=k==='ashcroft',built=p.built==='yes',h=ash?30.2:H,x=built?-10:0;
 box(timber,0,h-.78,0,w,1.56,d,.55);
 if(built){
 const X=W-9;sconce(X);
 box(timber,X,14,0,17,28,d-2,.36);drawers(X,16,D-.82,17,h-6,3);
 box(cream,X,h+.16,0,16.54,.32,d-.7,.12);books(X,h+.32,3);
 box(timber,-W+.69,h/2,0,1.37,h-1,d-.3,.23);
 const a=Math.min(43,w-10),cx=-W+a/2;
 box(dark,cx,76,-D+.35,a,34,.66);
 for(let side of [-1,1])box(timber,cx+side*(a/2-.5),70,-D+5.5,1,19,11,.19);
 box(timber,cx,60,-D+5.4,a,1.6,10.8,.33);
 for(let i=0;i<3;i++)box(timber,-W+(i+.5)*a/3,86,-D+5.5,a/3-.15,15.4,11,.11);
 if(p.sconces!=='off')for(const y of [59.1,78.15])box(glow,cx,y,-D+9,a-2,.16,.6);
 plant(-W+a*.77,60.8,-D+5,.62);
 for(let i=0;i<7;i++){
 const b=7+2*Math.sin(i*5);box([white,cream,brass,dark][i%4],-W+4+i*1.29,60.8+b/2,-D+6,1.22,b,5.5,.07);
 }cyl(brass,cx,64,-D+6,2.2,6,2.75);
 }else{
 for(const s of [-1,1]){
 const x=s*(W-2.6);for(const j of [-1,1])box(ash?black:timber,x,h/2,j*(D-2.7),2.5,h-1,2.5,.3);
 box(ash?black:timber,x,4,0,2,1.6,d-4);
 if(ash)for(let a of [-1,1])strut(group,black,[x,4,a*11],[x,25,-a*11],.67);
 }
 box(ash?black:timber,0,h-3,ash?0:-D+2,w-2,4,ash?d-4:2,.33);
 }
 if(p.display!=='off'){
 const width=Math.min(w-(built?21:4),p.monitor*.872),height=width*9/16,y=h+4.5+height/2,z=-D+6.6;
 box(black,x,h+.25,z,9,.5,6,.2);box(black,x,h+5,z-1,1.25,10,1);
 box(black,x,y,z,width+.9,height+.9,1.12,.34);
 const img=cached('desktopLandscape',()=>new THREE.MeshBasicMaterial({map:artTexture('landscape',16/9,13),toneMapped:false}));
 meshAt(new THREE.PlaneGeometry(width,height),img,x,y,z+.58,group);
 box(dark,x,h+.06,D-6,24,.12,10,.05);box(cream,x-2,h+.37,D-6,14.5,.57,5,.2);
 for(let j=-2;j<=2;j++)box(white,x-2,h+.75,D-6+j*.93,13.9,.13,.75);box(white,x+9,h+.64,D-5,2.4,1.1,4,.55);
 }
 }else if(k==='taskChair'){
 for(let j=0;j<5;j++){
 const a=j*Math.PI*2/5,x=11.8*Math.cos(a),z=11.8*Math.sin(a);
 strut(group,black,[0,5,0],[x,2.7,z],1,.68);
 for(let s of [-1,1])disc(black,x,1.25,z+s*.62,1.25,.8);
 }cyl(black,0,7,0,1.32,10);cyl(mat('#989697',.7),0,13,0,.81,6);
 box(black,0,p.seat-3,0,19,1.6,18,.7);box(cloth(p.tone),0,p.seat-1,0,20.5,3,19,1.48);
 const mesh=cached('chairmesh',()=>{const cv=mkCanvas(12,12),g=cv.getContext('2d');g.fillStyle='#252626';g.fillRect(0,0,12,12);g.fillStyle="#595953";g.fillRect(1,2,8,8);return new THREE.MeshStandardMaterial({map:canvasTex(cv,true,[58,62]),transparent:true,opacity:.85,roughness:1,side:THREE.DoubleSide})});
 box(mesh,0,p.seat+10,-9.7,19.5,20,1.1,.5).rotation.x=-.13;
 for(const a of [-1,1]){
 box(black,a*9.4,p.seat+10,-9.7,.87,21,1.22,.42).rotation.x=-.13;
 box(black,0,p.seat+10+a*10,-9.7-a*1.3,19.6,1,1.28,.43);
 if(p.arms==='on'){box(black,a*11.1,p.seat+2,0,1.2,10,2);box(black,a*11.1,p.seat+7,0,2.9,1.4,10,.62);}
 }strut(group,black,[0,p.seat-3,0],[0,p.seat+7,-10],1.3);
 }else if(k==='roomWardrobe'){
 box(dark,0,H/2,-.65,w-.6,H,d-1.3);
 for(const s of [-1,1]){
 box(timber,s*w/4,H-10,D-.75,W-.17,19.85,1.47,.14);box(timber,s*w/4,(H-17)/2,D-1.1,W-.22,H-23.2,1.43,.16);
 if(p.front==='fluted')for(let i=0;i<Math.floor(W/.85);i++)box(timber,s*(i*.85+.46),(H-17)/2,D-.4,.61,H-23.5,.78,.26);
 box(brass,1.5*s,H*.42,D+.21,.54,28,.58,.19);}
 }else if(k==='bedroomCabinet'||k==='bedside'){
 const cabinet=k==='bedroomCabinet',b=p.built==='yes',height=b?8:H-3,o=cabinet?w*.35:0;
 if(b)sconce(0);
 box(timber,0,H-1-height/2,-.69,w-.5,height,d-1.4,.36);
 box(stoneTop(),0,H-.58,0,w,1.15,d,.43);
 function stoneTop(){return b||cabinet?cream:timber;}
 drawers(o/2,H-1-height/2,D-.8,w-o-.5,height-.25,+(p.drawers||1));
 if(cabinet){box(timber,-W+o/2,H-1-height/2,D-.81,o-.3,height-.21,.94,.17);box(brass,-W+o-1.65,H/2,D-.2,.4,6,.51);}
 if(p.mirror==='on'){const R=Math.min(14,W-1),y=H+R+7;disc(brass,0,y,-D+.7,R,.9);disc(mat('#b5b6a9',.54),0,y,-D+1.2,R-.65,.14);}
 if(b||p.decor==='styled'){plant((b?.22:-.26)*w,H,0,b?.48:.84);books((b?-.21:.19)*w,H,1);}
 }else if(k==='bedsideLight'){
 cyl(brass,0,p.base+.5,0,w*.3,1);cyl(brass,0,p.base+H*.4,0,.42,H*.7);cyl(cloth(p.shade),0,p.base+H*.78,0,w*.42,H*.43,w*.5);
 }else if(k==='wovenMat'){
 box(cloth(p.trim),0,.135,0,w,.27,d,.13);
 box(rugMat(roomColors[p.tone],'vintage',roomColors[p.trim]),0,.29,0,w-2,.15,d-2);
 }
 return {group,w,d,shadows:['wovenMat','bedsideLight'].includes(k)?[]:[[0,0,w-1,d-1]],top:H};
}
for(const k in roomTypes)FACTORIES[k]=bedroomObject;
