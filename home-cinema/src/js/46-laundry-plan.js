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
  const L=laundry;
  return x>L.side-L.unitDepth && L.units.some(offset=>Math.abs(z-L.near-offset)<=L.unitWidth/2);
}
