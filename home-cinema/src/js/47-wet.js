// World Z increases away from the hall. The wet-room partition steps at C.
// The bathroom vanity, toilet and glass enclosure stay on their existing axes.
const wetBounds={
 bath:[[-155,-bathStep,-47,-125],[-155,-257,-71,-125]],
 laundry:laundry.rects
};
const recessX=-71, glassZ=219;
// Wall D is shared. Keep the existing pan and sliding panels, and allow
// 1″ backing plus tile behind the niche without obstructing the opening.
const showerChase={
  face:laundry.niche.backX-2,
  start:laundry.niche.zMin-2,end:laundry.niche.zMax+2,
  bottom:laundry.niche.sill-2,top:laundry.niche.sill+laundry.niche.height+2
};
function wetWalk(x,z){
 if(onLaundryFloor(x,z))return !inAppliance(x,z);
 if(x>showerChase.face && z>=showerChase.start && z<=showerChase.end)return false;
 if(!wetBounds.bath.some(b=>insideBox(b,x,-z)))return false;
 if(x> -69&&z>132&&z<184)return false;
 if(x< -127&&z>164&&z<187)return false;
 if(Math.abs(z-glassZ)<2 && (!state.basementDoors?.shower||x> -118))return false;
 return true;
}
function wetTile(){
 return cached('wetPorcelain',()=>{
  const c=mkCanvas(256,512),g=c.getContext('2d'),r=rng(773);
  g.fillStyle='#dbcdbb';g.fillRect(0,0,c.width,c.height);
  for(let x=0;x<256;x+=64){
   const step=x%128?0:64;
   for(let y=-128+step;y<512;y+=128){
    g.fillStyle=css(shade('#ded1c0',(r()-.61)*.098));g.fillRect(x,y,64,128);
    for(let i=0;i<46;i++){
     g.fillStyle=r()>.5?'rgba(118,97,71,0.036)':'rgba(255,247,230,0.062)';
     g.fillRect(x+64*r(),y,1+r()*2,128);
    }
    g.fillStyle='rgba(101,84,66,0.31)';g.fillRect(x,y,1,128);g.fillRect(x,y,64,.9);
   }
  }
  return new THREE.MeshStandardMaterial({map:canvasTex(c,true,[1/48,1/96]),roughness:.48});
 });
}
function wetRooms(house,interior,wall,slab,H){
 const wet=new THREE.Group();wet.name='Bathroom and laundry fittings';house.add(wet);
 const {box,mat,ball,cyl,black,white}=houseTools(wet);
 const ceramic=mat('#f5f3e9'),porcelain=mat('#fffcf6'),alu=mat('#aea8a1',.58),dark=mat('#262624',.46);
 const walnut=woodMat('#74432b'),door=woodMat('#724129');
 // Two independent floor finishes. Thresholds meet the hall planks.
 const bath=[[-155,125],[-155,257],[-71,257],[-71,bathStep],[-47,bathStep],[-47,125]];
 wetSurface(house,bath,wetTile(),.012,'Bathroom · ceramic floor');
 wetSurface(house,[[-117,125],[-85,125],[-85,121],[-117,121]],wetTile(),.012,'Bathroom threshold');
 box(alu,-101,.14,121.3,32,.25,.6);
 wetSurface(interior,bath,M.ceiling,H,'Bathroom ceiling',true);
 wall(-155,-261,-71,-257);
 buildLaundry(house,interior,wall,slab,H);
 const shadow=(x,z,w,d,alpha=.45)=>{
  const m=cached('wetshadow'+alpha,()=>new THREE.MeshBasicMaterial({map:TEX.shadow,transparent:true,depthWrite:false,opacity:alpha}));
  const o=meshAt(new THREE.PlaneGeometry(w,d),m,x,.19,z,house);o.rotation.x=-Math.PI/2;
 };
 function tap(x,y,z,reach,toward,finish=dark){
  cyl(finish,x,y+3.6,z,.54,7.2);cyl(finish,x,y+.23,z,1.02,.45);
  const end=x+toward*reach;
  box(finish,(x+end)/2,y+7.1,z,reach+1,.85,1.1,.37);
  cyl(finish,end,y+6.5,z,.51,1.3);
  box(finish,x,y+4.5,z-1.1,.46,.52,3,.17);
 }
 // Open, recessed basin. Rim, sloping bowl and drain are separate surfaces.
 function basin(x,y,z,w,d,bw,bd,cx,deep,finish){
  const ledge=d/2-bd/2,l=x-w/2,r=x+w/2,s=cx-bw/2,n=cx+bw/2;
  for(const a of [-1,1])box(porcelain,x,y-.72,z+a*(d-ledge)/2,w,1.44,ledge,.16);
  for(const [u,v] of [[l,s],[n,r]])box(porcelain,(u+v)/2,y-.72,z,v-u,1.44,bd+.15,.16);
  const inner=mat('#d1d6d1');
  box(inner,cx,y-deep,z,bw,.4,bd,.18);
  for(const a of [-1,1]){
    box(inner,cx+a*(bw/2-.45),y-deep/2,z,.8,deep,bd,.2).rotation.z=-a*.067;
    box(inner,cx,y-deep/2,z+a*(bd/2-.5),bw,deep,.9,.2).rotation.x=a*.075;
  }
  cyl(finish,cx,y-deep+.27,z,1.03,.2);
 }
 // Room 6. Vanity and mirror on the laundry partition, WC opposite.
 shadow(-58,158,41,69,.64);
 box(dark,-56,2,158,17,4,47);
 box(walnut,-57.3,16.6,158,20.4,25.2,50,.45);
 for(const z of [133.6,182.4])box(walnut,-57.3,31.75,z,20.4,5.8,1.2,.12);
 for(const q of [-1,1])for(let j=0;j<3;j++){
  box(door,-67.78,9.2+j*9.73,158+q*12.3,.85,9.48,24.2,.14);
  box(dark,-68.36,11.65+j*9.73,158+q*12.3,.6,.4,8.7,.14);
 }
 basin(-58,35.8,158,22,51.8,12.9,21.5,-59.7,4.8,alu);
 tap(-50.6,35.8,158,6,-1);
 box(dark,-47.8,57.5,158,1.2,36.2,42,.42);
 box(mat('#9eb3b1',.21),-48.49,57.5,158,.28,35.1,40.9,.12);
 shadow(-140.2,175,38,31,.78);
 box(ceramic,-150.1,16,175,8.7,31.6,18.8,1.45);
 box(porcelain,-150.1,32.2,175,9.1,1.37,19.1,.65);
 cyl(alu,-150,33,175,.73,.19);
 ball(ceramic,-141,6.5,175,8.5,7.2,6.4);
 ball(ceramic,-138.3,11.9,175,10.9,6.7,8.4);
 ball(white,-137.5,16.9,175,10.86,1.2,8.45);
 ball(porcelain,-137.5,17.85,175,10.83,.97,8.42);
 box(mat('#ede1cd'),-109,.29,205,36,.44,17,.22);
 // 84-inch shower across the back, with the spray on the sink end.
 const lining=mat('#f1f0e9'),grout=mat('#bcb9b0'),tray=mat('#e1e5e0');
 const frame=mat('#111719',.24),glass=cached('wetGlass',()=>new THREE.MeshStandardMaterial({color:'#b8d5d6',roughness:.17,transparent:true,opacity:.24,side:THREE.DoubleSide,depthWrite:false}));
 box(tray,-113,1.7,237.5,84,3.25,39,.6);
 box(lining,-113,42.9,256.55,84,81.6,1.2,.09);
 box(lining,-154.54,42.9,237.6,1,81.6,38.6,.08);
 const {face,start,end,bottom,top}=showerChase;
 // The tile returns around all four edges of the opening. There must be
 // no tile surface crossing the niche at the old shower wall position.
 const tile=(l,r,z0,z1,y0,y1)=>box(lining,(l+r)/2,(y0+y1)/2,(z0+z1)/2,r-l,y1-y0,z1-z0,.04);
 tile(recessX-1,recessX,218.3,start,2.1,83.7);
 tile(recessX-1,recessX,end,256.9,2.1,83.7);
 tile(recessX-1,recessX,start,end,2.1,bottom);
 tile(face,face+1,start,end,bottom,top);
 tile(face+1,recessX,start,start+1,bottom,top);
 tile(face+1,recessX,end-1,end,bottom,top);
 tile(face+1,recessX,start+1,end-1,bottom,bottom+1);
 tile(face+1,recessX,start+1,end-1,top-1,top);
 for(let x=-141;x< -71;x+=14)box(grout,x,43.5,255.85,.12,80,.08);
 for(let h of [30,57]){
  box(grout,-113,h,255.85,82,.13,.06);
  box(grout,-153.99,h,237.6,.08,.075,36.6);
  if(h<bottom)box(grout,recessX-1.01,h,237.6,.08,.075,36.6);
  else box(grout,face-.01,h,(start+end)/2,.08,.075,end-start);
 }
 box(alu,-113,3.43,238.2,28,.2,1.46,.08);box(dark,-113,3.56,238.2,26,.1,.68);
 const pipe=(x,y,z,r,l)=>{const o=cyl(alu,x,y,z,r,l);o.rotation.z=Math.PI/2;return o;};
 const spray=(start+end)/2;
 pipe(face-7,78,spray,.48,14.8);pipe(face-.2,78,spray,1.76,.64);
 cyl(alu,face-14.25,77.1,spray,.52,2.4);cyl(alu,face-14.25,75.7,spray,5.45,.76);
 cyl(dark,face-14.25,75.24,spray,5.12,.22);
 pipe(face-.5,44,spray,3.5,1);pipe(face-2,44,spray,.91,2);
 box(alu,face-3,42.9,spray,.39,3.56,.66,.12);
 for(const y of [4.1,78])box(frame,-113,y,glassZ,83.9,1.14,1.34,.1);
 for(const x of [-154,-72])box(frame,x,41,glassZ,.85,74,1.23,.15);
 box(glass,-92.9,41,219.8,42.1,73.4,.43);
 box(alu,-114,41,219.79,.27,73,.48);
 const slide=new THREE.Group(),gl=houseTools(slide);
 slide.name='Sliding shower panel';house.add(slide);
 gl.box(glass,-132.8,41,218.38,42.46,73.4,.44);
 gl.box(alu,-111.57,41,218.38,.26,73,.49);
 for(const x of [-148,-118])gl.disc(frame,x,76.21,217.5,1,.8);
 for(const y of [32,49])gl.box(frame,-148,y,217.12,.56,.56,2.7,.11);
 gl.box(frame,-148,40.5,215.81,.7,17.65,.75,.26);
 houseLeaves.shower=open=>{slide.position.x=open?37:0;};
 batchParts(wet);
}
