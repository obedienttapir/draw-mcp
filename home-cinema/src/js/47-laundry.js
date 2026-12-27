// Room 5 shell and openings. Local wall elevations are laid out in inches,
// positive Z pointing out of a wall toward the viewer standing in the room.
function wetSurface(parent,outline,material,y,name,ceiling=false){
  const geo=new THREE.ShapeGeometry(shapeFrom(outline.map(([x,z])=>[x,-z])));
  geo.rotateX(-Math.PI/2);
  if(ceiling){
    const idx=geo.index.array;
    for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+2]]=[idx[i+2],idx[i]];
    geo.computeVertexNormals();
  }
  const obj=meshAt(geo,material,0,y,0,parent);
  obj.name=name;
  if(!ceiling)obj.userData.floor=true;
  return obj;
}
function laundryGroup(parent,name,x=0,y=0,z=0,angle=0){
  const g=new THREE.Group();g.name=name;g.position.set(x,y,z);g.rotation.y=angle;
  parent.add(g);return g;
}
function laundryPipe(group,material,path,radius,steps=16){
  const curve=new THREE.CatmullRomCurve3(path.map(p=>new THREE.Vector3(...p)));
  return meshAt(new THREE.TubeGeometry(curve,steps,radius,9,false),material,0,0,0,group);
}
function laundryConcrete(){
  return cached('laundry slab',()=>{
    const c=noiseCanvas(384,{base:'#a89f95',amp:42,seed:748}),g=c.getContext('2d'),random=rng(874);
    for(let i=0;i<440;i++){
      const x=384*random(),y=384*random(),r=4+42*random();
      const grad=g.createRadialGradient(x,y,0,x,y,r);
      grad.addColorStop(0,random()>.54?'#f7eee329':'#473f361e');grad.addColorStop(1,'#afa29400');
      g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);
    }
    for(let i=0;i<310;i++){
      g.fillStyle=random()>.37?'#f8edde8c':'#44352959';
      g.beginPath();g.arc(random()*384,random()*384,.25+random()**5*1.85,0,Math.PI*2);g.fill();
    }
    const map=canvasTex(c,true,[1/60,1/60]);
    return new THREE.MeshStandardMaterial({map,roughness:.98,bumpMap:map,bumpScale:.034});
  });
}
function laundryPlate(group,x,y,type){
  const {mat,box,disc,black,white}=houseTools(group);
  const power=type==='dryer';
  box(white,x,y,.09,power?4.4:2.84,4.6,.19,.09);
  if(type==='switch'){
    box(mat('#c3b9ac'),x,y,.22,1.44,2.91,.11,.05);
    box(white,x,y,.28,1.3,2.73,.17,.08).rotation.x=.073;
  }else if(power){
    disc(black,x,y,.29,1.42,.35);
    for(const s of [-1,1])box(mat('#141313'),x+s*.72,y+.22,.49,.16,.54,.09);
    disc(mat('#111111'),x,y-.62,.49,.19,.1);
  }else{
    for(const s of [-1,1]){
      const yy=y+s*.87;
      box(mat('#ddd6cc'),x,yy,.21,1.48,1.53,.16,.08);
      for(const a of [-1,1])box(black,x+a*.28,yy+.17,.30,.082,.36,.03);
      disc(black,x,yy-.32,.30,.094,.04);
    }
  }
}
function laundryDoor(interior,slab,H){
  const L=laundry,w=L.door,z=L.near-1.05;
  const jamb=laundryGroup(interior,'Laundry · moulded casing',L.hinge,0,z);
  const j=houseTools(jamb);
  slab(M.wall,L.hinge,-L.near,L.latch,-L.near+4,80,H,interior);
  for(const side of [-1,1]){
    const plane=side===1?1.4:-3.3;
    for(const x of [-1.35,w+1.35]){
      j.box(j.white,x,41.35,plane,2.7,82.7,.7,.13);
      j.box(j.white,x+Math.sign(x)*.96,41.38,plane+.38*side,.65,82.76,.4,.14);
    }
    j.box(j.white,w/2,81.35,plane,w,2.7,.7,.09);
    j.box(j.white,w/2,82.33,plane+.38*side,w+4.5,.72,.4,.13);
  }
  for(const x of [-.1,w+.1])j.box(j.white,x,40,-.96,.32,80,4.13);
  j.box(j.white,w/2,80,-.96,w,.32,4.13);
  const leaf=laundryGroup(interior,'Laundry · inward swing, 30 inch door',L.hinge,0,z);
  const {box,mat,cyl,black,white}=houseTools(leaf);
  const inset=mat('#e2dacd'),edge=mat('#d3cabc');
  box(inset,w/2,40,0,w-.48,79.4,.86,.14);
  for(const x of [2.27,w-2.27])box(white,x,40,0,4.12,79.4,1.38,.06);
  for(const [a,b] of [[.3,6],[27,30],[36.6,39.6],[75.2,79.7]])box(white,w/2,(a+b)/2,0,w-8.63,b-a,1.38,.06);
  for(const h of [9,40,72])cyl(black,-.01,h,.73,.22,3.26);
  for(const sign of [-1,1]){
    for(const [a,b] of [[6,27],[30,36.6],[39.6,75.2]]){
      box(white,w/2,(a+b)/2,.46*sign,w-10.32,b-a-1.62,.16,.07);
      for(const x of [4.58,w-4.58])box(edge,x,(a+b)/2,.52*sign,.5,b-a,.24,.09);
      for(const y of [a+.25,b-.25])box(edge,w/2,y,.52*sign,w-9.5,.5,.24,.09);
    }
    const d=houseTools(leaf),u=w-2.94;
    d.disc(black,u,35,sign*.89,1.28,.42);d.disc(black,u,35,sign*1.61,.47,1.24);
    laundryPipe(leaf,black,[[u,35,2*sign],[u-1.2,34.7,2.39*sign],[u-3,35.38,2.62*sign],[u-4,35.45,2.56*sign]],.31,10);
  }
  const symbol=laundryGroup(houseCuts,'Laundry door · plan',L.hinge,0,z);
  const c=houseTools(symbol);
  c.box(white,w/2,14.5,0,w-.42,29,1.36,.09);
  c.box(black,w-4,23,0,2.3,.62,4.6,.2);
  batchParts(jamb);batchParts(leaf);
  houseLeaves[5]=open=>{leaf.rotation.y=symbol.rotation.y=open?-Math.PI/2:0;};
  return [...jamb.children,...leaf.children].filter(o=>o.material&&o.material!==black)
    .map(o=>[o,o.material]);
}
function buildLaundry(house,interior,wall,slab,H){
  const L=laundry, N=L.niche;
  const base=wetSurface(house,L.outline,laundryConcrete(),.012,'Laundry · unfinished concrete');
  const sill=wetSurface(house,[[L.hinge,121],[L.hinge,125],[L.latch,125],[L.latch,121]],base.material,.012,'Laundry threshold');
  const shell=laundryGroup(house,'Laundry · services');
  const {box,disc,cyl,mat,black,white}=houseTools(shell);
  box(black,(L.hinge+L.latch)/2,.12,121.3,L.door,.22,.59);
  const ceiling=wetSurface(interior,L.outline,M.ceiling,L.ceiling,'Laundry · 84¾ inch ceiling',true);
  // E is continuous across the back of the laundry. The recess faces +X
  // from wall D, its left edge measured from the D/E corner.
  wall(-47,-bathStep,L.partition,-L.near);
  wall(recessX,-L.step,L.partition,-bathStep);
  wall(L.side,-234,37,-L.near);
  wall(L.inset,-L.turn-4,L.side,-L.turn,M.wall,L.ceiling);
  wall(L.inset,-L.far-4,L.inset+4,-L.turn-4,M.wall,L.ceiling);
  wall(L.end,-L.far-4,L.inset,-L.far,M.wall,L.ceiling);

  const top=N.sill+N.height;
  wall(recessX,-N.zMin,L.end,-L.step);
  wall(recessX,-257,L.end,-N.zMax);
  wall(recessX,-N.zMax,L.end,-N.zMin,M.wall,N.sill);
  slab(M.wall,recessX,-N.zMax,L.end,-N.zMin,top,H,interior);
  const shade=mat('#d7cbbb');
  if(N.backX<recessX){
    // The sides, sill and head continue beyond the partition inside the tiled surround.
    slab(shade,N.backX,-N.zMax,recessX,-N.zMin,N.sill-1,N.sill,interior);
    slab(shade,N.backX,-N.zMax,recessX,-N.zMin,top,top+1,interior);
    slab(shade,N.backX,-N.zMin,recessX,1-N.zMin,N.sill-1,top+1,interior);
    slab(shade,N.backX,-N.zMax-1,recessX,-N.zMax,N.sill-1,top+1,interior);
  }
  const niche=slab(mat('#c8bcad'),N.backX-1,-N.zMax-1,N.backX,1-N.zMin,N.sill-1,top+1,interior);
  niche.name='Laundry · recessed niche back';
  const fixtures=laundryGroup(shell,'Wall D · capped drain and supplies',L.drainX,L.drainY,L.drainZ,Math.PI/2);
  const d=houseTools(fixtures);
  d.disc(black,0,0,.22,1.35,.43);d.disc(mat('#373b40'),0,0,2.28,.98,4.45);
  d.disc(mat('#b9b4b3',.53),0,0,4.5,1.04,.37);d.disc(mat('#176396'),0,0,4.94,.96,.55);
  for(const a of [-1,1]){
    d.disc(mat('#806f62'),a*3.28,4.6,.11,.59,.3);
    const tip=a<0?5.4:2.1;
    laundryPipe(fixtures,white,[[a*3.28,4.6,0],[a*3.28,4.6,1],[a*3.1,4.36,tip*.8],[a*3,4,tip]],.36);
    d.disc(black,a*3,4,tip+.02,.235,.07);
  }
  batchParts(fixtures);
  const trim=laundryDoor(interior,slab,H);
  const lightTrim=laundryGroup(interior,'Laundry · recessed lights');
  const p=houseTools(lightTrim);
  for(const z of [156,222]){
    p.cyl(mat('#77716d',.68),-16,L.ceiling-.13,z,2.76,.26);
    p.cyl(black,-16,L.ceiling-.27,z,2.17,.11);
    p.cyl(cached('neutral pot',()=>new THREE.MeshBasicMaterial({color:'#fffaf1'})),-16,L.ceiling-.33,z,1.8,.1);
  }
  const light=new THREE.PointLight('#fff4e7',5700,115,2);
  light.position.set(-16,L.ceiling-6,190);house.add(light);
  const switchWall=laundryGroup(interior,'Laundry · light switch',0,0,L.near);
  laundryPlate(switchWall,L.latch+5.25,48,'switch');
  const outletWall=laundryGroup(interior,'Laundry · receptacle',L.partition,0,L.near,Math.PI/2);
  laundryPlate(outletWall,-36,47,'duplex');
  batchParts(switchWall);batchParts(outletWall);batchParts(lightTrim);
  const furnishings=laundryGroup(house,'Laundry · furnishing options');
  FX.laundry={base,sill,fixtures,furnishings,light,lightTrim,trim,ceiling,
    paint:fleurRoomPaint(interior),pots:fleurLighting(interior)};
  fitLaundry();
}
function fitLaundry(){
  const fx=FX.laundry,L=laundry,design=laundryDesign(),fit=design&&laundryFit(design);
  const fleur=!!fit?.storage;
  fx.light.visible=fx.lightTrim.visible=!fleur;
  fx.paint.visible=fx.pots.visible=fleur;
  fx.ceiling.material=fleur?fleurPaint('ceiling'):M.ceiling;
  for(const [mesh,original] of fx.trim)mesh.material=fleur?fleurPaint('trim'):original;
  setFleurLevels();
  disposeGroup(fx.furnishings);
  const Hwall=laundryGroup(fx.furnishings,'H · appliance wall',L.side,0,L.near,-Math.PI/2);
  const pair=laundryGroup(Hwall,'Electrolux washer and dryer');
  const laundryHookups=laundryGroup(Hwall,'H · electrical, water and vent');
  const machines=design?{...L,units:fit.units}:L;
  buildLaundryHookups(laundryHookups,pair,machines,!!design);
  for(const [i,x] of machines.units.entries())buildFrontLoader(pair,x,i===1,machines);
  const accessories=laundryGroup(pair,'Laundry · towels, detergent and basket');
  let board,upper,tower,storage,mirror;
  if(design){
    const m=laundryMaterials(design);
    mirror=laundryMirror(fx.furnishings,m,fit);
    upper=laundryCounter(laundryGroup(pair,'H · worktop and storage'),m,fit);
    tower=laundrySink(laundryGroup(fx.furnishings,'D · sink and tall storage',L.end,0,L.far,Math.PI/2),
      fit.storage?{...m,casework:m.sink}:m,fit);
    if(fit.storage)storage=fleurCupboards(pair,m,fit);
    board=laundryBoard(fx.furnishings,m,fit);
  }else laundryAccessories(accessories,L);
  fx.fixtures.visible=!design;
  Object.assign(fx,{pair,accessories,laundryHookups,board,upper,tower,design,storage,mirror});
}
function syncLaundry(cut,cam){
  const {base,sill,pair,accessories,board,upper,tower,design,laundryHookups}=FX.laundry;
  const mirror=FX.laundry.mirror;
  if(mirror){
    mirror.g.visible=!cut;
    mirror.halo.visible=mirror.strip.visible=state.mirrorLed!==false;
  }
  // Both elevations look through the opposite wall. Keep the section at
  // the aisle as the camera zooms. Other views use the usual near plane.
  const section=roomKey===5&&mode==='orbit'&&design?.joinery&&!cut;
  const facingH=section&&shot==='allPair'&&cam.position.x<-26;
  const facingD=section&&shot==='allSink'&&cam.position.x>-6;
  if(cam===camera){
    const near=facingH?-30-cam.position.x:facingD?cam.position.x+6:1;
    if(cam.near!==Math.max(1,near)){
      cam.near=Math.max(1,near);
      cam.updateProjectionMatrix();
    }
  }
  base.material=sill.material=design?laundryPorcelain(design):state.laundryTile?wetTile():laundryConcrete();
  pair.visible=!(roomKey===5&&shot==='connections'&&mode==='orbit');
  if(board){
    tower.upper.parent.visible=!facingH;
    upper.visible=tower.upper.visible=!cut;
    if(tower.cut)tower.cut.visible=cut;
    if(FX.laundry.storage)syncFleur(FX.laundry,cut);
    board.parent.visible=pair.visible&&(!cut||!!state.ironingOpen);
    board.rotation.x=state.ironingOpen?Math.PI/2:0;
  }
  accessories.visible=!cut || (roomKey===5&&mode==='orbit');
  laundryHookups.visible=!cut;
}
