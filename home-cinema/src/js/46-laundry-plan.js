// Room 5. Inches from finished inside faces. +z is into the room from the hall,
// +x is left when standing at the threshold. The sketch runs clockwise A → I.
const laundryTape=Object.freeze({
  A:5.5,B:71.25,C:24.5,D:55.5,E:62.75,F:24.5,G:34.25,H:103,I:36.5,
  door:30, ceiling:84.75, nicheDepth:11.25, drainLeft:15.25, drainHeight:14,
});
function solveLaundry(t){
  const near=125, side=33;                     // retain hall and furnace datums
  const turn=near+t.H, far=turn+t.F, inset=side-t.G, end=inset-t.E;
  const step=near+t.B, partition=end+t.C, hinge=partition+t.A, latch=hinge+t.door;
  // Close the two tape chains at the step (D) and the latch-side wall (I).
  const edges={A:t.A,B:t.B,C:t.C,D:far-step,E:t.E,F:t.F,G:t.G,H:t.H,I:side-latch};
  const outline=[[hinge,near],[partition,near],[partition,step],[end,step],
    [end,far],[inset,far],[inset,turn],[side,turn],[side,near],[latch,near]];
  const rects=[[partition,-turn,side,-near],[end,-far,inset,-step],
    [partition,-far,inset,-near],[end,-turn,side,-step]];
  // Facing D, the left edge is the D/E corner. Offsets run toward the hall
  // along -Z. Plumbing projects into the laundry along +X.
  const niche={left:4,width:23,sill:40,height:42,depth:t.nicheDepth};
  niche.zMax=far-niche.left;
  niche.zMin=niche.zMax-niche.width;
  niche.backX=end-niche.depth;
  return {near,side,turn,far,inset,end,step,partition,hinge,latch,edges,outline,rects,
    ceiling:t.ceiling, door:t.door, niche,
    drainX:end, drainY:t.drainHeight, drainZ:far-t.drainLeft,
    // Positions along H are measured from the doorway end. Unlabelled equipment
    // dimensions are photographic estimates, independent of the wall solution.
    units:[41,68.5], unitWidth:27, unitDepth:35.5, unitHeight:38,
    water:{left:43,width:12,height:7,bottom:34},dryerPower:t.H-27,vent:t.H-11,ventY:9};
}
const laundry=solveLaundry(laundryTape);
const bathStep=laundry.step-4;
function onLaundryFloor(x,z){
  return laundry.rects.some(([l,s,r,n])=>x>=l && x<=r && z>=-n && z<=-s);
}
function inAppliance(x,z){
  return laundryObstacles().some(([l,s,r,n])=>x>l&&x<=r&&-z>=s&&-z<n);
}

// Options share the surveyed shell. Positions on H increase to the right
// when facing the machines. Positions on D start in the D/E corner.
const laundryDesigns=[
  {id:'tidepool',name:'Tidepool',paint:'#137376',contrast:'#8fc9bc',metal:'#d6a259',wood:'#c6925d',
   tile:'24″ square porcelain with looping waves',rate:'Two sorting bins',
   sink:'26″ fluted fireclay apron sink with a brass bridge tap',tower:23,
   storage:'Twin pull-out hampers and a deep broom cupboard keep the folding surface clear.',
   rails:[[27,100,70,12.5]]},
  {id:'confetti',name:'Confetti',paint:'#be4d36',contrast:'#efaa8d',metal:'#c3c6c5',wood:'#935633',
   tile:'24 × 48″ porcelain with oversized terrazzo chips',rate:'Longest single rail',
   sink:'24″ stainless undermount with a pull-down spray and drain grooves',tower:17,
   storage:'Three utility drawers, a hamper and open walnut cubbies put everyday supplies within reach.',
   rails:[[10,100,70,12.5]]},
  {id:'bloom',name:'Bloom',paint:'#6960aa',contrast:'#bbb5e6',metal:'#c79a56',wood:'#d0a16f',
   tile:'24″ square porcelain with oversized daisies',rate:'Most hanging space',
   sink:'26″ smooth butter-yellow apron basin with a high arc tap',tower:14,
   storage:'Deep drawers and a slim upright cupboard leave a wider landing beside the basin. Lift the front pole out to reach the back one.',
   rails:[[43,100,70,9.5],[43,100,68,27]]},
  {id:'celeste',name:'Céleste',paint:'#47617f',contrast:'#b7cada',metal:'#c5a374',wood:'#ab805e',
   tile:'Roberto Waterjet reference with blue medallions and charcoal scrolls',rate:'Shirts and long dresses',
   sink:'26″ white apron sink with a champagne brass bridge tap',tower:24,
   storage:'Two hampers and two drawers. The broom cupboard becomes an open dress bay with a removable drip tray.',
   rails:[[27,100,80.25,17]],upperDoors:[4.5,25],
   bay:{height:72.5,tray:4.5,back:3,front:21,shelf:76.5}},
  {id:'fleur',name:'Fleur',paint:'#99b6c8',contrast:'#eef2ef',metal:'#c5a16b',wood:'#c59b70',
   tile:'Six finish palettes with Shoji White walls, ceiling and trim',rate:'Tall storage and sorting',
   sink:'Fluted apron basin, bridge tap and two hamper drawers below a shared utility drawer',
   storage:'A 23″-wide cupboard and a 10″ supply pull-out reach the ceiling beside the 69″ worktop. Open them in Laundry view.',
   rails:[[47,100,80.25,17]],tower:0,
   bay:{height:72.5,tray:4.5,back:3,front:21,shelf:76.5},
   joinery:{closet:23,rack:10,depth:23.65,travel:20,hinge:1.3,angle:85,
     sinkBase:30,hamperTravel:19,sinkPole:78.5,doorAngle:80,flapAngle:88,
     drawerTravel:22,utilityTravel:18}}
];
function laundryDesign(){
  return laundryDesigns.find(o=>o.id===state.laundryDesign);
}
// Inspect either wall with every fitting open. Staggering the drawers
// exposes all three trays while leaving room to look into the hampers.
const fleurOpenViews=['allPair','allSink','allEntry','allEnd','allTop'];
function fleurOpenings(view,p,full=false){
  const all=fleurOpenViews.includes(view);
  const stack=view==='drawers'||all;
  return {
    dress:all||view==='cupboard'?p.angle:0,
    flap:all||view==='linen'?p.flapAngle:0,
    rack:all||view==='supplies'?p.travel:0,
    drawers:['bottom','middle','top'].map((name,i)=>stack?p.drawerTravel-(full?0:i*7):view===name?p.drawerTravel:0),
    basin:all||view==='basin'?p.doorAngle:0,
    utility:all&&!full?10:all||view==='utility'?p.utilityTravel:0,
    bins:['lights','darks'].map(id=>all||view==='hampers'||view===id?p.hamperTravel:0)
  };
}
// Outside sizes include the rim and the recessed handholds. The two wide
// openings sit at lift height, with linen shelves below and above them.
const fleurCarry={
  width:16,depth:19,height:12,centre:13.75,front:22,thickness:.75,
  shelves:[4.75,17.5,36,54.5,65.5],
  get levels(){return this.shelves.slice(1,3)},
  get clear(){return this.shelves[2]-this.shelves[1]-this.thickness}
};
function fleurCupboardMode(){
  if(['baskets','dress'].includes(state.fleurCupboard))return state.fleurCupboard;
  return fleurFinish().id==='harbour'?'baskets':'dress';
}
function laundryFit(design){
  const L=laundry, width=L.edges.H, dryer=width-2.25-L.unitWidth/2;
  const units=[dryer-L.unitWidth-1,dryer], top=L.unitHeight+2.25;
  const towerEnd=L.edges.D-.5, towerStart=towerEnd-design.tower;
  // The tall pair in Fleur occupies the first 33″ before the worktop.
  // Its ironing hinge moves from I to the fixed end panel on H.
  const sinkDepth=23.75,clear=L.edges.E-sinkDepth;
  const mirror={width:30,height:66,bottom:10,depth:1.5,kelvin:2700,x:L.inset-clear/2};
  const j=design.joinery,left=.5+(j?j.closet+j.rack:0);
  const carry=j&&fleurCupboardMode()==='baskets'?fleurCarry:null;
  const storage=j&&{...j,shelf:design.bay.shelf,start:.5,split:.5+j.closet,end:left,binWidth:(towerEnd-j.sinkBase)/2};
  return {units,top,depth:33.5,left,right:width-.5,baseEnd:units[0]-L.unitWidth/2-1,storage,
    towerStart,towerEnd,towerHeight:L.ceiling-.5,sinkDepth,mirror,bay:carry?null:design.bay,carry,
    board:{x:L.side-(j?16:22),y:top+1.25,z:L.near+(j?left:0)+2.25,width:14,length:39},
    pole:design.rails.reduce((n,[a,b])=>n+b-a,0)};
}
// Measure from the centre of the pole to the lowest point on a loaded
// hanger. The two-inch allowance is a drying preference, not a code limit.
const laundryHemGap=2;
function laundryDrops(design){
  const f=laundryFit(design), rows=design.rails.map(([, ,y])=>y-f.top);
  if(f.bay)rows.push(f.bay.height-f.bay.tray);
  return rows;
}
function laundryGarmentFit(design,length){
  const drops=laundryDrops(design);
  const index=drops.findIndex(drop=>drop-length>=laundryHemGap);
  const margin=(index===-1?Math.max(...drops):drops[index])-length;
  const place=index<0?'':index===design.rails.length?'Dress bay':design.rails.length>1?(index===0?'Back rail':'Front rail'):'Counter rail';
  return {place,margin};
}
// Plan rectangles use negative world Z. Both walk mode and the editor use
// the same occupied areas, including the glass projecting past the worktop.
function laundryObstacles(design=laundryDesign()){
  const L=laundry, fit=design && laundryFit(design);
  const rects=(fit||L).units.map(x=>[L.side-L.unitDepth,-L.near-x-L.unitWidth/2,L.side,-L.near-x+L.unitWidth/2]);
  if(fit){
    const p=fit.storage,m=fit.mirror;
    rects.push([m.x-m.width/2,-L.far,m.x+m.width/2,m.depth-L.far]);
    rects.push([L.side-fit.depth,-L.turn,L.side,-L.near-(p?p.end:0)],[L.end,-L.far,L.end+fit.sinkDepth,-L.step]);
    if(p)rects.push([L.side-p.depth,-L.near-p.end,L.side,-L.near]);
    if(fit.carry&&fleurFinish().id==='harbour'){
      const sink=harbourBasin();
      rects.push([L.end+fit.sinkDepth,sink.left-L.far,L.end+sink.front,sink.right-L.far]);
    }
  }
  return rects;
}
