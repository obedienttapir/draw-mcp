// Fleur's drawers use the local wall frame. The box and its contents
// follow the face. The intermediate slide moves half as far as the box.
function fleurDrawer(parent,m,name,a,b,lo,hi,z,depth,fill,ref){
  const x=(a+b)/2,half=(b-a)/2,edge=half-1.25,height=hi-lo;
  const drawer=laundryGroup(parent,name,x,lo,0);
  const guide=laundryGroup(parent,name+' · slide',x,lo,0);
  const {box}=houseTools(drawer);
  const spec=m.shop?.boxes.find(b=>b.id===ref);
  const end=z-(spec ? .75 : .72),start=end-depth,mid=(start+end)/2;
  const floor=spec?spec.bottom-lo:.95,bed=spec?floor+.5:1.41,side=spec ? .5 : .44;
  const rim=spec?floor+spec.height:Math.min(height-1.06,1.41+(height-1.41)*.74);
  const axis=spec?spec.runner-lo:1.86;
  if(m.shop)harbourFront(drawer,m,ref,-half,0,z);
  else laundryFront(drawer,m,-half,half,0,height,z,'middle');
  span(drawer,m.wood,-edge,edge,floor,bed,start,end,.065);
  for(const sign of [-1,1]){
    box(m.wood,sign*(edge-side/2),(rim+bed)/2,mid,side,rim-bed,depth,.06);
    box(m.wood,0,(rim+bed)/2,mid+sign*(depth-side)/2,2*(edge-side),rim-bed,side,.04);
    const rail=edge+.25;
    houseTools(parent).box(m.stainless,x+sign*(rail+.16),lo+axis,mid,.16,spec?1.79:1.36,depth,.045);
    houseTools(guide).box(m.shadow,sign*rail,axis,mid,.16,1.04,depth,.045);
    box(m.stainless,sign*(rail-.16),axis,mid,.18,.78,depth,.045);
    for(const t of [start+1.3,end-1.3]){
      const pin=houseTools(drawer).cyl(m.shadow,sign*(edge+.18),axis,t,.12,.03);
      pin.rotation.z=Math.PI/2;
    }
  }
  const tray=laundryGroup(drawer,name+' · contents',0,bed,mid);
  fill(tray,edge-side,depth/2-side);
  batchParts(tray);batchParts(drawer);batchParts(guide);
  return {drawer,guide,depth};
}

function fleurLinenShelf(g,m,f){
  const {start:a,split:b}=f.storage,d=m.shop?.modules[0].face??f.storage.depth;
  const y=f.storage.shelf,h=m.shop?.h.faceTop??f.towerHeight-1.31,mid=(a+b)/2;
  span(g,m.wood,a+.75,b-.75,y,h,.55,1.29,.04);
  span(g,m.casework,a+.75,b-.75,h-.46,h,1.29,d-.77,.04);
  for(const dx of [-4.84,4.84])laundryStack(g,m,mid+dx,y+.75,d-6.12,8.95,2);
  const door=laundryGroup(g,'H · linen flap',mid,h,d);
  if(m.shop)harbourFront(door,m,'H1c',a-mid,y-h,0);
  else laundryFront(door,m,a-mid,b-mid,y-h,0,0,'low');
  // The upper pivot lifts the panel outward beneath the crown moulding.
  for(const s of [-1,1]){
    const x=s*8.47;
    strut(door,m.stainless,[x-1,-.13,-.14],[x+1,-.13,-.14],.17);
    houseTools(door).box(m.stainless,x,-.87,-.69,1.65,1.27,.1,.04);
  }
  batchParts(door);
  return door;
}

// Small rolled linens have a bound outer edge and a visible spiral fold.
function fleurRoll(g,x,z,h,r,tone){
  const {cyl}=houseTools(g),cloth=fabricMat(tone);
  cyl(cloth,x,h/2,z,r,h);
  const points=[];
  for(let i=0;i<=42;i++){
    const rad=r*(.93-.82*i/42),a=14.5*i/42;
    points.push([x+rad*Math.cos(a),h,z+rad*Math.sin(a)]);
  }
  laundryPipe(g,fabricMat(css(shade(tone,-.13))),points,.063,52);
}
function fleurBrush(g,m,x,z,y=0){
  const {box,mat}=houseTools(g);
  box(m.wood,x,y+1.13,z,2.15,.64,5.1,.32);
  box(m.wood,x,y+1.72,z,.89,.68,4.07,.31);
  for(let i=-2;i<=2;i++)for(let j=-4;j<=4;j++)
    box(mat('#d5b48a'),x+i*.374,y+.41,z+j*.52,.29,.82,.42,.1);
}
function fleurPegs(g,m,x,z){
  const {box}=houseTools(g);
  for(let i=-2;i<=2;i++){
    const u=x+i*.73;
    for(const k of [-1,1]){
      const side=box(m.wood,u,.48+k*.19,z,.51,.33,3.45,.09);
      side.rotation.x=k*.042;
    }
    box(m.stainless,u,.49,z-.19,.56,.81,.19,.075);
    strut(g,m.stainless,[u-.31,.49,z-.18],[u+.31,.49,z-.18],.16);
  }
}
function fleurDrawers(g,m,f){
  const {left:a,baseEnd:b,storage:p}=f;
  span(g,m.wood,a+.76,b-.76,4,38.95,6.3,6.96,.055);
  span(g,m.casework,a+.76,b-.76,4,4.72,6.96,31.64,.055);
  const make=(name,lo,hi,fill)=>fleurDrawer(g,m,'H · '+name+' drawer',a,b,lo,hi,m.shop?32.5:32.47,p.drawerTravel,fill,
    {bottom:'H3a',middle:'H3b',top:'H3c'}[name]);
  const towels=make('bottom',4,18,(tray,w,d)=>{
    const colors=['#a2bac8','#eae1d0','#f5f2e9'];
    for(let i=0;i<5;i++)for(let s=0;s<2;s++)
      fleurRoll(tray,(s-.5)*3.77,(i-2)*4.1,9.8-(i+s)%2*.45,1.8,colors[(i+s)%3]);
  });
  const drying=make('middle',18,30,(tray,w,d)=>{
    const {box,ball}=houseTools(tray);
    box(m.wood,0,2,1.85,2*w,4,.32,.045);
    laundryStack(tray,m,0,0,-4.22,7.33,4);
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){
      const wool=fabricMat(i%2?'#e7dcc6':'#fffcf4');
      ball(wool,(i%2-.5)*3.58,1.72+3.25*j,4.24+Math.floor(i/2)*3.73,1.72,1.71,1.72);
    }
  });
  const tools=make('top',30,38.94,(tray,w,d)=>{
    const {box}=houseTools(tray);
    for(const z of [-3.9,4.58])box(m.wood,0,1.42,z,2*w,2.84,.36,.05);
    for(let i=-1;i<=1;i++)fleurRoll(tray,i*2.48,-7.5,3.15,1.15,i?'#cec5b9':'#86a7ba');
    fleurBrush(tray,m,-1.86,0);
    box(m.wood,-.12,1.42,.34,.3,2.84,8.14,.05);
    for(let i=0;i<2;i++)fleurRoll(tray,1.93,-1.67+i*3.87,3,1.61,i?'#d7e1e3':'#82a1b9');
    for(const x of [-1.88,1.88])fleurPegs(tray,m,x,7.46);
  });
  return [towels,drying,tools];
}
function fleurVanity(g,m,f,s,drainZ,spec){
  const {sinkBase:a,utilityTravel}=f.storage;
  span(g,m.wood,1.2,a-.6,4,4.74,.55,21.9,.06);
  // A front rail and side bearers leave an opening around the waste.
  if(spec){
    // Fluted apron outside, bearing on rated rails inside each gable.
    span(g,m.casework,spec.left-.125,spec.right+.125,22.75,spec.bottom-.125,22,22.75,.06);
    for(const x of [1.25,a-4.25])span(g,m.stainless,x,x+3.5,spec.bottom-1.5,spec.bottom,6.6,21.65,.06);
    for(const z of [4.75,25])span(g,m.wood,1.25,a-.75,z,z+2.5,.5,1.25,.05);
  }else{
    span(g,m.casework,1.2,a-.6,22.72,23.88,19.82,22.6,.06);
    for(const x of [1.2,a-3.1])span(g,m.casework,x,x+2.5,22.72,23.88,.55,19.82,.06);
    span(g,m.casework,1.2,a-.6,4.74,22.72,.14,.53,.04);
  }
  // Keep the original drain and both supply offsets. No shelf passes
  // through the trap. Leave the middle clear to get to the valves.
  const {disc,cyl,mat,box}=houseTools(g);
  const y=laundry.drainY;
  disc(m.stainless,s,y,.62,1.47,.18);
  laundryPipe(g,m.stainless,[[s,spec?spec.bottom+.4:24,drainZ],[s,16,drainZ],[s,10.8,drainZ],
    [s,10.2,drainZ-2.46],[s,y,drainZ-4.6],[s,y,4.1],[s,y,.53]],.78,44);
  for(const h of [21.4,15.8,12.35])cyl(m.stainless,s,h,drainZ,1.04,.67);
  disc(m.stainless,s,y,3.55,1.04,.67);
  for(const k of [-1,1]){
    const x=s+k*3.28;
    disc(m.stainless,x,y+4.6,.58,.89,.35);
    disc(m.brushed,x,y+4.6,1.97,.4,2.56);
    disc(m.stainless,x,y+4.6,3.32,.72,.25);
    disc(mat(k===1?'#5b88b5':'#bc715d'),x,y+4.6,3.48,.26,.12);
    laundryPipe(g,m.stainless,[[x,y+4.6,2.32],[x,20,2.32],[s+k*4,22,2.7],[s+k*4,35,2.7]],.19);
  }
  // Two removable trays sit to either side of the plumbing.
  for(const k of [-1,1]){
    const x=s+k*(spec?9:8.46);
    if(spec){
      box(m.wood,x,5,13,8.5,.5,14,.075);
      for(const sign of [-1,1]){
        box(m.wood,x+sign*4.0625,6.25,13,.375,2,14,.055);
        box(m.wood,x,6.25,13+sign*6.8125,7.75,2,.375,.05);
      }
    }else{
      box(m.wood,x,5,12.5,8.57,.55,14,.12);
      for(const sign of [-1,1]){
        box(m.wood,x+sign*4.1,6.46,12.5,.37,2.66,14,.085);
        box(m.wood,x,6.46,12.5+sign*6.82,7.86,2.66,.36,.07);
      }
    }
    if(k<0){
      laundryBottle(g,m,x-1.83,5.28,14.4,10.7,m.pale,true);
      laundryBottle(g,m,x+1.92,5.28,14.4,8.63,m.enamel);
      laundryBottle(g,m,x,5.28,8.73,10.32,m.enamel,true);
    }else{
      laundryStack(g,m,x,5.28,10.09,7.31,4);
      const bundle=laundryGroup(g,'D · washcloths',x,5.28,16.68);
      for(const sign of [-1,1])fleurRoll(bundle,sign*1.9,0,6.9,1.72,sign===1?'#a8bfca':'#e8dfcf');
      batchParts(bundle);
    }
  }
  const doors=['left','right'].map((side,i)=>{
    const u=i?a:(spec ? .5 : .55),leaf=laundryGroup(g,'D · '+side+' basin door',u,0,spec?22.75:22.7);
    if(spec)harbourFront(leaf,m,i?'D1b':'D1a',i?s-u:0,4,0);
    else laundryFront(leaf,m,i?s-u:0,i?0:s-u,4,22.7,0,i?'left':'right');
    const parts=houseTools(leaf);
    for(const h of spec?[7.125,19.5]:[7.1,19.55]){
      parts.cyl(m.stainless,0,h,0,.105,2.26);
      parts.box(m.stainless,i?-.89:.89,h,-.7,1.37,1.41,.12,.045);
      for(const dy of [-.41,.41])parts.disc(m.shadow,i?-1.21:1.21,h+dy,-.77,.086,.055);
    }
    batchParts(leaf);
    return leaf;
  });
  const utility=fleurDrawer(g,m,'D · utility drawer',a,f.towerEnd,spec?28.625:28.6,spec?34.75:34.8,spec?22.75:22.7,utilityTravel,(tray,w,d)=>{
    const t=houseTools(tray);
    for(const x of [-4.11,3.47])t.box(m.wood,x,1.47,0,.31,2.94,2*d,.045);
    for(const x of [-7.32,-.32,7.05])laundryStack(tray,m,x,0,-4.13,5.82,2);
    t.box(m.wood,0,1.5,.23,2*w,2.94,.35,.06);
    fleurBrush(tray,m,-7.35,4.58);
    for(const x of [-2,1.23])for(const z of [2.77,6.36])fleurRoll(tray,x,z,3.05,1.48,x<0?'#c1d2db':'#efe8da');
    for(const z of [2.56,6.46])fleurPegs(tray,m,7,z);
  },'D2c');
  return {doors,utility,bins:fleurHampers(g,m,f)};
}
