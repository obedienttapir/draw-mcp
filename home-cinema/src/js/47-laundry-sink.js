// Local X on D runs from E toward C. The bowl is centred on the fixed
// rough-in, just below the 40″ sill. Positive depth is into the room.
function laundrySink(g,m,f){
  const L=laundry,s=L.far-L.drainZ,id=m.design.id;
  const {box,cyl,mat,plant,white}=houseTools(g);
  const steel=id==='confetti',finish=steel?m.stainless:m.enamel;
  const bridge=id==='tidepool'||id==='celeste'||id==='fleur';
  const {towerStart:a,towerEnd:b,sinkDepth:d}=f;
  const {brushed,shadow,slab}=m;
  const spec=m.shop?.d.sink;
  const width=spec?.width??(steel?24:26),l=s-width/2,r=s+width/2;
  // A recessed toe kick and a pair of service doors below a deep bowl.
  span(g,shadow,.95,b-.42,0,4.3,.4,19.1,.06);
  const split=f.storage?.sinkBase??(steel?34:30);
  if(!f.storage){
    span(g,shadow,.55,a,4,22.85,.55,21.86,.1);
    laundryFront(g,m,.55,s,4,22.7,22.7,'right');
    laundryFront(g,m,s,split,4,22.7,22.7,'left');
  }
  if(spec){
    for(const x of [.5,split-.75])span(g,m.casework,x,x+.75,4,spec.rim,.5,21.875,.05);
    for(const x of [0,b])span(g,m.casework,x,x+.5,4,spec.rim,22,22.75,.035);
  }else for(const x of [.55,split-.6,a-.73])span(g,m.casework,x,x+.65,4,34.72,.5,21.83,.06);
  if(spec){
    for(const [p,q] of [[.5,l-.125],[r+.125,split]])span(g,m.casework,p,q,22.75,spec.rim,22,22.75,.055);
  }else if(!steel){
    for(const [p,q] of [[.55,l],[r,split]])span(g,m.casework,p,q,22.7,34.87,.5,22.49,.09);
  }else{
    span(g,shadow,.55,split,22.69,34.8,20.6,21.9,.06);
    laundryFront(g,m,.55,split,22.7,34.8,22.7);
  }
  if(f.storage){
    if(!spec)span(g,m.casework,split,split+.68,28.65,34.78,.5,21.83,.06);
  }
  else if(a-split>5){
    span(g,shadow,split,a,22.7,34.88,.5,21.79,.06);
    for(const [u,v] of [[4,16],[16,27],[27,34.8]])laundryFront(g,m,split,a,u,v,22.7);
  }else span(g,m.casework,split,a,4,34.8,.5,22.59,.08);

  // Worktop cut around the basin. Inside and outside of the sink are
  // separate surfaces, with a radiused floor, a real rim and a strainer.
  const deck=(x0,x1,z0,z1)=>span(g,slab,x0,x1,spec?.rim??34.8,36,z0,z1,.095);
  const edge=steel?1.03:0;
  if(spec)harbourTop(g,m,true);
  else{
    deck(.45,a,.1,steel?6:5);
    deck(.45,l+edge,steel?6:5,d);deck(r-edge,a,steel?6:5,d);
  }
  if(steel){
    deck(l+edge,r-edge,d-3,d);
    for(let i=0;i<6;i++)box(mat('#b49376'),r+4.83,36.015,7.3+2.32*i,10.61,.046,.17,.02);
  }
  const front=spec?.front??(steel?d-2:d),back=spec?.back??5,H=spec?.rim??(steel?34.77:36.18);
  const low=spec?.bottom??23.45,wall=spec?(width-spec.bowlW)/2:steel?.75:1.05;
  const strainer=spec?0:-1.31;
  const sink=laundryGroup(g,'D · deep basin',s,0,(front+back)/2);
  const depth=front-back;
  function perimeter(w,h,rad){
    const pts=[];
    for(let k=0;k<4;k++){
      const cx=(k===0||k===3?1:-1)*(w/2-rad),cy=(k<2?1:-1)*(h/2-rad);
      for(let j=0;j<=8;j++){
        const angle=(k+j/8)*Math.PI/2;
        pts.push([cx+rad*Math.cos(angle),cy+rad*Math.sin(angle)]);
      }
      // Sample the straight front as well as its two radiused corners.
      if(spec&&k===0)for(let j=1;j<176;j++)pts.push([cx*(1-j/88),h/2]);
    }
    return pts;
  }
  const vv=[],ii=[];
  const rows=[[0,low+.31],[0,H-.23],[.085,H-.06],[.21,H],[wall-.17,H],
    [wall-.04,H-.06],[wall,H-.2],[wall+.25,low+2.6],[wall+.43,low+1.7],
    [wall+.86,low+1.16],[wall+1.29,low+.98],[wall+1.92,low+.93]];
  if(spec){
    rows.splice(0,1,[.09,low],[0,low+.16,1],[0,H-1.37,1],[0,H-1.17,.92],
      [0,H-1.02,.65],[0,H-.92,.28],[0,H-.9]);
  }
  rows.forEach(([inset,y,flute=0],j)=>{
    const p=perimeter(width-inset*2,depth-inset*2,1.48);
    p.forEach(([x,z],i)=>{
      // A shallow cove keeps the tips on the specified apron plane.
      if(flute&&i>=8&&i<=184){
        const distance=Math.abs(x-1.85*Math.round(x/1.85));
        if(distance<.4)z-=flute*.19*Math.sqrt(1-(distance/.4)**2);
      }
      vv.push(x,y,z);
      if(j){
        const a=(j-1)*p.length+i,b=(j-1)*p.length+(i+1)%p.length;
        ii.push(a,a+p.length,b,b,a+p.length,b+p.length);
      }
    });
  });
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vv,3));
  geo.setIndex(ii);geo.computeVertexNormals();
  meshAt(geo,finish,0,0,0,sink);
  const t=houseTools(sink);
  t.box(finish,0,low+.41,0,width-2*wall-1.74,1.04,depth-2*wall-1.74,.48);
  if(f.storage&&!spec){
    for(let j=-5;j<=5;j++)t.box(finish,j*2.02,(H+low)/2,depth/2-.03,1.43,H-low-.95,.56,.27);
  }else if(!spec&&bridge){
    for(let j=-13;j<=13;j++)t.box(finish,j*.825,(H+low)/2,depth/2-.04,.8,H-low-.67,.48,.22);
  }
  t.cyl(m.stainless,0,low+.994,strainer,1.97,.14);
  t.cyl(mat('#45403b'),0,low+1.08,strainer,1.52,.065);
  t.cyl(m.stainless,0,low+1.14,strainer,1.28,.08);
  for(let j=0;j<8;j++)t.cyl(shadow,Math.sin(j*.785)*.92,low+1.19,Math.cos(j*.785)*.92+strainer,.13,.04);
  if(steel||id==='bloom'){
    laundryBottle(g,m,r+4,36,4.8,8,m.pale,true);
    plant(r+7.9,36,10.4,.55);
  }
  // Connect the trap directly below the bowl strainer.
  if(!f.storage)laundryPipe(g,m.stainless,[[s,low+1,12],[s,17,12],[s,11,12],[s,10.4,9],[s,14,6],[s,14,0]],.79);
  const arc=steel?m.stainless:brushed;
  if(spec)harbourTap(g,m);
  else if(bridge){
    for(const k of [-1,1]){
      const x=s+k*4;
      cyl(arc,x,36.27,2.7,1.29,.54);
      cyl(arc,x,38.58,2.7,.61,4.66);
      cyl(arc,x,41.4,2.7,.31,1.21);
      box(arc,x,42,2.7,2.93,.37,.39,.16);
      box(arc,x,42,2.7,.39,.37,2.93,.16);
      cyl(white,x,42.21,2.7,.48,.24);
    }
    strut(g,arc,[s-4,39.33,2.7],[s+4,39.33,2.7],.42);
  }else{
    cyl(arc,s,36.22,2.7,1.4,.43);cyl(arc,s,38.5,2.7,.94,4.92);
    strut(g,arc,[s,39.2,2.7],[s+1.76,39.2,2.7],.65);
    strut(g,arc,[s+1.76,39.2,2.7],[s+1.76,42.7,3.38],.18);
  }
  if(!spec){
    laundryPipe(g,arc,[[s,bridge?39.33:40,2.7],[s,46.9,2.7],[s,50.84,4.25],
      [s,52.18,7.4],[s,50.9,10.65],[s,47.19,12],[s,45.05,12]],steel?.57:.46,44);
    cyl(arc,s,45,12,steel?.85:.68,steel?3.12:1.42);
    cyl(shadow,s,steel?43.43:44.26,12,.52,.16);
  }

  const base=f.storage&&fleurVanity(g,m,f,s,(front+back)/2+strainer,spec);
  fleurOakGrain(g,m);batchParts(sink);batchParts(g);
  const upper=laundryGroup(g,'D · niche and upright cupboard');
  laundryTower(upper,m,f);
  if(base)return {upper,...base};
  const cut=span(g,m.casework,a,b,4,36,.52,22.7,.08);
  cut.name='D · cupboard in cutaway';
  if(f.bay){
    // In plan, expose the drip tray at the foot of the open bay.
    cut.scale.y=.5/32;cut.position.y=f.bay.tray-.25;
    cut.material=m.slab;
  }
  cut.visible=false;
  return {upper,cut};
}
function laundryTower(g,m,f){
  const N=laundry.niche,{box,cyl,plant,white}=houseTools(g);
  const {towerStart:a,towerEnd:b,towerHeight:high}=f;
  const {brushed,shadow,wood,slab}=m;
  const id=m.design.id,steel=id==='confetti';
  // Respect all four edges of the recess. Shelves are inside the niche.
  const u=N.left,v=u+N.width;
  if(f.storage)fleurSinkSurround(g,m,f);
  else laundrySplash(g,laundryPorcelain(m.design),u,v,N.sill,N.sill+N.height,-N.depth+.08,f.bay);
  if(m.shop)span(g,slab,u+.125,v-.125,N.sill,N.sill+.625,-10.75,.5,.06);
  else span(g,slab,u,v,N.sill,N.sill+.59,-N.depth,.56,.06);
  for(const y of [57,70]){
    if(m.shop)span(g,slab,u+.125,v-.125,y,y+.875,-10.75,-.375,.08);
    else span(g,f.storage?slab:wood,u,v,y,y+.84,-N.depth,-.35,.09);
    span(g,m.light,u+.4,v-.4,y-.09,y,-2,-1.1,.035);
  }
  span(g,m.light,u+.35,v-.35,81.81,81.99,-1.6,-.8,.035);
  laundryBottle(g,m,u+3,40.59,-3.1,7.4,m.pale,true);
  laundryBottle(g,m,u+6.4,40.59,-3.3,6.74,m.casework,true);
  plant(v-4.8,57.84,-4.7,.55);
  laundryStack(g,m,u+6.7,57.84,-5.11,11,3);
  for(const [i,h] of [7,8.8,6.53].entries()){
    const x=u+4.7+6.57*i;
    cyl(i===1?m.pale:white,x,70.84+h/2,-5,2.52,h);
    cyl(wood,x,71.16+h,-5,2.59,.66);
    cyl(brushed,x,71.67+h,-5,.43,.43);
  }
  if(f.storage){
    fleurOakGrain(g,m);batchParts(g);return;
  }
  if(f.bay){
    laundryDressBay(g,m,f);
    batchParts(g);
    return;
  }
  // A single upright, with the useful width chosen for each scheme.
  span(g,shadow,a,b,4,high,.52,steel?11:21.88,.06);
  for(const x of [a+.37,b-.37])box(m.casework,x,(high+4)/2,11.57,.74,high-4,22.19,.075);
  if(steel){
    // Full-width door below the open shelves, and a cupboard above.
    for(const [y0,y1] of [[4,39],[69,high]]){
      span(g,shadow,a+.5,b-.5,y0,y1,11,21.88,.04);
      laundryFront(g,m,a,b,y0,y1,22.7,y0===4?'horizontal':'low');
    }
    span(g,wood,a+.65,b-.65,39,69,11,11.8,.04);
    for(const h of [39,53.6,68.15])span(g,wood,a+.67,b-.67,h,h+.85,11.5,22.6,.06);
    laundryStack(g,m,(a+b)/2,39.85,17.47,12.5,5);
    for(const u of [-4.1,.2,4.46])laundryBottle(g,m,(a+b)/2+u,54.45,17.5,u<0?10:8.5,u<0?white:m.pale);
  }else{
    if(id==='tidepool'){
      laundryFront(g,m,a,(a+b)/2,4,high,22.7,'right');
      laundryFront(g,m,(a+b)/2,b,4,high,22.7,'left');
    }else{
      laundryFront(g,m,a,b,4,65,22.7,'left');
      laundryFront(g,m,a,b,65,high,22.7,'low',m.pale);
    }
  }
  batchParts(g);
}
