// Dimension chains use model endpoints and constant screen-space offsets.
// Short runs can put a number past the witness line. Never stack two labels.
function drawDimensions({S,data,k,X,Y,small,tiny,inches}){
  const {key,bounds,rooms}=data,[l,s,e,n]=bounds;
  const G=geom(),r=state.room,b=G.bay,L=laundry;
  const font=tiny?10:small?11:13,near=tiny?15:small?19:26,far=tiny?32:small?38:52;
  const u=planInches,len=v=>planLength(v,inches),fmt=v=>inches?u(v):ftin(v);
  const ctx=drawing.text||(drawing.text=document.createElement('canvas').getContext('2d'));
  const width=(text,px=font)=>{
    ctx.font='600 '+px+'px system-ui,sans-serif';
    return Math.ceil(ctx.measureText(text).width);
  };
  let lines='',labels='',buttons='';
  const occupied=[];
  function reserve(x,y,w,h){
    const a=x-w/2,c=x+w/2,d=y-h/2,f=y+h/2;
    if(a<S.l+1||c>S.r-1||d<S.t+1||f>S.b-1)return false;
    if(occupied.some(([left,top,right,bottom])=>left<c+2&&right>a-2&&top<f+2&&bottom>d-2))return false;
    occupied.push([a,d,c,f]);return true;
  }
  function tag(x,y,value,style='',vertical=false){
    const w=width(value)+9,h=font+5;
    if(!reserve(x,y,vertical?h:w,vertical?w:h))return false;
    labels+='<g transform="translate('+x+' '+y+')'+(vertical?' rotate(-90)':'')+'" class="plan-value '+style+'">'+
      '<rect x="'+(-w/2)+'" y="'+(-h/2)+'" width="'+w+'" height="'+h+'" rx="3"/>'+
      '<text class="dim" y="'+font*.33+'">'+value+'</text></g>';
    return true;
  }
  // The dimension line is parallel to the wall at "base". Extensions
  // reach the two measured points, even when they lie on different walls.
  function chain(vertical,start,end,base,offset,value,style='',at=.5,baseEnd=base){
    const a=vertical?Y(start):X(start),b=vertical?Y(end):X(end);
    const p=vertical?X(base):Y(base),q=vertical?X(baseEnd):Y(baseEnd);
    const pos=p+offset,lo=Math.min(a,b),hi=Math.max(a,b);
    const low=vertical?S.t:S.l,high=vertical?S.b:S.r;
    if(hi<low||lo>high||pos<(vertical?S.l:S.t)||pos>(vertical?S.r:S.b))return;
    const text=value||len(Math.abs(start-end)),half=width(text)/2+5;
    const sign=Math.sign(offset),large=hi-lo>half*2+6;
    const mid=a+(b-a)*at;
    const choices=large?[mid,lo+half+4,hi-half-4]:[mid];
    if(!large&&style!=='inside')choices.push(lo-half-6,hi+half+6);
    let center;
    for(const t of choices){
      const chosen=clamp(t,Math.max(low+half+2,lo-half-8),Math.min(high-half-2,hi+half+8));
      if(tag(vertical?pos:chosen,vertical?chosen:pos,text,style,vertical)){center=chosen;break;}
    }
    if(center==null)return;
    const point=(x,y)=>vertical?y+' '+x:x+' '+y;
    const line=(x,y,z,w)=>'M'+point(x,y)+'L'+point(z,w);
    const tick=a=>line(a-3,pos+3,a+3,pos-3);
    let extensions='';
    if(offset){
      for(const [t,w] of [[a,p],[b,q]])extensions+=line(t,w+sign*3,t,pos+sign*5);
    }
    const rule=line(Math.min(lo,center)-2,pos,Math.max(hi,center)+2,pos);
    lines+='<g class="plan-rule '+style+'"><path class="witness" d="'+extensions+'"/>'+
      '<path d="'+rule+'"/><path class="tick" d="'+tick(a)+tick(b)+'"/></g>';
  }
  const H=(...args)=>chain(false,...args),V=(x,y,z,...args)=>chain(true,y,z,x,...args);
  const mark=(x,y,value,style='inside')=>tag(X(x),Y(y),value,style);
  function badge(id,x,y){
    const o=rooms.find(v=>v.id===id);
    const size=o.size.replaceAll('′ ','′').replace(' × ',small?'×':' × '),name=o.name,px=X(x),py=Y(y);
    const badgeFont=tiny?10:small?11:13,sub=tiny?9:small?10:12;
    const max=o.w*k+4;
    const spans=k<.52||(k<.65&&id>2)?[]:width(size,sub)+8>max?size.split(/(?=×)/):[size];
    const gap=sub+3;
    let rows=[name,...spans],bw,bh;
    while(rows.length){
      bw=Math.max(...rows.map((row,i)=>width(row,i?sub:badgeFont)))+(small?8:14);
      bh=badgeFont+10+gap*(rows.length-1);
      if(reserve(px,py,bw,bh))break;
      rows=rows.length>1?[name]:rows[0]===name?[String(id)]:[];
    }
    if(!rows.length)return;
    buttons+='<g class="plan-room" data-room="'+id+'" transform="translate('+px+' '+py+')" '+
      'role="button" tabindex="0" aria-label="View '+name+', '+o.size+'"><title>'+name+' · '+o.size+'</title>'+
      '<rect x="'+(-bw/2)+'" y="'+(-bh/2)+'" rx="6" width="'+bw+'" height="'+bh+'"/>'+
      rows.map((row,i)=>'<text class="'+(i?'room-size':'')+'" y="'+(4+gap*(i-(rows.length-1)/2))+'" font-size="'+(i?sub:badgeFont)+'">'+row+'</text>').join('')+
      '</g>';
  }
  const alcove=(overview=false)=>{
    const open=b[5][0]-b[0][0],flat=b[3][0]-b[2][0];
    H(r.bayLeft,r.bayRight,b[1][1],-far-G.a*k,(overview&&small?'':'Opening ')+fmt(open),'primary',.5,b[4][1]);
    H(b[2][0],b[3][0],n,-near,(overview&&small?'':'Face ')+fmt(flat));
    for(const [i,j,side] of [[0,1,-1],[5,4,1]]){
      const [x,y]=b[i],turn=b[j][1];
      if(!overview || k>1.2)V(x,turn,y,side*near,inch(turn-y));
      if(!overview){
        const slope=side<0?b[2]:b[3];
        tag((X(x)+X(slope[0]))/2+side*near,(Y(turn)+Y(n))/2-near,'45°','angle');
      }
    }
  };
  const bathDetails=()=>{
    H(-155,recessX,-257,near,u(recessX+155));
    V(-155,-glassZ,-257,-near,u(257-glassZ));
    H(-117,-85,-125,-near,'Door '+u(32));
    mark(-113,-238,'Shower '+u(recessX+155)+' × '+u(257-glassZ));
  };
  const laundryDetails=(shared=false)=>{
    const t=Object.fromEntries(Object.entries(L.edges).map(([id,v])=>[id,id+' '+u(v)]));
    H(L.hinge,L.latch,-L.near,-near,(small?'':'Door ')+u(L.door),'primary');
    V(L.side,-L.near,-L.turn,near,t.H,'primary');
    H(L.end,L.inset,-L.far,near,t.E);
    V(L.inset,-L.turn,-L.far,near,t.F);
    H(L.inset,L.side,-L.turn,near,t.G,'',.68);
    H(L.latch,L.side,-L.near,-near,t.I);
    H(L.partition,L.hinge,-L.near,-near,t.A,'',.5-22/(L.edges.A*k));
    const fit=laundryDesign()&&laundryFit(laundryDesign());
    const front=L.side-L.unitDepth;
    H(L.partition,front,-L.near-(fit||L).units[0],0,u(front-L.partition)+(small?'':' aisle'),'inside');
    if(shared)return;
    V(L.partition,-L.near,-L.step,-near,t.B);
    V(L.end,-L.step,-L.far,-near,t.D,'primary');
    H(L.end,L.partition,-L.step,-near,t.C);
    if(fit){
      const x=L.side-fit.depth/2,m=fit.mirror;
      H(m.x-m.width/2,m.x+m.width/2,-L.far+8,0,'Mirror '+u(m.width),'inside');
      V(x,-L.near-fit.left,-L.near-fit.right,0,u(fit.right-fit.left)+' worktop','inside');
      const p=fit.storage,sink=L.end+fit.sinkDepth/2;
      if(p){
        const unit=L.side-p.depth/2;
        V(unit,-L.near-p.start,-L.near-p.split,0,u(p.closet)+(k>4?' tall':''),'inside');
        V(unit,-L.near-p.split,-L.near-p.end,0,u(p.rack),'inside');
        V(sink,-L.far,-L.far+p.sinkBase,0,u(p.sinkBase)+(k>2.5?' base':''),'inside');
        V(sink,-L.far+p.sinkBase,-L.far+fit.towerEnd,0,'2 × '+u(p.binWidth),'inside');
      }else mark(sink,-L.drainZ,'Sink');
    }
  };
  if(key===0){
    // Use separate centres so the full spans of the two stepped rooms
    // don't place a label over an adjacent doorway.
    badge(1,r.width*.62,G.mainY*.61);badge(2,-80,G.westY*.5);
    const tight=k<.74;
    badge(7,-70,-61);badge(6,-110,tight?-157:-174);badge(5,-12,tight?-221:-167);
    badge(3,95,tight?-162:-181);badge(4,192,tight?-102:-153);
    H(l,e,s,far,len(e-l),'primary');
    V(l,n,s,-far,len(n-s),'primary');
    H(l,houseRooms[2][2],G.westY,-near);
    alcove(true);
    H(0,r.bayLeft,G.westY,-near);
    V(l,G.westY,0,-near);V(l,0,-121,-near);V(l,-125,s,-near);
    V(e,n,G.mainY,near,u(r.bayDepth));V(e,G.mainY,0,near);
    V(e,0,-216,near);V(e,n,0,far,fmt(n),'primary');
    H(l,recessX,s,near);H(L.end,L.inset,s,near);
    H(37,153,-234,near);H(157,e,-216,near);
    if(k>=1.1){
      H(-117,-85,-2,0,u(32),'inside');H(-117,-85,-123,0,u(32),'inside');
      H(L.hinge,L.latch,-123,0,u(L.door),'inside');H(90,122,-128,0,u(32),'inside');
      const jamb=G.hallY+r.closetDoor;
      V(140,jamb,jamb+26,0,u(26),'inside');
      V(32,G.oy0,G.oy1,0,u(G.oy0-G.oy1),'inside');
    }
  }else if(key===1){
    H(l,e,s,far,len(e),'primary');
    V(e,n,0,far,len(n),'primary');V(e,G.mainY,0,near);
    V(l,G.westY,0,-far,len(G.westY),'primary');
    V(l,G.westY-r.pilasterD,0,-near);
    alcove();
    V(l,n,G.westY,-far,u(n-G.westY),'primary');
    V(e,n,G.mainY,near,u(n-G.mainY),'primary');
    H(l,r.bayLeft,G.westY,-near,u(r.bayLeft),'',.36);
    H(r.bayRight,r.width,G.mainY,near,u(r.width-r.bayRight),'inside');
    H(l,r.boxX,0,near,u(r.boxX));
    H(r.boxX,G.hallEnd,s,near,len(G.hallEnd-r.boxX));
    V(G.hallEnd,-r.stairWidth,s,-near,u(r.hallDepth),'inside');
    if(G.openEdge)V(G.runX,G.oy0,G.oy1,-near,u(G.oy0-G.oy1));
    if(G.oy0<0)V(r.boxX,0,G.oy0,-near,u(-G.oy0),'',.74);
    H(G.wallX,e,-9,0,u(e-G.wallX)+' wall','inside');
    H(r.boxX,r.stairStart,-r.stairWidth*.46,0,u(r.stairStart-r.boxX),'inside');
    H(r.beamX-r.pilasterW/2,r.beamX+r.pilasterW/2,G.westY,-far,u(r.pilasterW));
    const {fp}=fireplaceOpenings();
    V(12,fp.u0,fp.u1,0,u(fp.u1-fp.u0)+(k>1.5?' fireplace':''),'inside');
    mark(e-28,(G.uy0-r.stairWidth)*.5,G.landingStep+' + '+G.upperSteps+' risers');
    mark((r.boxX+G.hallEnd)/2,s+18,'Hall');
  }else if(key===5){
    H(l,e,n,-far,len(e-l),'primary');V(e,n,s,far,len(n-s),'primary');
    laundryDetails();
  }else if(key==='wet'){
    H(l,e,n,-far,len(e-l),'primary');V(e,n,s,far,len(n-s),'primary');
    V(l,n,s,-far,len(n-s),'primary');bathDetails();laundryDetails(true);
    badge(5,-8,-148);badge(6,-105,-172);
  }else if(key===6){
    H(l,e,n,-far,len(e-l),'primary');V(l,n,s,-far,len(n-s),'primary');
    V(e,n,-bathStep,near);V(recessX,-bathStep,s,near);
    H(recessX,e,-bathStep,near,u(e-recessX));bathDetails();
    V(-58,-132.1,-183.9,0,'Vanity '+u(51.8),'inside');
  }else{
    H(l,e,n,-far,len(e-l),'primary');V(l,n,s,-far,len(n-s),'primary');
    const door=(a,y,off)=>H(a,a+32,y,off,'Door '+u(32),'primary');
    const split=(a,y,off)=>{door(a,y,off);H(l,a,y,off);H(a+32,e,y,off);};
    if(key===2){
      split(-117,s,near);
      H(l,-107,n,-near);H(-107,-51,n,-near,'Window '+u(56));H(-51,e,n,-near);
      V(l,0,37,-near);V(l,37,93,-near,'Window '+u(56));V(l,93,n,-near);
      for(const t of fireplaceOpenings().tr)V(e,t.u0,t.u1,near,'Transom '+u(t.u1-t.u0));
    }else if(key===3){
      split(90,n,-near);H(l,e,s,near,len(e-l));
      mark(56,-184,'Furnace');mark(109,-218,'Ø '+u(24));
    }else if(key===4){
      const [,low]=storageSections(),j=G.hallY+r.closetDoor;
      H(low[0],e,s,near,len(e-low[0]));
      V(e,n,low[3],near);V(e,low[3],s,near);V(l,j,j+26,-near,'Door '+u(26));
      H(l,low[0],low[3],near,u(low[0]-l));
      mark(184,-54,'Low ceiling '+u(66));
    }else{
      split(-117,n,-near);
      door(-117,s,near);H(L.hinge,L.latch,s,near,'Door '+u(L.door));
      H(-85,L.hinge,s,near);V(l,-30,-86,-near,'Window '+u(56));
      V(e,G.oy0,G.oy1,near,u(G.oy0-G.oy1)+' passage');
    }
  }
  return '<g class="ink-scale" font-size="'+font+'">'+lines+labels+buttons+'</g>';
}
