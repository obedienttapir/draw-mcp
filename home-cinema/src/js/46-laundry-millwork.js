// HB-01. Pricing dimensions, in inches from finished wall faces and the high
// point of the finished floor. These are independent of the selected camera,
// layout history and finish overrides. Only a field survey may resolve D/I.
// DeerValley DV-1K022. Use the Canadian specification table, not the
// rounded product title. The aperture allows 1/8" reveal into the rim.
// Trace the delivered casting before cutting. The apron stands 1/2" proud.
function harbourBasin() {
  const centre=laundry.far-laundry.drainZ,width=23.82,depth=17.91,height=10.08;
  const bowlW=22.40,bowlD=16.50,bowlH=9.06,front=24.25,rim=34.75,reveal=.125;
  const rounded=v=>Math.round(v*1000)/1000;
  const axisD=rounded(front-depth/2),cutW=rounded(bowlW+2*reveal);
  return {model:'DV-1K022',centre,width,depth,height,bowlW,bowlD,bowlH,minimumBase:26.18,
    weight:73,front,rim,reveal,axisD,cutW,back:rounded(front-depth),bottom:rounded(rim-height),
    left:rounded(centre-width/2),right:rounded(centre+width/2),openingLeft:rounded(centre-cutW/2),
    openingRight:rounded(centre+cutW/2),openingBack:rounded(axisD-bowlD/2-reveal)};
}
function harbourMillwork(dWidth=laundry.edges.D) {
  const L=laundry, fleur=laundryDesigns.find(d=>d.id==='fleur'), p=fleur.joinery;
  const h=L.edges.H, scribe=.5, toe=4, gap=.125, stock=.75, oak=1.25;
  const split=scribe+p.closet, start=split+p.rack, end=h-scribe;
  const dryer=h-2.25-L.unitWidth/2, washer=dryer-L.unitWidth-1;
  const baseEnd=washer-L.unitWidth/2-1, faceH=32.5, faceD=22.75, tall=23.625;
  const dSplit=p.sinkBase, dEnd=dWidth-scribe, mid=(dEnd+dSplit)/2;
  const tap=L.far-L.drainZ, post=scribe+stock, fold=(post+split)/2;
  // Kingston Brass KS1270AXBS. The central feed to the spray goes
  // through the bridge foot. Only the supplied template sets diameters.
  const mixer={model:'KS1270AXBS',holes:[tap-4,tap,tap+4,tap+8.5],depth:3,
    height:13,reach:9.0625,clearance:10,handle:3.1875,sprayHeight:5.125};
  const crown=L.ceiling-scribe, faceTop=crown-1.25, linen=fleur.bay.shelf;
  const hTop=L.unitHeight+2.25, dTop=36, hUnd=hTop-oak, dUnd=dTop-oak;
  const modules=[];
  function unit(id,label,from,to,bottom,top,back,face,depth){
    modules.push({id,label,from,to,bottom,top,back,face,depth,width:to-from,height:top-bottom});
  }
  // Gable boxes include their back and exclude fronts, bumpers and plinths.
  // The rack uses a recessed load carrier at the bottom and a head guide.
  unit('H1','Basket cupboard',scribe,split,toe,crown,.5,tall,22.25);
  unit('H2','Supply tower',split,start,toe,crown,.5,tall,22.25);
  unit('H3','Three drawers',start,baseEnd,toe,hUnd,6.25,faceH,25.375);
  unit('H4','End panel',end-stock,end,0,hUnd,1,32.75,31.75);
  unit('D1','Sink cabinet',scribe,dSplit,toe,dUnd,.5,faceD,21.375);
  unit('D2','Laundry sorter',dSplit,dEnd,toe,dUnd,.5,faceD,21.375);

  // Each module boundary is a pitch line. Inset half the gap on each side.
  // The pull spacings are catalogue names in inches. Verify on the sample.
  const pulls={short:5.0625,long:6.3125,projection:1.375};
  const fronts=[];
  function front(id,label,a,b,lo,hi,cc=0,u=(a+b)/2,v=(lo+hi)/2,vertical=false){
    const axis=cc?(vertical?'V':'H'):'';
    fronts.push({id,label,a,b,lo,hi,width:b-a-gap,height:hi-lo-gap,axis,cc,
      u:cc?u:null,v:cc?v:null,dx:cc?u-a-gap/2:null,dy:cc?v-lo-gap/2:null});
  }
  front('H1a','Fixed-side leaf',post,fold,toe,linen);
  front('H1b','Moving leaf',fold,split,toe,linen,pulls.long,split-1.75,36,true);
  front('H1c','Linen flap',scribe,split,linen,faceTop,pulls.long,undefined,linen+1.75);
  front('H2a','Rack lower',split,start,toe,40,pulls.short,undefined,38.25);
  front('H2b','Rack upper',split,start,40,faceTop);
  front('H3a','Bottom drawer',start,baseEnd,toe,18,pulls.short);
  front('H3b','Middle drawer',start,baseEnd,18,30,pulls.short);
  front('H3c','Top drawer',start,baseEnd,30,hUnd,pulls.short);
  front('D1a','Left door',scribe,tap,toe,22.75,pulls.long,tap-1.75,13.375,true);
  front('D1b','Right door',tap,dSplit,toe,22.75,pulls.long,tap+1.75,13.375,true);
  front('D2a','Lights',dSplit,mid,toe,28.625,pulls.long,undefined,26.875);
  front('D2b','Darks',mid,dEnd,toe,28.625,pulls.long,undefined,26.875);
  front('D2c','Utility',dSplit,dEnd,28.625,dUnd,pulls.long,undefined,33);
  const boxes=[];
  function drawer(id,left,right,bottom,height,depth,travel){
    const x=(right+left)/2,opening=right-left;
    boxes.push({id,x,bottom,height,depth,travel,opening,width:opening-1,runner:bottom+1.25});
  }
  for(const [id,bottom,height] of [['H3a',5.25,10.5],['H3b',19.25,8.5],['H3c',31.25,6]])
    drawer(id,start+stock,baseEnd-stock,bottom,height,22,p.drawerTravel);
  drawer('D2a',dSplit+stock,mid-stock/2,5.25,18.5,20,p.hamperTravel);
  drawer('D2b',mid+stock/2,dEnd-stock,5.25,18.5,20,p.hamperTravel);
  drawer('D2c',dSplit+stock,dEnd-stock,29.5,4,18,p.utilityTravel);
  const hatch=[L.water.left-2,L.water.left+L.water.width+6];
  const closedGap=L.side-L.end-L.unitDepth;
  return {
    revision:'HB-01',modules,fronts,boxes,pulls,stock,gap,oak,scribe,toe,
    h:{width:h,start,end,baseEnd,washer,dryer,top:hTop,depth:33.5,hatch,hatchDepth:5.5,
      crown,faceTop,post,fold,linen,basketAxis:fleurCarry.centre+.125,shelves:[...fleurCarry.shelves,linen+stock],
      rackLevels:[6.125,22.375,36,50,64.5,76.625],rail:fleur.rails[0],
      board:[start+2.25,16,hTop+1.25,39,14]},
    d:{width:dWidth,end:dEnd,split:dSplit,sorter:dEnd-dSplit,pitch:mid-dSplit,mid,
      top:dTop,depth:23.75,tap,mixer,sink:harbourBasin(),rail:p.sinkPole,niche:L.niche},
    clear:{drawers:L.side-L.partition-faceH-p.drawerTravel-pulls.projection,
      rack:L.side-L.partition-tall-p.travel-pulls.projection,closed:closedGap-23.75,apron:closedGap-harbourBasin().front,
      bins:closedGap-faceD-p.hamperTravel-pulls.projection,utility:closedGap-faceD-p.utilityTravel-pulls.projection}
  };
}
