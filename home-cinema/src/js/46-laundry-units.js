// The connections stay on H when the appliances are hidden. Their flexible
// leads and the ribbed exhaust hose move with the machines.
function buildLaundryHookups(wall,pair,L,finished){
  const {mat,box,disc,white,black}=houseTools(wall), W=L.water;
  const metal=mat('#a6a6a5',.56),x=W.left+W.width/2, y=W.bottom+W.height/2;
  box(mat('#bcb5a9'),x,y,.054,W.width,W.height,.11);
  for(const sign of [-1,1]){
    box(white,x,y+sign*(W.height/2-.28),.43,W.width,.56,.92,.08);
    box(white,x+sign*(W.width/2-.28),y,.43,.56,W.height-.8,.92,.08);
    const tap=x+sign*3.3;
    disc(metal,tap,y-.48,.9,.65,1.84);
    box(metal,tap,y+.28,1,.5,1.16,.5);
    box(mat(sign<0?'#a9342c':'#366386'),tap,y+.83,1.12,1.7,.33,.68,.11);
    laundryPipe(pair,mat('#515254'),[[tap,y-.48,1.8],[tap,y-1.2,2.86],[tap,y-6,3.06],[L.units[0]+sign*3,28,3.18],[L.units[0]+sign*3,28,4.6]],.35);
  }
  disc(black,x,y-.7,.3,1,.32);
  laundryPipe(pair,mat('#595757'),[[x,y-.7,.4],[x,y+.33,2.3],[x,y-3,3],[x-2,17,3],[finished?L.units[0]-6:x-3,11,4.3]],.71);
  laundryPlate(wall,W.left+W.width+3,y,'duplex');
  laundryPlate(wall,L.dryerPower,14,'dryer');
  const v=L.vent,h=L.ventY;
  disc(metal,v,h,.35,2.62,.68);disc(black,v,h,.72,2.07,.14);
  laundryPipe(pair,black,[[W.left+W.width+3,y+.9,.37],[58,y+.7,2],[56,30,3],[52,28,4.6]],.19);
  laundryPipe(pair,black,[[L.dryerPower,14,.49],[76,13,2.9],[80,5,3],[86,3,4],[85,14,5],[finished?L.units[1]-6:77,23,4.5]],.32);
  // The original long duct is replaced by a short offset at the same vent.
  const route=finished?[[v,h,.6],[v,h,1.6],[v-1,h-.5,2],[L.units[1]+1,7,2.05],[L.units[1],6,2.65],[L.units[1],6,4.56]]:
    [[v,h,.6],[v,h,3],[v-1.5,h-2,5],[v-5,4.3,4.5],[v-9,3.4,2.3],[73,4.5,2.2],[69,5,4.56]];
  const curve=new THREE.CatmullRomCurve3(route.map(a=>new THREE.Vector3(...a)));
  const segments=134,sides=12,duct=new THREE.TubeGeometry(curve,segments,2,sides,false);
  const p=duct.attributes.position,normal=duct.attributes.normal;
  for(let i=0;i<p.count;i++){
    const ripple=(Math.floor(i/(sides+1))%2)*.128;
    p.setXYZ(i,p.getX(i)+normal.getX(i)*ripple,p.getY(i)+normal.getY(i)*ripple,p.getZ(i)+normal.getZ(i)*ripple);
  }
  // Separate faces at the pleats for the alternating foil highlights.
  const pleats=duct.toNonIndexed();pleats.computeVertexNormals();duct.dispose();
  meshAt(pleats,mat('#c3bfba',.76),0,0,0,pair).name='Dryer · flexible exhaust';
  batchParts(wall);batchParts(pair);
}
// A compact map keeps the small printed legends readable without instancing
// hundreds of individual letter and button meshes.
function laundryFascia(dryer){
  return cached('Electrolux panel '+dryer,()=>{
    const c=mkCanvas(1024,224),g=c.getContext('2d');
    const skin=g.createLinearGradient(0,0,0,224);
    skin.addColorStop(0,'#544f4e');skin.addColorStop(.38,'#39393b');skin.addColorStop(1,'#27282b');
    g.fillStyle=skin;g.fillRect(0,0,1024,224);
    g.fillStyle=g.strokeStyle='#f2eee6';g.textAlign='center';g.lineWidth=1.4;
    const text=(s,x,y,size=12)=>{g.font='500 '+size+'px Arial, sans-serif';g.fillText(s,x,y);};
    const key=(s,x,y,w=78)=>{g.beginPath();g.roundRect(x-w/2,y-14,w,23,9);g.stroke();text(s,x,y+2);};
    const logo=dryer?113:114;
    g.strokeRect(logo-15,52,30,30);
    g.beginPath();g.arc(logo,67,13,0,Math.PI*2);g.fill();
    g.fillStyle='#494849';g.fillRect(logo-14,66,28,2);
    g.beginPath();g.moveTo(logo-10,68);g.lineTo(logo+2,54);g.lineTo(logo+2,68);g.fill();
    g.fillStyle='#eceae5';
    text('Electrolux',logo,102,18);
    if(!dryer){
      g.strokeStyle='#151619';g.lineWidth=3;g.beginPath();g.moveTo(232,0);g.lineTo(232,224);g.stroke();
      g.fillStyle='#17191b';g.beginPath();g.roundRect(19,165,191,32,13);g.fill();
      g.strokeStyle=g.fillStyle='#f0eee8';g.lineWidth=1.4;
    }else{
      text('LuxCare Dry',252,82,13);text('PredictiveDry',252,111,13);
    }
    const names=dryer?['heavy duty','towels','normal','mixed load','15 min fast dry','delicates','time dry','instant refresh']:['heavy duty','whitest whites','normal','activewear','15 min fast wash','delicates','rinse & spin','clean washer'];
    g.textAlign='left';names.forEach((s,i)=>text(s,527,32+i*18));g.textAlign='center';
    const cols=dryer?[['sanitize','high','normal','low','air dry'],['max','high','normal','low','damp'],['90 min','75 min','60 min','45 min','30 min']]:
      [['sanitize','hot','warm','cool','cold'],['max','heavy','normal','light','extra light'],['max','high','medium','low','no spin']];
    cols.forEach((col,j)=>col.forEach((s,i)=>text(s,671+76*j,41+i*28,11)));
    const opt=dryer?['perfect steam','anti-static','eco','wrinkle release','extended tumble','delay time']:['perfect steam','extra rinse','stain soak','allergen','extended refresh','delay time'];
    opt.forEach((s,i)=>text('· '+s,907,35+i*22,11));
    (dryer?['temp','dryness','time dry','options','select']:['temp','soil','spin','options','select']).forEach((s,i)=>key(s,664+69*i,189,64));
    key('start',985,76,58);text('cancel',985,117,11);
    text('◯',426,195,18);text('power',426,213,10);
    return new THREE.MeshStandardMaterial({map:canvasTex(c),roughness:.32,metalness:.2});
  });
}
function drumInterior(dryer){
  return cached('Electrolux drum '+dryer,()=>{
    const c=mkCanvas(384,384),g=c.getContext('2d');
    g.translate(192,192);
    const grad=g.createRadialGradient(4,-20,5,0,0,191);
    for(const [r,t] of [[0,'#282623'],[.55,'#393939'],[.6,'#16181a'],[.78,'#6a6661'],[.86,'#302f30'],[1,'#090c0e']])grad.addColorStop(r,t);
    g.fillStyle=grad;g.fillRect(-192,-192,384,384);
    g.fillStyle='#121314';g.strokeStyle='#aaaaa83b';
    for(let i=0;i<116;i++){
      for(let r=117;r<154;r+=7)g.fillRect(r,0,3,3);
      g.rotate(Math.PI*2/116);
    }
    for(let r=42;r<175;r+=17){g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke();}
    g.rotate(dryer?.64:-.18);
    for(let i=0;i<3;i++){
      g.rotate(2*Math.PI/3);g.fillStyle='#76706a';
      g.beginPath();g.moveTo(101,-9);g.lineTo(168,-15);g.lineTo(160,12);g.lineTo(102,6);g.closePath();g.fill();
      g.fillStyle='#252323';g.fillRect(108,1,57,6);
    }
    return new THREE.MeshStandardMaterial({map:canvasTex(c),roughness:.38,metalness:.26});
  });
}
function buildFrontLoader(parent,x,dryer,L){
  const group=laundryGroup(parent,dryer?'Electrolux · dryer':'Electrolux · washer',x);
  const {box,mat,disc,cyl,black}=houseTools(group);
  const titanium=mat('#5c5958',.31),body=mat('#534f4d',.25),gasket=mat('#171819',.23),width=L.unitWidth;
  const chrome=cached('mirror stainless',()=>new THREE.MeshStandardMaterial({color:'#beb8b2',metalness:.97,roughness:.16}));
  const front=L.unitDepth-3.36,axis=17.73;
  // Cabinet and top seam with a separate sloped control panel.
  for(const x of [-11,11])for(const z of [7,29])cyl(black,x,.38,z,.91,.73);
  box(body,0,18.75,17.8,width,36.42,27.42,.47);
  box(titanium,0,L.unitHeight-.54,17.91,width,1.08,27.64,.37);
  box(gasket,0,37.09,17.9,width-.18,.17,27.48,.04);
  box(titanium,0,15.88,front-1.04,width-.06,30.79,2.45,.63);
  box(body,0,34.09,front-1.32,width-.03,7.52,2.54,.61);
  const panel=laundryGroup(group,'Cycle selectors',0,34.03,front-.035);
  panel.rotation.x=-.105;
  const f=houseTools(panel);
  f.box(chrome,0,0,0,25.48,6.04,.42,.21);
  f.box(gasket,0,0,.19,25.14,5.72,.24,.12);
  meshAt(new THREE.PlaneGeometry(24.97,5.53),laundryFascia(dryer),0,0,.322,panel);
  const k=-2.1;
  f.disc(gasket,k,.39,.42,2.32,.2);
  f.disc(chrome,k,.39,.76,2.09,.82);f.disc(gasket,k,.39,1.196,1.79,.13);
  f.disc(mat('#1f2021',.37),k,.39,1.275,1.59,.08);
  f.box(chrome,k,2.35,1.18,.064,.24,.08);
  if(!dryer)f.box(gasket,-9.75,-1.75,.36,4.58,.72,.17,.08);
  batchParts(panel);
  const profile=(m,curve)=>{
    const shape=curve.map(([rad,off])=>new THREE.Vector2(rad,off));
    const o=meshAt(new THREE.LatheGeometry(shape,phone?56:76),m,0,axis,front,group);
    o.rotation.x=Math.PI/2;return o;
  };
  profile(gasket,[[12.58,.08],[12.55,.87],[12.37,1.12],[9.05,1.12],[8.62,.51]]);
  profile(chrome,[[12.28,.97],[12.3,1.34],[12.26,1.55],[12.16,1.74],[11.96,1.85],[11.69,1.92],[11.36,1.96],[11.14,1.98],[10.85,1.97],[10.62,1.95],[10.4,1.91],[10.23,1.84],[10.09,1.73]]);
  profile(mat('#9f9c96',.68),[[10.19,2.07],[9.99,2.06],[9.69,1.99],[9.31,1.31],[9.25,.92]]);
  profile(black,[[9.5,1.41],[9.14,1.43],[8.89,1.04],[8.85,.61]]);
  meshAt(new THREE.CircleGeometry(9.28,56),drumInterior(dryer),0,axis,front+.59,group);
  const glass=cached('smoked porthole',()=>new THREE.MeshStandardMaterial({
    color:'#292726',metalness:.23,roughness:.11,transparent:true,opacity:.58,depthWrite:false
  }));
  profile(glass,[[10.13,1.97],[9.76,2.41],[8.86,2.7],[6.84,2.98],[3.78,3.22],[0,3.36]]);
  for(const y of [14.2,17.7,21.2])box(gasket,12.39,y,front+.74,.5,.82,.9,.13);
  const shadow=cached('laundry foot',()=>new THREE.MeshBasicMaterial({map:TEX.shadow,opacity:.84,transparent:true,depthWrite:false}));
  meshAt(new THREE.PlaneGeometry(41,49),shadow,0,.14,19,group).rotation.x=-Math.PI/2;
  batchParts(group);
}

// Small, removable objects from the photo, grouped for culling in the cutaway.
function laundryAccessories(group,L){
  const {box,mat,cyl,white}=houseTools(group),Y=L.unitHeight;
  const woven=mat('#b57b4d'),rim=mat('#844629'),cloth=mat('#c8b8a0');
  const x=L.units[1]+1.4;
  function hoop(m,y,rx,rz,r){
    const o=meshAt(new THREE.TorusGeometry(rx,r,5,32),m,x,Y+y,16,group);
    o.rotation.x=Math.PI/2;o.scale.y=rz/rx;
  }
  for(let i=0;i<12;i++)hoop(i%3?woven:rim,.4+i*.5,9.8+.11*i,6.9+.1*i,.275);
  for(let i=0;i<22;i++){
    const a=i*Math.PI/11;
    strut(group,rim,[x+9.68*Math.cos(a),Y+.15,16+6.81*Math.sin(a)],
      [x+11.2*Math.cos(a),Y+6.13,16+8.04*Math.sin(a)],.18);
  }
  hoop(rim,6.32,11.09,8.04,.42);
  for(let i=0;i<3;i++){
    box(i===1?white:cloth,x,Y+2.4+1.58*i,16,13+i*.28,1.85,8.74,.76).rotation.y=i*.07;
  }
  for(let i=0;i<2;i++)box(i?cloth:white,34,Y+.68+1.18*i,26,10,1.27,9,.51).rotation.y=-i*.25;
  const blue=mat('#367394');
  for(const [u,z,tint,cap,h] of [[34,11,mat('#eead16'),white,11],[42.75,12,blue,blue,13],[49.6,19,white,blue,11.9]]){
    const body=cyl(tint,u,Y+h*.34,z,3.27,.68*h,3.43);body.scale.x=.86;
    cyl(tint,u,Y+h*.76,z,1.4,h*.19,3.21).scale.x=.86;
    cyl(cap,u,Y+h*.92,z,1.25,h*.15);
    cyl(tint===white?mat('#c8493a'):white,u,Y+h*.36,z,3.39,.32*h,3.44).scale.x=.86;
    laundryPipe(group,tint,[[u+2.26,Y+h*.65,z],[u+3.29,Y+h*.92,z],[u+2.17,Y+h*.96,z],[u+1,Y+h*.81,z]],.48);
  }
  batchParts(group);
}
