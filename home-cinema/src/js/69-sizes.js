// Current dimensions use the same points as the mesh. The second column is
// the measured reference in draw-mcp/home-cinema after the site corrections.
const scaleText=v=>Number(v.toFixed(2))+'″';
function geometryRows(r,f){
 const a=geom(r),b=a.bay;
 return [
 ['Cinema width',r.width],['Stairs to TV wall',r.depth],['Ceiling height',r.ceiling],
 ['Alcove opening',b[5][0]-b[0][0]],['Stairs to exterior notch',a.mainY],
 ['Depth at exterior side',r.depth-b[5][1]],['Depth at fireplace side',r.depth-b[0][1]],
 ['Exterior wall jog',r.width-b[5][0]],['Fireplace wall',a.westY],['Fireplace nook',r.boxX],
 ['Stairs to beam bump',a.westY-r.pilasterD],
 ['Straight return · left',b[1][1]-b[0][1]],['Straight return · right',b[4][1]-b[5][1]],
 ['Flat TV wall',b[3][0]-b[2][0]],['Left 45° cut · each axis',a.a],['Right 45° cut · each axis',a.aRight],
 ['TV wall centre from fireplace wall',a.tvX],['Alcove bulkhead projection',r.soffitDepth],
 ['Alcove clearance',r.soffitBottom],['Fireplace bulkhead width',r.beamDepth],['Fireplace clearance',r.beamBottom],
 ['Beam centre from fireplace wall',r.beamX],['Beam bump width',r.pilasterW],['Beam bump depth',r.pilasterD],
 ['Fireplace width',f.width],['Fireplace height',f.height],['Fireplace bottom',f.bottom],['Fireplace centre',f.center],
 ['Transom width × 2',r.transomW],['Transom height',r.transomH],['Transom sill',r.transomBottom],['Between transoms',r.transomGap],
 ['First riser from facing wall',r.stairStart-r.boxX],['Nosing to exterior wall',r.width-r.stairStart+2],
 ['Solid wall opposite TV',r.width-a.wallX],['Exterior to panel foot',r.width-a.kneeX],['Panel height',r.stairKnee],
 ['Hall width',a.hallEnd-r.boxX],['Hall depth',-a.hallY-r.stairWidth],['Storage door offset',r.closetDoor],
 ['Wall before hall opening',-a.oy0],['Hall opening',a.oy0-a.oy1],['Lower stair width',r.stairWidth],['Upper stair width',a.uy1-a.uy0],
 ['Risers to landing',a.landingStep,true],['Risers above landing',a.upperSteps,true],['Total risers',a.landingStep+a.upperSteps,true],
 ['Floor to floor',r.floorToFloor],['Rise per step',a.riserH],['Tread run',a.run],['Landing elevation',a.landingStep*a.riserH]
 ];
}
function bayDrawing(){
 const r=state.room,G=geom(),B=G.bay,d=r.depth-G.mainY,w=B[5][0]-B[0][0],f=B[3][0]-B[2][0];
 const k=Math.min(268/w,127/Math.max(d,r.depth-G.westY));
 const X=x=>+(190+(x-G.tvX)*k).toFixed(3),Y=y=>+(43+(r.depth-y)*k).toFixed(3);
 const l=X(r.bayLeft),rr=X(r.bayRight),a=X(B[2][0]),b=X(B[3][0]),t=Y(G.westY),u=Y(G.mainY),foot=Math.max(t,u)+22;
 const left=X(Math.max(0,r.bayLeft-20)),right=X(Math.min(r.width,r.bayRight+20));
 const pts=[[left,t],...B.map(([x,y])=>[X(x),Y(y)]),[right,u]].map(p=>p.join(',')).join(' ');
 const dim=(x,y,z,v)=>`<path d="M${x} ${y}L${z} ${v}" stroke="#a77b46" marker-start="url(#tick)" marker-end="url(#tick)"/>`;
 const txt=(x,y,s,r=0)=>`<text transform="translate(${x} ${y}) rotate(${r})" text-anchor="middle">${s}</text>`;
 const realTV=tvDims(state.tv.size).w+.5,offset=state.tv.offset;
 return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="TV alcove, looking down with fireplace at left" viewBox="0 0 380 ${foot+30}" width="100%">
 <defs><marker id="tick" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="10" markerHeight="10" orient="auto"><path d="M5 0V10" stroke="#a77b46" stroke-width="1.4"/></marker></defs>
 <polygon points="${pts} ${right},${foot+24} ${left},${foot+24}" fill="#e6d6c0"/>
 <polyline points="${pts}" fill="none" stroke="#453426" stroke-linejoin="miter" stroke-width="5"/>
 <path d="M${l} ${t}L${rr} ${u}" stroke-dasharray="3 3" stroke="#b39877" fill="none"/>
 <rect x="${X(G.tvX+offset-realTV/2)}" y="47" width="${k*realTV}" height="4" fill="${Math.abs(offset)*2+realTV<=f?'#94642c':'#b03620'}" rx="1"/>
 <g font-family="system-ui,sans-serif" font-weight="600" font-size="13" fill="#452f1d">
 ${dim(a,28,b,28)}${txt(190,19,scaleText(f)+' flat wall')}
 ${dim(l,foot,rr,foot)}${txt(190,foot+18,scaleText(w)+' opening')}
 ${dim(26,43,26,t-4)}${txt(15,43+(t-47)/2,scaleText(r.depth-G.westY),-90)}
 ${dim(354,43,354,u-4)}${txt(366,43+(u-47)/2,scaleText(r.depth-G.mainY),90)}
 ${txt(190,69,scaleText(state.tv.size)+' TV')}
 ${d*k>85?txt(l+29,(Y(B[1][1])+t)*.5+4,scaleText(B[1][1]-B[0][1]))+txt(rr-29,(Y(B[4][1])+u)*.5+4,scaleText(B[4][1]-B[5][1])):''}
 ${G.a*k>30?txt(l+34,80,'45°')+txt(rr-34,80,'45°'):''}
 </g></svg>`;
}
function showDimensions(initial){
 const modal=h('dialog',{id:'dimensions','aria-labelledby':'sizeTitle'});
 const r=state.room,g=geom(),stock=DEFAULT_STATE,base=geometryRows(stock.room,stock.fireplace);
 const rows=geometryRows(r,state.fireplace);
 let changes=rows.filter((v,i)=>Math.abs(v[1]-base[i][1])>.001).length;
 const content=h('div',{class:'dimsBody'});
 const close=()=>modal.close();
 const show=(a,b)=>{
  const body=h('tbody');
  rows.slice(a,b).forEach(([key,value,count],n)=>{
   const original=base[a+n][1],fmt=count?String:scaleText;
   const mark=Math.abs(original-value)>.001;
   body.append(h('tr',{class:mark?'different':''},h('td',{},key),h('td',{},fmt(value)),h('td',{},fmt(original))));
  });
  return h('table',{},h('thead',{},h('tr',{},['Dimension','Model','Reference'].map(x=>h('th',{},x)))),body);
 };
 const itemRow=(name,txt,alert)=>h('div',{class:'sizeLine'+(alert?' different':'')},h('span',{},name),h('b',{},txt));
 const sub=(label,...c)=>h('details',{},h('summary',{},label),...c);
 const tv=tvDims(state.tv.size),gap=(r.bayFace-tv.w-.5)/2,left=gap+state.tv.offset,right=gap-state.tv.offset;
 const diagram=h('div',{class:'bayPlan'});diagram.innerHTML=bayDrawing();
 const fit=h('div',{class:'fitBox'},itemRow('TV including bezel',scaleText(tv.w+.5)+' × '+scaleText(tv.h+.5)),
   itemRow('Bezel gap · left / right',scaleText(left)+' / '+scaleText(right),Math.min(left,right)<0));
 const v=viewingStats();
 if(v){
   fit.append(itemRow(v.onScreen?'Sofa to projection':'Sofa to TV glass',scaleText(v.dist)));
   if(v.clearance!=null)fit.append(itemRow('Above soundbar',scaleText(v.clearance),v.clearance<0));
 }
 const other=h('div',{class:'bounds'});
 for(let j=2;j<8;j++){
   const [l,s,a,b]=houseRooms[j];other.append(itemRow(j+' · '+houseNames[j],scaleText(a-l)+' × '+scaleText(b-s)));
 }
 const sizes=h('div',{class:'bounds'});
 for(const it of state.items){
   const obj=itemObjects.get(it.id);if(!obj)continue;
   const {w,d}=obj,key=it.type,sofa=['enval','zigane'].includes(key);
   const ht=sofa?' × '+scaleText(obj.top):'';
   sizes.append(itemRow(CATALOG[key].label,scaleText(w)+' × '+scaleText(d)+ht+(!fitsRoom(it)?' · check fit':''),!fitsRoom(it)));
   if(key==='enval')sizes.append(itemRow('Body depth / right chaise',scaleText(BRICK.body)+' / '+scaleText(BRICK.chaise)));
 }
 content.append(diagram,h('p',{class:'figNote'},'Top view · Fireplace on the left, exterior wall on the right. The straight returns stop where the 45° cuts begin.'),
  fit,h('h3',{},'Dimension check'),
  h('p',{},changes?changes+' differences from the reference are highlighted.':rows.length+' cinema and stair dimensions match the reference.'),
  sub('Measured room and alcove',show(0,13)),
  sub('Plan, photo estimates and derived lengths',show(13,32)),
  sub('Stairs and hall',show(32,rows.length)),
  sub('Rooms 2–7',h('p',{},'Model estimates in inches. Width and depth use each room’s main bounds. Recesses and cutouts are listed separately.'),other,
    itemRow('Bedroom windows × 2','56″ × 24″'),itemRow('Storage ceiling · entry / low','86″ / 66″'),itemRow('Storage door','26″ × 80″'),
    itemRow('Storage · narrow section','71″ × 95″'),itemRow('Laundry ceiling',scaleText(laundry.ceiling)),itemRow('Bath cutout','24″ × '+scaleText(257-bathStep)),
    itemRow('Shower · sliding glass',scaleText(recessX+155)+' × '+scaleText(257-glassZ)),itemRow('Room doors 2, 3, 6','32″ × 80″'),itemRow('Laundry door','30″ × 80″')),
  sub('Furniture in this layout',h('p',{},'Width × depth, before rotation. The two sectionals include height. A fit warning flags a footprint that crosses the room boundary, stair run or beam bump.'),sizes),
  sub('Reference history',h('p',{},'The site measurements supersede the early plan in draw-mcp / home-cinema. Both straight returns measure 31¾″. The fireplace side starts 1″ farther back. With a 129″ opening and two 45° cuts, the flat face is 83½″.'),h('p',{},'Room 5 follows the laundry sketch. Rooms 2–4, 6 and 7 retain estimated dimensions.')));
 const foot=h('footer',{},h('button',{onclick:()=>{close();closeSheet();openPanel(null);select(null);goPreset('alcove',true);}},'View TV alcove'));
 if(changes)foot.append(h('button',{id:'restoreSite',onclick:()=>{
   close();pushHistory();const old=geom(),oldDepth=state.room.depth;
   state.room={...clone(stock.room),westRun:20};
   Object.assign(state.fireplace,clone(stock.fireplace));trackConsole(old.tvX,oldDepth);
   pendingNorthRepair=old.westY>stock.room.fireWall || old.mainY>geom().mainY;
   rebuildAll();refreshPanels();commit(false);showDimensions();
 }},'Restore site sizes'));
 const wash=laundrySheet(itemRow,sub);
 const laundryFoot=h('footer',{},
   h('button',{onclick:()=>{close();jumpRoom(5,'above');}},'View laundry'),
   h('button',{onclick:()=>{close();jumpRoom(5,'connections');}},'View hookups'));
 const tabs=h('nav',{'aria-label':'Dimensions by room',class:'sizesNav'});
 function switchSheet(laundryTab){
   tabs.children[0].setAttribute('aria-pressed',String(!laundryTab));
   tabs.children[1].setAttribute('aria-pressed',String(laundryTab));
   if(!modal.firstChild)modal.append(header,tabs);
   (laundryTab?content:wash).remove();
   modal.append(laundryTab?wash:content,laundryTab?laundryFoot:foot);
   (laundryTab?foot:laundryFoot).remove();
 }
 const header=h('header',{},h('h2',{id:'sizeTitle'},'Dimensions'),h('button',{'aria-label':'Close dimensions',onclick:close},'×'));
 tabs.append(h('button',{onclick:()=>switchSheet(false)},'Cinema & rooms'),h('button',{onclick:()=>switchSheet(true)},'Laundry A–I'));
 switchSheet(initial==='laundry'||roomKey===5);
 modal.addEventListener('keydown',e=>e.stopPropagation());
 document.body.append(modal);modal.onclose=()=>modal.remove();modal.showModal();
}
function trackConsole(x,d){
 const c=state.items.find(it=>it.id==='console');
 if(c&&Math.abs(c.x-x)<.1&&Math.abs(c.y-d+8)<.1){c.x=geom().tvX;c.y=state.room.depth-8;}
}
