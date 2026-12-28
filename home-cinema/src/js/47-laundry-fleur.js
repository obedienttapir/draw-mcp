// Fleur. H is measured from the entrance. Both tall units are shallower
// than the machine counter, so the existing switch and casing stay exposed.
function fleurCupboards(parent,m,f){
  const p=f.storage,{start:a,split:b,end:c}=p;
  const d=m.shop?.modules[0].face??p.depth,hinge=m.shop?.h.post??p.hinge;
  const g=laundryGroup(parent,'H · fitted cupboards');
  const {box}=houseTools(g),high=f.towerHeight;
  span(g,m.shadow,a,c,0,4,.1,d-3,.05);
  if(f.carry)fleurBasketCabinet(g,m,f);
  else laundryDressBay(g,m,{...f,towerStart:a,towerEnd:b});
  const flap=fleurLinenShelf(g,m,f);
  const drawers=fleurDrawers(g,m,f);
  if(m.shop){
    span(g,m.casework,0,a,4,83,22.125,22.875,.04);
    span(g,m.casework,a,hinge,4,p.shelf,22.75,22.875,.035);
  }else span(g,m.casework,a,hinge,4,high,.15,d-.1,.045);
  // A bi-fold leaf reaches half the distance of a single door. The hinge
  // lies on the back edge so the two backs face each other when folded.
  const half=(b-hinge)/2;
  const first=laundryGroup(g,'H · cupboard hinge',hinge,0,d-.75);
  const next=laundryGroup(first,'H · cupboard fold',half,0,0);
  if(m.shop){
    harbourFront(first,m,'H1a',0,4,.75);
    harbourFront(next,m,'H1b',0,4,.75);
  }else{
    laundryFront(first,m,0,half,4,p.shelf,.75,'none');
    laundryFront(next,m,0,half,4,p.shelf,.75,'right');
  }
  for(const h of m.shop?[8,26,48,72]:[8,40,72])houseTools(next).cyl(m.brushed,0,h,.005,.105,2.94);
  if(m.shop){
    for(const side of [b,c-.75])span(g,m.casework,side,side+.75,4,high,.5,22.75,.05);
    span(g,m.wood,b+.75,c-.75,4,high,.5,1.25,.05);
    for(const z of [2.625,82.75])span(g,m.wood,b+.75,c-.75,z,z+.75,1.25,22.75,.05);
    span(g,m.casework,0,c,high,laundry.ceiling,22.875,d,.04);
    span(g,m.casework,0,c,high-1.25,high,23,23.75,.07);
  }else{
    for(const side of [b,c-.75])span(g,m.casework,side,side+.75,4,high,.15,d-.76,.05);
    span(g,m.pale,b+.75,c-.75,4,high,.14,1.1,.05);
    span(g,m.casework,a,c,high,laundry.ceiling,.15,d,.04);
    span(g,m.casework,a,c,high-1.25,high,.08,d+.47,.09);
    span(g,m.casework,a,c,high-.55,high,.04,d+.81,.08);
  }
  const rack=laundryGroup(g,'H · sliding supply tower');
  const r=houseTools(rack),x=(b+c)/2;
  if(m.shop){
    harbourFront(rack,m,'H2a',b,4,d);
    harbourFront(rack,m,'H2b',b,40,d);
  }else{
    laundryFront(rack,m,b,c,4,40,d,'horizontal');
    laundryFront(rack,m,b,c,40,high-1.31,d,'none');
  }
  // The two panels are fixed to a single full-height cassette.
  if(m.shop){
    for(const z of [2.375,22.125])span(rack,m.wood,b+1.125,c-1.125,5.375,80.5,z,z+.75,.06);
  }else{
    span(rack,m.pale,b+.97,c-.97,4.85,82.54,d-1.22,d-.71,.06);
    span(rack,m.pale,b+.97,c-.97,4.85,82.54,2.85,3.55,.06);
  }
  for(const y of m.shop?[4.25,81.65]:[4.25,82.38]){
    box(m.stainless,x,y+.1,12.4,3.11,.51,20.55,.05);
    r.box(m.stainless,x,y+.12,12.65,2.6,.48,20,.04);
  }
  const heights=m.shop?m.shop.h.rackLevels.map(z=>z-.75):[5.35,21.6,35.25,49.2,63.7,75.9];
  for(const y of heights){
    if(m.shop){
      span(rack,m.wood,b+1.125,c-1.125,y,y+.75,3.125,22.125,.07);
      for(const u of [b+1.25,c-1.25]){
        r.box(m.wood,u,y+1.375,12.625,.25,1.25,19,.055);
        strut(rack,m.brushed,[u,y+2.75,3.125],[u,y+2.75,22.125],.12);
      }
    }else{
      span(rack,m.pale,b+1,c-1,y,y+.73,3.4,d-1.05,.09);
      for(const u of [b+1.07,c-1.07]){
        r.box(m.wood,u,y+.74,12.94,.18,1.44,18.94,.08);
        strut(rack,m.brushed,[u,y+2.52,3.4],[u,y+2.52,d-1.05],.12);
      }
    }
  }
  for(const [j,y] of heights.entries()){
    if(!j){
      // Low carry bin, with a separate rolled lip and a wire handle.
      r.box(m.casework,x,y+5.64,13,6.83,9.83,15.8,.65);
      r.box(m.shadow,x,y+10.57,13,6.6,.09,15.32,.11);
      for(const s of [-1,1]){
        r.box(m.casework,x+s*3.43,y+10.45,13,.34,.65,15.95,.16);
        r.box(m.casework,x,y+10.45,13+s*7.87,7,.65,.33,.15);
      }
      laundryPipe(rack,m.stainless,[[x+3.5,y+8,9],[x+3.6,y+10,9],[x+3,y+12.8,11],[x-3,y+12.8,11],[x-3.5,y+8,9]],.12);
    }else if(j===5){
      for(let i=0;i<(m.shop?2:3);i++)r.box(i%2?m.casework:m.slab,x,y+1.6+1.66*i,12.5,6.8,1.65,15,.6);
    }else{
      for(let i=0;i<3;i++){
        const tint=[m.casework,m.enamel,m.wood,r.mat('#658199')][(i+j)%4];
        laundryBottle(rack,m,x,y+.73,7+5.85*i,8.05+((j+i)%3)*1.15,tint,j===3);
      }
    }
  }
  for(const part of [first,next,rack,g])batchParts(part);
  const cap=span(parent,m.casework,a,c,0,37,.1,d,.11);
  cap.name='H · tall units in cutaway';
  return {g,first,next,rack,flap,drawers,cap,p};
}

// D gets two independent full-extension drawers. All the moving parts,
// including the maple box, fabric bag and handle, share a local origin.
function fleurHampers(g,m,f){
  const {sinkBase:a,binWidth:w}=f.storage,b=f.towerEnd;
  if(m.shop){
    for(const x of [a,b-.75])span(g,m.casework,x,x+.75,4,34.75,.5,21.875,.04);
    span(g,m.wood,a+.75,b-.75,4,34.75,.5,1,.035);
    span(g,m.wood,a+.75,b-.75,4,4.75,1,21.875,.04);
    span(g,m.wood,a+w-.375,a+w+.375,4.75,27.875,1,21.875,.04);
    span(g,m.wood,a+.75,b-.75,27.875,28.625,1,21.875,.04);
    for(const d of [1,18.875])span(g,m.wood,a+.75,b-.75,34,34.75,d,d+3,.04);
  }else{
    for(const u of [a,a+w-.34,b-.68])span(g,m.casework,u,u+.68,4,28.65,.42,21.86,.035);
    span(g,m.wood,a,b,4,4.61,.53,21.92,.06);
    span(g,m.wood,a,b,4,28.65,.3,.79,.04);
  }
  return ['Lights','Darks'].map((label,i)=>{
    const x=a+w*(i+.5),side=w/2-1.13;
    const bin=laundryGroup(g,'D · '+label+' hamper',x,0,0);
    const {box}=houseTools(bin);
    const liner=fabricMat(i?'#a8bac9':'#fff8ea');
    const border=fabricMat(i?'#d6e1e7':'#f1e5ce');
    let shift=0;
    if(m.shop)shift=harbourHamper(bin,m,i,x,liner,border);
    else{
      laundryFront(bin,m,-w/2,w/2,4,28.6,22.7);
      span(bin,m.wood,-side,side,5.5,6,2.75,21.92,.05);
      for(const s of [-1,1]){
        box(m.wood,s*(side-.24),14.72,12.32,.48,18.44,19.1,.1);
        box(liner,s*(side-.58),16.52,12.32,.21,20.8,18.5,.1);
        box(liner,0,16.52,12.32+s*9.02,side*2-.99,20.86,.28,.1);
        box(border,s*(side-.48),26.7,12.32,.87,1.47,18.9,.41);
        box(border,0,26.7,12.32+s*9.03,side*2-.31,1.47,.87,.41);
        box(m.stainless,s*(side-.88),5.12,12.2,.94,.65,19.44,.07);
        box(m.stainless,s*(side+.1),7.3,12.22,.21,1.14,19.2,.06);
      }
      box(m.wood,0,14.76,3.03,2*side,18.52,.55,.07);
      box(liner,0,6.18,12.28,2*side-.92,.38,18.3,.18);
    }
    const tones=i?['#3b5165','#586882','#7288a2']:['#c6c5bf','#f7efde','#eaded0'];
    for(let j=0;j<7;j++){
      const cloth=fabricMat(tones[j%3]);
      const bundle=m.shop?box(cloth,shift+.19*Math.sin(j*2),17.8+j*.54,8.76+(j%3)*4.6,7.3,3.18,4.36,1.1):
        box(cloth,.22*Math.sin(j*2),19.6+j*.56,6.65+(j%3)*5.47,7.7,3.78,5.25,1.29);
      bundle.rotation.z=Math.sin(j*3.5)*.18;bundle.rotation.y=Math.cos(j*4)*.12;
    }
    batchParts(bin);
    return bin;
  });
}

// Opening a drawer changes neither the room layout nor the walk footprint.
function moveFleurDrawer(part,travel){
  part.drawer.position.z=travel;
  part.guide.position.z=travel/2;
}
function syncFleur(fx,cut){
  const {g,first,next,rack,cap,p,drawers,flap,full}=fx.storage;
  const view=roomKey===5&&mode==='orbit'?shot:'';
  const opened=fleurOpenings(view,p,full);
  g.visible=!cut||isFleurView(view);cap.visible=!g.visible;
  first.rotation.y=-opened.dress*DEG;next.rotation.y=2*opened.dress*DEG;
  flap.rotation.x=-opened.flap*DEG;
  rack.position.z=opened.rack;
  drawers.forEach((part,i)=>moveFleurDrawer(part,opened.drawers[i]));
  fx.tower.doors.forEach((door,i)=>door.rotation.y=(i?1:-1)*opened.basin*DEG);
  moveFleurDrawer(fx.tower.utility,opened.utility);
  fx.tower.bins.forEach((bin,i)=>bin.position.z=opened.bins[i]);
  for(const o of fx.upper.children){
    const home=o.userData.parking;
    if(!home)continue;
    if(o.name==='H · 36″ shirt')o.visible=!!state.fleurShirts;
    o.position.x=state.ironingOpen?home.park:home.x;
    o.rotation.y=state.ironingOpen?-Math.PI/2:home.rot;
  }
}
