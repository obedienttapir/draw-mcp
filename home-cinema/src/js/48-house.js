function buildHouse(){
 house=new THREE.Group();roomGroup.add(house);houseCuts=new THREE.Group();houseInterior=new THREE.Group();house.add(houseCuts,houseInterior);houseLeaves={};
 const {mat,box,disc,ball,cyl,black,brass,cream,white,glow,plant}=houseTools(house);
 const H=state.room.ceiling,W=M.wall,walnut=woodMat('#946647'),pine=woodMat('#c79867'),stone=mat('#c5b8a4'),nickel=mat('#929795',.54);
 function slab(m,l,s,r,n,a,b,g=house){return meshAt(new THREE.BoxGeometry(r-l,b-a,n-s),m,(l+r)/2,(a+b)/2,-(s+n)/2,g)}
 function floor(l,s,r,n,tile=false,ceiling=H){
  const geo=new THREE.ShapeGeometry(shapeFrom(rect(l,s,r,n)));geo.rotateX(-Math.PI/2);
  const obj=meshAt(geo,tile?mat('#ddcfbb'):M.floor,0,0,0,house);obj.userData.floor=true;
  if(tile){
   for(let x=l+12;x<r;x+=12)slab(stone,x-.08,s,x+.08,n,0,.055);
   for(let y=s+24;y<n;y+=24)slab(stone,l,y-.08,r,y+.08,0,.05);
  }
  slab(M.ceiling,l,s,r,n,ceiling,ceiling+1,houseInterior);
 }
 function wall(l,s,r,n,m=W,top=H){
  slab(m,l,s,r,n,0,29);slab(m,l,s,r,n,29,top,houseInterior);slab(CAP_MAT,l,s,r,n,29,29.4,houseCuts);
  if(state.finish.baseboards!==false)slab(white,l-.35,s-.35,r+.35,n+.35,.1,3.5);
 }
 const bedroom=houseRooms[2],north=bedroom[3];
 floor(...bedroom);floor(-155,-121,25,0);
 wetRooms(house,houseInterior,wall,slab,H);
 floor(37,-234,153,-130);floor(157,-216,228,-121,false,66);
 floor(142,-121,228,0,false,66);
 floor(25,-126,45,geom().oy1);floor(-117,-4,-85,0);floor(90,-130,122,-126);
 const doorY=geom().hallY+state.room.closetDoor;floor(138,doorY,142,doorY+26,false,87);
 function windowWall(x,y,facesNorth,thickness){
  const panel=(m,u,v,a,b,t,g=houseInterior)=>facesNorth?slab(m,x+u,y-t,x+v,y+thickness,a,b,g):slab(m,x-thickness,y+u,x+t,y+v,a,b,g);
  panel(W,-28,28,0,29,0,house);panel(CAP_MAT,-28,28,29,29.4,0,houseCuts);
  if(y>0 && state.finish.baseboards!==false)panel(white,-28,28,.1,3.5,.35,house);
  panel(W,-28,28,29,74,0);panel(W,-28,28,98,H,0);
  panel(cached('skywindow',()=>new THREE.MeshBasicMaterial({color:'#e9f1ee'})),-28,28,74,98,0);
  for(const t of [-27,0,27])panel(white,t-.7,t+.7,74,98,.7);
  panel(white,-29,29,73,74.6,2.4);
  for(let i=0;i<4;i++)panel(i%2?stone:cream,-28,28,97-i*2.4,100-i*2.4,1.3+i*.21);
 }
 const back=north+WALL_T;
 wall(-159,-257,-155,-86);windowWall(-155,-58,false,2);wall(-159,-30,-155,37);
 windowWall(-155,65,false,4);wall(-159,93,-155,back);
 wall(-155,north,-107,back);windowWall(-79,north,true,WALL_T);wall(-51,north,0,back);
 // The back of the shared wall must follow the same openings as the cinema.
 let end=0;
 for(const {u0,u1,v0,v1} of fireplaceOpenings().tr){
  const start=Math.max(0,u0),stop=Math.min(north,u1);
  if(stop<=start)continue;
  if(start>end)wall(-6,end,0,start);
  slab(W,-6,start,0,stop,0,29);slab(W,-6,start,0,stop,29,v0,houseInterior);
  if(state.finish.baseboards!==false)slab(white,-6.35,start,-6,stop,.1,3.5);
  if(v1<H)slab(W,-6,start,0,stop,v1,H,houseInterior);
  slab(cream,-5,start,-4,stop,v0,Math.min(v1,H),houseInterior);
  end=stop;
 }
 if(end<north)wall(-6,end,0,north);
 wall(25,-52,45,0);wall(19,-57,27,-49);
 wall(-155,-4,-117,0);wall(-85,-4,25,0);wall(-155,-125,-117,-121);wall(-85,-125,laundry.hinge,-121);wall(laundry.latch,-125,37,-121);

 wall(37,-130,90,-126);wall(122,-130,157,-126);wall(37,-238,157,-234);wall(153,-234,157,-121);
 const storageJamb=geom().hallY+state.room.closetDoor;
 wall(138,-126,157,-121);wall(138,-121,142,storageJamb);wall(138,storageJamb+26,142,0);
 wall(157,-220,232,-216,W,66);wall(228,-216,232,0,W,66);wall(142,-4,228,0,W,66);
 // Full-height entry before the low ceiling under the stairs.
 const low=houseInterior.children.find(o=>o.position.y===66.5 && o.position.z===60.5);
 if(low)low.visible=false;
 slab(W,142,-121,173,-55,86,88,houseInterior);slab(W,173,-121,228,0,66,68,houseInterior);slab(W,142,-55,173,0,66,68,houseInterior);slab(W,172,-121,173,-55,66,86,houseInterior);slab(W,142,-56,173,-55,66,86,houseInterior);
 function door(k,x,y,width=32){
  const g=new THREE.Group();house.add(g);const t=houseTools(g);
  if(k===4)slab(W,x-2,y,x+2,y+width,80,H,houseInterior);else slab(W,x,y-2,x+width,y+2,80,H,houseInterior);
  t.box(white,width/2,40,0,width-.3,79.6,1.4,.18);
  for(let sign of [-1,1]){
   for(let [a,b] of [[20,29],[58,34]])t.box(cream,width/2,a,.73*sign,width-8,b,.16);
   t.box(brass,width-3,36,sign*1.49,3.4,.65,1.8,.25);
  }
  const symbol=new THREE.Group();houseCuts.add(symbol);
  const f=houseTools(symbol);f.box(white,width/2,14.52,0,width-.25,29,1.3,.12);
  for(const sign of [-1,1])f.box(black,width-3,22,1.2*sign,3.45,.66,1.72,.21);
  houseInterior.add(g);batchParts(g);batchParts(symbol);
  houseLeaves[k]=opened=>{g.position.copy(P(x+(k===2&&opened?width:0),y));g.rotation.y=k===4?(opened?0:Math.PI/2):k===2?0:(opened?-Math.PI/2:0);symbol.position.copy(g.position);symbol.rotation.y=g.rotation.y;};
 }
 door(2,-117,-2);door(6,-117,-123);door(3,90,-128);door(4,140,storageJamb,26);
 // Utility room. The water heater and furnace have separate footprints.
 cyl(white,109,31,218,12,61);cyl(nickel,109,61,218,12.2,1.7);cyl(black,109,2,218,12.2,3);
 for(let x of [104,114])cyl(brass,x,70,218,.66,18);
 box(nickel,56,34,184,31,66,34,1);box(stone,56,76,184,30,18,32);
 box(nickel,56,93,184,32,16,38,.7);houseInterior.add(box(nickel,56,93,215,32,16,24,.34));
 for(let z of [12,35,53]){box(mat('#827e73'),56,z,166.7,29,17,.88);box(black,56,z+6,166,6,.9,.6);}
 for(let i=0;i<8;i++)box(black,56,6+i,166,21,.5,.4);
 function shelves(x,y,n,l){
  for(const u of [-7,7])for(const v of [-1,1])box(pine,x+u,l*7,y+v*(n/2-1),1.5,l*14,1.5);
  for(let i=0;i<l;i++)box(pine,x,4+i*14,y,16,1,n);
 }
 shelves(144,181,96,5);shelves(218,159,103,4);shelves(185,203,24,4);
 for(let i=0;i<6;i++)box(i%2?cream:stone,218,10+14*Math.floor(i/3),130+28*(i%3),16,10,23,.8);
 house.add(new THREE.HemisphereLight('#fff9f0','#ad947a',.57));
 for(const [x,y] of [[-79,61],[-79,-66],[-102,-180],[89,-185]]){
  const light=new THREE.PointLight('#fff3df',phone?6600:8500,159,2);light.position.copy(P(x,y,H-10));house.add(light);
  houseInterior.add(cyl(glow,x,H-.4,-y,3,.7));
 }
 for(const g of [house,houseCuts,houseInterior])batchParts(g,true);
}
function houseSync(cam){
 if(!house)return;
 const cut=mode==='plan'||cam.position.y>=state.room.ceiling||
   (cam.position.y>=laundry.ceiling&&onLaundryFloor(cam.position.x,cam.position.z));
 syncLaundry(cut,cam);
 const abbreviated=mode==='orbit'&&cut&&cam.position.z>0;
 FX.stairCut.visible=abbreviated;FX.stairFaces.visible=!abbreviated;
 FX.hallEdges.visible=roomKey===1&&cut;
 // Hide the caps of back-facing, cut-away walls and the LEDs of the hidden ceiling.
 for(const o of roomGroup.children)if(o.material===CAP_MAT)o.visible=mode==='plan'||!cut||o.name==='Alcove · mitered wall cap';
 for(const o of FX.ledMeshes)o.visible=!cut&&state.light.leds>.01;
 house.visible=roomKey!==1||mode==='walk'||!cut;houseCuts.visible=cut;houseInterior.visible=!cut;
 const st=fixturesGroup.getObjectByName('stairs');if(st)st.visible=!(cut&&roomKey===4);
 for(const k in houseLeaves)houseLeaves[k](state.basementDoors?.[k]??(k!=='shower'));
 for(const it of state.items){const o=itemObjects.get(it.id)?.group;if(o)o.visible=!(roomKey===1&&it.x<0&&mode!=='walk')&&!(state.hideBedroom&&it.x<0&&it.y>0);}
}
function houseSofa(p,it){
 const group=new THREE.Group(),g=new THREE.Group(),[w,d]=houseSize(it.type,p),bed=it.type==='enval',full=p.recline==='full';
 group.add(g);g.position.set(-w/2,0,-d/2);
 const tint=({almond:'#e4d6c2',fog:'#a6a1a1',olive:'#626f5c',grey:'#7b7f83'})[p.color]||'#717866';
 const {box,mat,cyl,black,ball}=houseTools(g),m=coverMat(bed?'linen':'tweed',tint),chrome=mat('#858482',.8);
 // Crown the upholstery in both directions. The reclining model has a centre
 // seam on each backrest and two stitched depressions across each seat.
 const cloth=kind=>cached('section-'+tint+kind,()=>{
   const cv=noiseCanvas(256,{base:'#e2e2e2',amp:bed?34:53,seed:36}),ctx=cv.getContext('2d');
   ctx.strokeStyle='rgba(44,34,24,.18)';ctx.lineWidth=.52;
   for(let i=.5;i<256;i+=2){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,256);ctx.stroke();}
   if(!bed){
     const seam=(x,y,u,v)=>{
       ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.lineWidth=2.8;ctx.strokeStyle='#332f221b';ctx.stroke();
       ctx.lineWidth=.8;ctx.strokeStyle='#19171094';ctx.stroke();
     };
     if(kind==='seat'){
       seam(0,128,256,128);
       for(const x of [256/3,512/3]){
         seam(x,0,x,256);
         const hole=ctx.createRadialGradient(x,128,.3,x,128,13);
         hole.addColorStop(0,'#1b180fea');hole.addColorStop(.16,'#19180f7c');hole.addColorStop(1,'#13140e00');
         ctx.fillStyle=hole;ctx.fillRect(x-14,113,28,30);
       }
     }else seam(128,0,128,256);
   }
   return new THREE.MeshStandardMaterial({map:canvasTex(cv),color:new THREE.Color(tint).multiplyScalar(1.35),bumpMap:bed?TEX.linen:TEX.tweed,bumpScale:bed?.31:.45,roughness:.93});
 });
 function cushion(parent,seat,x,y,z,w,h,d,rad){
   const u=w/2,v=h/2,t=d/2,r=Math.min(u,v,t,rad);
   const geo=new THREE.BoxGeometry(w,h,d,24,seat?6:12,seat?20:8),pos=geo.attributes.position;
   for(let i=0;i<pos.count;i++){
     const X=pos.getX(i),Y=pos.getY(i),Z=pos.getZ(i);
     const a=clamp(X,r-u,u-r),b=clamp(Y,r-v,v-r),c=clamp(Z,r-t,t-r);
     const scale=r/Math.max(.0001,Math.hypot(X-a,Y-b,Z-c));
     const px=a+(X-a)*scale,py=b+(Y-b)*scale,pz=c+(Z-c)*scale;
     const fall=Math.max(0,1-(X/u)**2)*Math.max(0,1-(seat?Z/t:Y/v)**2);
     let lift=fall*(seat?.75:1.18);
     if(!bed){
       const groove=Math.abs(Math.abs(X/u)-(seat?1/3:0)),cross=Math.abs(Z/t);
       lift-=.18*Math.exp(-groove*groove*620);
       if(seat)lift-=.18*Math.exp(-cross*cross*650)+.52*Math.exp(-(groove*groove+cross*cross)*52);
     }
     pos.setXYZ(i,px,py+(seat?clamp(py/v,0,1)*lift:0),pz+(seat?0:clamp(pz/t,0,1)*lift));
   }
   geo.computeVertexNormals();
   // Average the duplicated UV-edge normals on all six faces.
   const norm=geo.attributes.normal,sums=new Map(),list=[];
   for(let i=0;i<pos.count;i++){
     const key=Math.round(pos.getX(i)*1000)*2e10+Math.round(pos.getY(i)*1000)*1e5+Math.round(pos.getZ(i)*1000);
     let q=sums.get(key);
     if(!q){q=new THREE.Vector3();sums.set(key,q);}
     q.x+=norm.getX(i);q.y+=norm.getY(i);q.z+=norm.getZ(i);list.push(q);
   }
   list.forEach((q,i)=>{q.normalize();norm.setXYZ(i,q.x,q.y,q.z)});
   return meshAt(geo,cloth(seat?'seat':'back'),x,y,z,parent);
 }
 const shadows=[];
 function block(x,z,a,b){
  const y=bed?1.5:4;
  box(m,x, (y+12)/2,z,a-.1,12-y,b-.1,1.3);shadows.push([x-w/2,z-d/2,a,b]);
  for(const i of [-1,1])for(const j of [-1,1])cyl(bed?black:chrome,x+i*(a/2-2),y/2,z+j*(b/2-2),bed?1.6:.8,y,bed?1.55:.4);
 }
 function pad(x,z,a,b){
  cushion(g,true,x,14.96,z,a-.12,6.32,b-.1,2.18);
 }
 function rear(x,z,a,side=false,relax=false){
  const pivot=new THREE.Group();g.add(pivot);pivot.position.set(x,0,z);pivot.rotation.y=side?Math.PI/2:0;
  const t=houseTools(pivot);
  t.box(m,0,bed?22:23,-1,a-.1,bed?22:21,5,1.6);
  if(bed)cushion(pivot,false,0,25.8,6,a-.25,16.4,7,2.4).rotation.x=-.24;
  else {
   cushion(pivot,false,0,22.9,6,a-.12,11,9,2.8).rotation.x=relax?-.43:-.17;
   cushion(pivot,false,0,33,relax?.8:3.9,a-.13,11.2,8.4,2.6).rotation.x=(p.head-18)*DEG-(relax?.27:0);
  }
 }
 function loop(x,z){
  for(let sign of [-1,1])box(m,x+sign*.62,9.6,z, .45,6,.5,.18).rotation.x=-.24;
  box(m,x,6.8,z+.68,1.6,.54,.55,.21);
 }
 if(bed){
  block(18,18,36,36);pad(21.75,21.75,29,29);rear(21.5,3.5,29);rear(3.5,25,22,true);
  block(18.5,49.5,37,27);block(18.5,79.5,37,33);
  for(let z of [49.5,76.5]){pad(21.75,z,30.5,27);rear(3.5,z,27,true);}
  block(62,18.5,52,37);
  for(const x of [49,75]){pad(x,22,26,30);rear(x,3.5,26);if(p.layout==='bed'){block(x,51,26,28);pad(x,51,26,28);}loop(x,p.layout==='bed'?65.6:37.6);}
  block(107.5,32.5,39,65);rear(104.5,3.5,33);pad(104.2,36,32.4,58);pad(123.7,51,6.6,28);loop(107,65.7);
  box(m,18.5,14.45,93,36.9,26,6,2.5);box(m,124,14.45,18.5,6,26,37,2.5);
  for(const end of [true,false]){
   const top=box(m,end?18.5:124,29,end?93:18.5,end?37:6,6,end?6:37,2.9);
   if(end)top.rotation.z=-.11;else top.rotation.x=.11;
  }
 }else{
  block(19,19,38,38);pad(22,22,32,32);rear(22,3.5,32);rear(3.5,23,30,true);
  block(19,53,38,30);pad(22,53,32,30);rear(3.5,53,30,true);block(19,79,38,22);pad(19,79,38,22);
  for(const x of [53,83]){block(x,19,30,38);pad(x,22,30,32);rear(x,3.5,30,false,x===83&&full);}
  box(m,101.15,14.5,19,6.3,21,37,1.8);
  box(m,101,25,19,8,4.5,37.8,2).rotation.x=.045;
  box(chrome,104.39,19,28,.33,2.7,7,.15);
  for(let z=26;z<31;z+=2)cyl(black,104.62,19,z,.65,.26).rotation.z=Math.PI/2;
  if(full){box(black,83,9.5,46,21,3,19,1);box(m,83,14.1,48,29.7,6.4,21,2.5).rotation.x=.12;}
  else box(m,83,9,38,29.5,10,3,1.3);
 }
 // Check the upholstered surfaces, including the inclined headrest. Feet
 // sit at zero. Preserve the module centres and fit the published envelope.
 group.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(g,true),size=bounds.getSize(new THREE.Vector3()),height=bed?34:38.5;
 const center=bounds.getCenter(new THREE.Vector3());
 g.scale.set(w/size.x,height/size.y,d/size.z);
 g.position.x=(-w/2-center.x)*g.scale.x;
 g.position.z=(-d/2-center.z)*g.scale.z;
 g.position.y=-bounds.min.y*g.scale.y;
 return {group,w,d,top:height,shadows};
}
FACTORIES.enval=FACTORIES.zigane=houseSofa;
