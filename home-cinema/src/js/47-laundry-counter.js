// H runs door to return, along local +X. Local +Z is toward the aisle.
function laundryCounter(g,m,f){
  const {box}=houseTools(g),id=m.design.id;
  const {left,right,top,baseEnd,depth}=f;
  const work=(x0,x1,z0,z1)=>span(g,m.slab,x0,x1,top-1.25,top,z0,z1,.10);
  // Keep the 34–41″ water box and adjacent outlet accessible inside a
  // removable rear cover. No slab or cabinet back crosses those fittings.
  const W=laundry.water,a=W.left-2,b=W.left+W.width+6;
  if(m.shop){
    harbourTop(g,m,false);
    span(g,m.slab,a+.0625,b-.0625,top+.0625,42.125,5,5.5,.05);
    span(g,m.slab,a+.0625,b-.0625,42.125,42.75,.625,5.5,.06).name='H · lift-off service cover';
    for(const x of [a+.0625,b-.5625])span(g,m.slab,x,x+.5,top+.0625,42.125,.625,5,.05);
    for(const [l,r] of [[left+.125,a],[b,right]])span(g,m.slab,l,r,top,42.75,.125,.75,.06);
  }else{
    work(left,right,5.5,depth).name='H · folding counter';
    work(left,a,.12,5.5);work(b,right,.12,5.5);
    span(g,m.slab,a,b,top,top+2.3,5.1,5.5,.06);
    // Leave a vertical path behind the cover so it lifts clear of the tile.
    const rear=f.storage&&fleurAccent('counter')!=='plain'?.55:.13;
    span(g,m.slab,a,b,top+1.85,top+2.45,rear,5.45,.08).name='H · lift-off service cover';
    for(const x of [a,b])box(m.slab,x,top+.92,2.6,.32,1.85,5,.04);
    span(g,m.slab,left,a,top,top+2.45,.12,.72,.06);
    span(g,m.slab,b,right,top,top+2.45,.12,.72,.06);
  }

  // An independent end panel and rear ledger carry the worktop. The
  // front-loaders are freestanding, with a clear gap under the worktop.
  span(g,m.casework,right-.75,right,0,top-1.25,1,m.shop?32.75:32.8,.045);
  if(m.shop){
    span(g,m.casework,right,right+.5,0,39,32,32.75,.035);
    // Flush stiffening stays above the 39" appliance opening.
    span(g,m.shadow,b+.4,right-.8,39,39.75,.15,1.45,.03);
    span(g,m.shadow,left,baseEnd,0,4,6.25,29.5,.04);
  }else{
    span(g,m.shadow,b+.4,right-.8,37.5,top-1.25,.15,1.45,.03);
    span(g,m.shadow,left+.4,baseEnd-.4,.15,4.2,.65,28.8,.08);
  }
  if(!f.storage)span(g,m.shadow,left,baseEnd,4,top-1.25,6,31.62,.08);
  if(m.shop)for(const x of [left,baseEnd-.75])span(g,m.casework,x,x+.75,4,39,6.25,31.625,.05);
  else for(const x of [left+.38,baseEnd-.38])box(m.casework,x,21.5,f.storage?19:19.4,.75,35,f.storage?25.4:26,.06);
  const mid=(left+baseEnd)/2;
  if(!f.storage)for(let i=0;i<2;i++){
    const x0=i?mid:left,x1=i?baseEnd:mid;
    if(id==='celeste'){
      laundryFront(g,m,x0,x1,4,31.25,32.47);
      laundryFront(g,m,x0,x1,31.25,38.94,32.47);
      for(let j=-4;j<=4;j++)box(m.shadow,(x0+x1)/2+j*1.6,9,32.25,.28,3.6,.09,.085);
    }else if(id==='tidepool'||id==='confetti'&&i){
      laundryFront(g,m,x0,x1,4,38.94,32.47);
      for(let j=-3;j<=3;j++)box(m.shadow,(x0+x1)/2+j*1.9,10,id==='tidepool'?32.24:32.37,.35,4,.1,.05);
    }else{
      for(const [lo,hi] of [[4,18],[18,30],[30,38.94]])
        laundryFront(g,m,x0,x1,lo,hi,32.47,'horizontal',id==='bloom'&&lo===30?m.pale:m.casework);
    }
  }

  // Upper fittings come off with the walls in the overhead cutaway.
  if(!f.storage)laundryStack(g,m,92,top,13,12,3);
  fleurOakGrain(g,m);batchParts(g);
  const upper=laundryGroup(g,'H · wall storage and rails');
  laundryUpper(upper,m,f);
  return upper;
}
function laundryUpper(g,m,f){
  const {box,mat}=houseTools(g),id=m.design.id;
  const {left,right,top}=f;
  laundrySplash(g,f.storage?fleurPaint('wall'):laundryPorcelain(m.design,true),left,right,top+2.45,f.bay||f.storage?f.towerHeight:74,.08);
  const high=74,ceiling=f.towerHeight;
  function upper(a,b,bottom,n,finish){
    span(g,m.shadow,a,b,bottom,ceiling,.2,11.65,.04);
    span(g,finish,a,b,bottom,bottom+.62,.12,12.34,.07);
    for(let j=0;j<n;j++)laundryFront(g,m,a+(b-a)*j/n,a+(b-a)*(j+1)/n,bottom,ceiling,12.5,'low',finish);
  }
  if(f.storage){
    fleurFoldSplash(g,m,f);
    span(g,fleurPaint('trim'),left,right,82.3,ceiling,.12,3.4,.07);
    span(g,m.light,left+.5,right-.5,82.2,82.3,2.1,3,.035);
    laundryShirtRail(g,m);
    batchParts(g);
    return;
  }else if(id==='celeste'){
    // Set the hinged doors in from the stowed board and the end of the rail.
    const [a,b]=m.design.upperDoors;
    upper(a,b,56.5,2,m.pale);
    span(g,m.pale,left,a,56.5,ceiling,.2,12.35,.06);
    span(g,m.pale,b,b+.75,56.5,ceiling,.2,12.35,.06);
    span(g,m.light,left+1,b,56.38,56.5,10,11,.04);
    // Keep the hook path clear overhead and light the counter from the wall.
    span(g,m.wood,26,right,82.3,ceiling,.12,3.4,.07);
    span(g,m.light,26.5,right-.5,82.2,82.3,2.1,3,.035);
    laundryShirtRail(g,m);
    batchParts(g);
    return;
  }else if(id==='confetti'){
    // Open walnut shelf with a full-width rail in front.
    span(g,m.wood,left,right,high,high+.87,.16,12,.11);
    span(g,m.wood,left,right,ceiling-.85,ceiling,.16,12,.11);
    for(const x of [1,26,51.5,77,102])box(m.wood,x,(high+ceiling)/2,6,.86,ceiling-high,11.7,.075);
    for(const x of [13.5,89.5]){
      const canvas=mat('#e4c196');
      box(canvas,x,78.54,6.5,18,7.36,10.5,.45);
      box(m.wood,x,81.4,11.8,18,.4,.24,.06);
      box(m.shadow,x,79,11.8,4,1.35,.24,.095);
    }
    laundryStack(g,m,37,high+.87,7,14,4);
    for(const x of [60,66,72])laundryBottle(g,m,x,high+.87,7,7.7,x===66?m.pale:m.casework);
  }else{
    const split=id==='bloom'?42:26;
    upper(left,split,56.5,2,m.casework);
    upper(split,right,high,id==='bloom'?3:4,id==='bloom'?m.pale:m.casework);
    span(g,m.light,left+1,split-1,56.38,56.5,10,11,.04);
  }
  span(g,m.light,m.design.rails[0][0],right-1,73.88,74,10,11,.04);
  for(const [i,r] of m.design.rails.entries())laundryRail(g,m,r,i);
  batchParts(g);
}

function laundryRail(g,m,[a,b,y,z],row){
  const {brushed,wood,casework,pale}=m;
  const {cyl,ball}=houseTools(g);
  strut(g,brushed,[a,y,z],[b,y,z],.55,.55,24);
  for(const u of [a,b]){
    ball(brushed,u,y,z,.73,.73,.73);
    // Shelf-mounted, projecting brackets, with open seats for the front rod.
    cyl(brushed,u,73.81,9.7,.91,.34);
    strut(g,brushed,[u,73.7,9.7],[u,y-.92,9.7],.22);
    if(z>10)strut(g,brushed,[u,y-.92,9.7],[u,y-.92,z],.23);
    cyl(brushed,u,y-.69,z,.47,.56);
  }
  // Clip hangers run across the pole. Only dress the far part of
  // the rail so the full 39″ ironing board can open below.
  const positions=row?[67,73,79,85]:[55,61,67,75,81];
  for(const [i,x] of positions.entries()){
    const dressed=(!row&&i===0)||(row&&i===1);
    const holder=laundryGroup(g,'H · beech clip hanger',x,y,z,-Math.PI/2+(dressed?.59:0));
    const {box}=houseTools(holder);
    laundryPipe(holder,brushed,[[-1,-.32,0],[-1,.56,0],[-.52,1.08,0],[.42,1.1,0],[1,.48,0],[.96,-.31,0],[0,-1.36,0],[0,-3,0]],.093);
    box(wood,0,-3.29,0,15.8,.98,.69,.28);
    for(const u of [-5.6,5.6]){
      box(brushed,u,-3.9,0,.82,1.84,.89,.21);
      box(m.shadow,u,-4.58,0,.84,.43,.94,.11);
    }
    if(dressed){
      const cloth=fabricMat(row?m.design.contrast:m.design.paint);
      const outline=[[-6.6,0],[6.6,0],[7.55,-14.5],[.69,-14.5],[0,-9.5],[-.69,-14.5],[-7.55,-14.5]];
      const shape=shapeFrom(outline);
      const shorts=new THREE.ExtrudeGeometry(shape,{depth:.62,bevelSegments:2,bevelSize:.17,bevelThickness:.13});
      meshAt(shorts,cloth,0,-4.21,-.31,holder);
      box(pale,0,-4.95,0,13.62,1.36,1.05,.14);
      for(const side of [-1,1]){
        for(const seam of [-1,1])
          laundryPipe(holder,pale,[[seam*4.1,-5.5,side*.48],[seam*5.2,-7.88,side*.48],[seam*6.85,-8.94,side*.48]],.07);
        box(pale,4.13*side,-18.19,0,7.04,.38,1.04,.13);
        laundryPipe(holder,wood,[[0,-4.9,side*.57],[.45,-6.05,side*.62],[.26,-8.21,side*.58]],.075);
      }
    }
    batchParts(holder);
  }
}

function laundryBoard(parent,m,f){
  const b=f.board,half=b.width/2,L=b.length;
  // The fixed divider beside the supply pull-out takes this hinge in Fleur.
  const mount=laundryGroup(parent,'I · ironing bracket',b.x,b.y,b.z);
  const board=laundryGroup(mount,'I · folding ironing board');
  const {box}=houseTools(mount);
  box(m.brushed,0,2,-1.88,10,5,.64,.19);
  for(const s of [-1,1]){
    box(m.brushed,s*4.5,0,-.86,.74,1.16,2.31,.2);
    box(m.brushed,s*3.1,L-4,-1.62,.5,1.57,1.26,.16);
  }
  strut(mount,m.brushed,[-6,0,0],[6,0,0],.48);
  const shape=new THREE.Shape();
  shape.moveTo(-half,.58);shape.lineTo(-half,L-13);
  shape.bezierCurveTo(-half,L-5,-4,L,0,L);
  shape.bezierCurveTo(4,L,half,L-5,half,L-13);
  shape.lineTo(half,.58);shape.closePath();
  const pad=new THREE.ExtrudeGeometry(shape,{depth:.76,bevelThickness:.13,bevelSize:.14,bevelSegments:3});
  meshAt(pad,fabricMat(m.design.contrast),0,0,-.38,board);
  const rim=shape.getPoints(16).map(p=>new THREE.Vector3(p.x,p.y,0));
  meshAt(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim,true),110,.14,8,true),m.casework,0,0,0,board);
  // Non-slip feet rest on the counter when deployed.
  for(const x of [-4.5,4.5])for(const y of [3,26]){
    const foot=houseTools(board).cyl(m.shadow,x,y,.89,.62,2*(b.y-f.top-.89));
    foot.rotation.x=Math.PI/2;
  }
  batchParts(mount);batchParts(board);
  return board;
}
