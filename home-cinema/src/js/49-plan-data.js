// Dimensions refer to finished faces, in plan inches. Outlines run clockwise
// from the north edge. The stepped rooms keep their actual floor perimeter.
function planPerimeter(key){
  const L=laundry,G=geom(),r=state.room;
  const [l,s,e,n]=houseRooms[key==='wet'?0:key];
  const wetEdge=[[L.side,-L.near],[L.side,-L.turn],[L.inset,-L.turn],
    [L.inset,-L.far],[L.end,-L.far]];
  const bathEnd=[[recessX,-257],[-155,-257]];
  switch(key){
    case 0:
      return [[l,G.westY],...G.northWall.slice().reverse(),...(e===228?[]:[[e,0],[228,0]]),[228,-216],[157,-216],
        [157,-234],[37,-234],[37,-L.turn],...wetEdge.slice(1),...bathEnd];
    case 1:
      // Show the landing and the upper flight as in the overhead cut.
      return G.outline.slice().reverse().map(([x,y])=>
        [x,y===-r.stairWidth && x>=G.hallEnd?G.uy0:y]);
    case 4:{
      const [,low]=storageSections();
      return [[l,n],[e,n],[e,s],[low[0],s],[low[0],low[3]],[l,low[3]]];
    }
    case 5:return [[L.partition,-L.near],...wetEdge,[L.end,-L.step],[L.partition,-L.step]];
    case 6:return [[l,n],[e,n],[e,-bathStep],[recessX,-bathStep],...bathEnd];
    case 'wet':return [[-155,-L.near],...wetEdge,...bathEnd];
    default:return [[l,n],[e,n],[e,s],[l,s]];
  }
}
function planBounds(points){
  const x=points.map(p=>p[0]),y=points.map(p=>p[1]);
  return [Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)];
}
function planInches(value){
  // Halving a quarter-inch run (the two hampers) produces exact eighths.
  // For computed values keep the planner's usual quarter-inch precision.
  const v=Math.abs(value),ticks=Number.isInteger(v*8)?v*8:Math.round(v*4)*2;
  return (value<0?'−':'')+Math.floor(ticks/8)+['','⅛','¼','⅜','½','⅝','¾','⅞'][ticks%8]+'″';
}
function planLength(v,inches){
  return inches||v<12?planInches(v):ftin(v).replace('′-0″','′').replace('′-','′ ');
}
function planArea(points){
  const twice=points.reduce((sum,[x,y],i)=>{
    const [a,b]=points.at(i-1);
    return sum+a*y-b*x;
  },0);
  return (Math.abs(twice)/288).toFixed(1)+' ft²';
}
// The schedule carries extra context (heights, individual openings and short
// offsets) without crowding the chains around the drawing.
function planData(key,inches=false){
  const G=geom(),r=state.room,L=laundry,b=G.bay,f=state.fireplace;
  const outline=planPerimeter(key),bounds=planBounds(outline);
  const [l,s,e,n]=bounds,fmt=v=>planLength(v,inches),u=planInches;
  const pair=(a,b)=>u(a)+' × '+u(b),size=(w,d)=>fmt(w)+' × '+fmt(d);
  const rooms=[1,2,7,6,5,3,4].map(id=>{
    const [x,y,a,c]=houseRooms[id];
    return {id,name:houseNames[id],w:a-x,d:c-y,size:size(a-x,c-y)};
  });
  const title=key==='wet'?'Bath + laundry':key?houseNames[key]:'Basement';
  const extent=key===1?size(r.width,r.depth):size(e-l,n-s);
  const subtitle=extent+(key===0||key==='wet'?' · model span':' · '+fmt(key===5?L.ceiling:key===4?66:r.ceiling)+(key===4?' low':' high'));
  const sections=[],add=(title,...rows)=>sections.push({title,rows});
  const opening=u(b[5][0]-b[0][0]),face=u(b[3][0]-b[2][0]);
  const returns=[b[1][1]-b[0][1],b[4][1]-b[5][1]];
  if(key===0){
    add('Room spans',...rooms.map(o=>[o.name,o.size]));
    add('TV alcove',['Opening',opening],['Flat wall',face],['Straight returns',returns.map(u).join(' / ')],
      ['Depths',[r.depth-G.westY,r.depth-G.mainY].map(u).join(' / ')]);
    add('Openings',['Bedroom & bath',u(32)],['Laundry',u(L.door)],['Furnace',u(32)],['Storage',u(26)],['To cinema',u(G.oy0-G.oy1)]);
    add('Ceilings',['Main ceiling',fmt(r.ceiling)],['Laundry',u(L.ceiling)],['Storage',u(86)+' / '+u(66)]);
  }else if(key===1){
    const screen=tvDims(state.tv.size),gap=(b[3][0]-b[2][0]-screen.w-.5)/2;
    add('TV alcove',['Opening',opening],['Flat wall',face],['Side depths',u(r.depth-G.westY)+' / '+u(r.bayDepth)],
      ['Left return',u(returns[0])],['Right return',u(returns[1])],['45° cuts¹',u(G.a)+' / '+u(G.aRight)],
      ['Left shoulder',u(r.bayLeft)],['Exterior jog',u(r.width-r.bayRight)],['Clear height',u(r.soffitBottom)],
      ['Soffit depth',u(r.soffitDepth)],['Wall centre²',u(G.tvX)],['TV with bezel',pair(screen.w+.5,screen.h+.5)],
      ['TV side gaps',u(gap+state.tv.offset)+' / '+u(gap-state.tv.offset)]);
    add('Fireplace',['Wall run',u(G.westY)],['Beam face',u(G.westY-r.pilasterD)],['Beam bump',pair(r.pilasterW,r.pilasterD)],
      ['Beam centre',u(r.beamX)],['Fireplace',pair(f.width,f.height)],['Centre',u(f.center)],['Sill',u(f.bottom)],
      ['Transoms',2+' × '+u(r.transomW)],['Bulkhead',u(r.beamBottom)+' high'],['Nook',u(r.boxX)]);
    add('Stairs & hall',['First riser',u(r.stairStart-r.boxX)],['Solid wall',u(r.width-G.wallX)],['To panel foot',u(r.width-G.kneeX)],
      ['Knee height',u(r.stairKnee)],['Flights',u(r.stairWidth)+' / '+u(G.uy1-G.uy0)],
      ['Risers',G.landingStep+' + '+G.upperSteps],['Hall',pair(G.hallEnd-r.boxX,r.hallDepth)],
      ['Wall to opening',u(-G.oy0)],['Clear passage',u(G.oy0-G.oy1)],['Closet offset',u(r.closetDoor)],
      ['Floor to floor',u(r.floorToFloor)],['Rise / run',u(G.riserH)+' / '+u(G.run)],['Landing height',u(G.landingStep*G.riserH)]);
  }else if(key===2){
    add('Bedroom',['Clear width',u(e-l)],['Wall depth',u(n-s)],['Door',pair(32,80)],
      ['North window',pair(56,24)],['West window',pair(56,24)],['Window sill',u(74)]);
    add('Shared wall',['Transoms',2+' × '+pair(r.transomW,r.transomH)],['Between openings',u(r.transomGap)],['Sill',u(r.transomBottom)]);
  }else if(key===3){
    add('Equipment room',['Clear width',u(e-l)],['Wall depth',u(n-s)],['Door',pair(32,80)],
      ['Furnace body',pair(31,34)],['Water heater','Ø '+u(24)],['Tank height',u(61)]);
  }else if(key===4){
    const [high,low]=storageSections();
    add('Below stairs',['Entry width',u(e-l)],['Narrow width',u(low[2]-low[0])],['Door',pair(26,80)],
      ['Front run',u(high[3]-high[1])],['Rear run',u(low[3]-low[1])],['Step',u(low[0]-l)],
      ['Entry height',u(86)],['Low height',u(66)],['Door offset',u(r.closetDoor)]);
  }else if(key===5){
    const design=laundryDesign(),fit=design&&laundryFit(design);
    const aisle=L.side-L.unitDepth-L.partition;
    add('Working space',['Door',pair(L.door,80)],['Clear aisle',u(aisle)],['Recess depth',u(L.niche.depth)],
      ...(fit?[['Worktop',pair(fit.right-fit.left,fit.depth)],['Counter height',u(fit.top)],['Sink deck',u(fit.sinkDepth)]]:[]));
    add('Wall runs',...Object.entries(L.edges).map(([k,v])=>[k+' · '+({A:'Hinge',B:'Partition',C:'Step',D:'Sink',E:'End',F:'Return',G:'Setback',H:'Machines',I:'Latch'})[k],u(v)]));
    add('Fixtures',['Each unit',pair(L.unitWidth,L.unitDepth)],['Niche',pair(L.niche.width,L.niche.height)],['Niche sill',u(L.niche.sill)],
      ['Drain from E',u(L.far-L.drainZ)],['Drain height',u(L.drainY)],['Water box on H',u(L.water.left)]);
    if(fit?.carry&&fleurFinish().id==='harbour'){
      const sink=harbourBasin();
      add('Fluted apron',['DeerValley',sink.model],['Body',sink.width+'″ × '+sink.depth+'″'],
        ['Apron depth',u(sink.front)],['Gap to pair',u(harbourMillwork().clear.apron)]);
    }
    if(fit)add('Storage',['Rail length',u(fit.pole)],['Rail to counter',design.rails.map(([, ,y])=>u(y-fit.top)).join(' / ')],
      ['Ironing board',pair(fit.board.length,fit.board.width)],
      ...(fit.carry?[['Clean baskets','2 × '+pair(fit.carry.width,fit.carry.depth)],['Basket height',u(fit.carry.height)],
        ['Shelf heights',fit.carry.levels.map(v=>u(v)).join(' / ')],['Shelf clearance',u(fit.carry.clear)]]:[]),
      ...(fit.bay?[['Dress drop',u(fit.bay.height-fit.bay.tray)]]:[]),
      ...(fit.storage?[['Tall unit',u(fit.storage.closet)],['Pull-out',u(fit.storage.rack)],['Sink allocation',u(fit.storage.sinkBase)],
        ['Hamper bay',u(fit.storage.binWidth)],['Hamper travel',u(fit.storage.hamperTravel)]]:[]));
    if(fit){
      const m=fit.mirror;
      add('Wall E · arch mirror',['Mirror size',pair(m.width,m.height)],
        ['Bottom / top',u(m.bottom)+' / '+u(m.bottom+m.height)],['Clear each side',u(L.inset-m.x-m.width/2)],
        ['Projection',u(m.depth)],['LED backlight',m.kelvin+' K']);
    }
  }else if(key===6){
    add('Bathroom',['Width',u(e-l)],['Depth',u(n-s)],['Door',pair(32,80)],['Shower',pair(recessX-l,257-glassZ)],
      ['Step',pair(e-recessX,257-bathStep)],['Vanity',pair(51.8,22)]);
  }else if(key==='wet'){
    add('Bath + laundry',['Bath door',u(32)],['Laundry door',u(L.door)],['Shower',pair(recessX-l,257-glassZ)],
      ['Sink wall',u(L.edges.D)],['Machines',u(L.edges.H)],['Laundry height',u(L.ceiling)]);
    add('Wall runs',...Object.entries(L.edges).map(([id,v])=>['Laundry '+id,u(v)]));
  }else{
    add('Hall',['Width',u(e-l)],['Depth',u(n-s)],['To cinema',u(G.oy0-G.oy1)],
      ['Bedroom door',u(32)],['Bath door',u(32)],['Laundry door',u(L.door)],['Window',pair(56,24)]);
  }
  if(key===1)sections.at(-1).rows.push(['Area incl. landing',planArea(G.outline)]);
  else if(key==='wet')add('Floor areas',['Bathroom',planArea(planPerimeter(6))],['Laundry',planArea(planPerimeter(5))]);
  else if(key)sections[0].rows.push(['Floor area',planArea(outline)]);
  const note=key===1?'¹ Each 45° cut has equal run and rise. ² Measured from the fireplace wall. Pairs read left to right.':key===5||key==='wet'?
    'D and I use the closed model. The sketch reads '+u(laundryTape.D)+' and '+u(laundryTape.I)+'.':
    'Spans use the model’s room bounds. Check estimated dimensions on site.';
  return {key,title,subtitle,outline,bounds,rooms,sections,note};
}
