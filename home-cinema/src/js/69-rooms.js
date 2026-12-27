let navReady=false;
const fleurViews=[
 ['counterTile','Counter detail'],['sinkTile','Sink detail'],
 ['allPair','All · machines'],['allSink','All · sink'],['allEntry','All · doorway'],
 ['allEnd','All · reverse'],['allTop','All · overhead'],
 ['cupboard','Open cupboard'],['linen','Linen flap'],['supplies','Open supply rack'],
 ['drawers','Drawer stack'],['top','Top drawer'],['middle','Middle drawer'],['bottom','Bottom drawer'],
 ['basin','Under the sink'],['utility','Utility drawer'],
 ['hampers','Open both bins'],['lights','Lights hamper'],['darks','Darks hamper']];
const isFleurView=v=>fleurViews.some(([key])=>key===v);
const laundryOverhead=v=>v==='above'||v==='allTop';
function fleurToggleView(v){
 const normal={allPair:'room',allSink:'facing',allEntry:'entry',allEnd:'corner',allTop:'above'};
 if(normal[v])return normal[v];
 if(v==='above')return 'allTop';
 if(v==='entry')return 'allEntry';
 if(v==='corner')return 'allEnd';
 return ['facing','sinkTile','basin','utility','hampers','lights','darks'].includes(v)?'allSink':'allPair';
}
const bedroomNames=['Corner study','Centered queen','Shared use','Corner desk'];
const insideBox=(bounds,x,y)=>x>=bounds[0]&&y>=bounds[1]&&x<=bounds[2]&&y<=bounds[3];
function roomMenu(title, rows, fn, value=''){
 const el=h('select',{'aria-label':title,onchange:ev=>{if(ev.target.value!=='')fn(ev.target.value);}},...(value===''?[h('option',{value:''},title)]:[]),rows.map(([id,label])=>h('option',{value:id},label)));
 el.value=String(value);return el;
}
function showLayouts(){
 let k=state.bedroomPlan??0,j=state.bedroomPalette??0;
 const modal=h('dialog',{id:'bedLayouts'}),chair=h('input',{type:'checkbox',checked:!!state.chairOut});
 const cards=h('div',{class:'layoutGrid'}),finishes=h('div',{class:'finishGrid'});
 function paint(){
  cards.replaceChildren();finishes.replaceChildren();
  bedroomNames.forEach((name,i)=>{
   const north=houseRooms[2][3];
   const canvas=h('canvas',{width:298,height:north*2}),ctx=canvas.getContext('2d');ctx.scale(2,2);ctx.fillStyle='#e1ccae';ctx.fillRect(0,0,149,north);
   for(let t=0;t<149;t+=9){ctx.fillStyle='#76533118';ctx.fillRect(t,0,.7,north);}
   for(let it of bedroomPieces(i,j,chair.checked)){
    const a=it.type,p=it.p,[w,d]=houseSize(a,p);ctx.save();ctx.translate(it.x+155,north-it.y);ctx.rotate((180-it.rot)*DEG);
    ctx.fillStyle=woods[p.wood]||roomColors[p.tone]||'#fcf7e9';ctx.shadowColor='#3a241f50';ctx.shadowOffsetY=2;ctx.shadowBlur=4;
    const R=(x,y,b,c,r=1)=>{ctx.beginPath();ctx.roundRect(x,y,b,c,r);ctx.fill();};
    if(a==='taskChair')R(-9,-9,18,18,6);else R(-w/2,-d/2,w,d);
    if(a==='bedFrame'){
      ctx.fillStyle=roomColors[p.linen];R(1-w/2,5-d/2,w-2,d-6,3);
      ctx.fillStyle='#fffcf5';for(let v of [-1,1])R(v*w/4-w/5,9-d/2,w*.4,14,3);
      ctx.fillStyle=roomColors[p.throw];R(-w/2,d/2-26,w,21,1);
    }
    if(a==='workDesk'){ctx.fillStyle='#282421';R(-11,-d/2+4,22,3);ctx.fillStyle='#e6ded3';R(-8,-d/2+11,16,5);}
    ctx.restore();
   }
   ctx.fillStyle='#352c25';ctx.fillRect(38,north-2,32,2);
   cards.append(h('button',{'aria-pressed':i===k?'true':'false',onclick:()=>{k=i;paint()}},canvas,name));
  });
  finishes.hidden=k!==0;
  bedroomPalettes.forEach(([name,wood,tone],i)=>finishes.append(h('button',{'aria-pressed':i===j?'true':'false',onclick:()=>{j=i;paint()}},h('i',{style:'background:linear-gradient(110deg,'+woods[wood]+' 50%,'+roomColors[tone]+' 50%)'}),name)));
 }
 chair.onchange=paint;paint();
 modal.append(h('header',{},h('h2',{},'Bedroom layouts'),h('button',{onclick:()=>modal.close(),'aria-label':'Close'},'×')),cards,finishes,h('label',{},chair,' Pull out the desk chair'),h('p',{},'Applying a layout replaces the bedroom furniture. You can undo the change.'),h('button',{class:'applyBed',onclick:()=>{
  modal.close();closeSheet();select(null);pushHistory();state.hideBedroom=false;
  state.bedroomPlan=k;state.bedroomPalette=j;state.chairOut=chair.checked;
  state.items=state.items.filter(i=>!insideBox(houseRooms[2],i.x,i.y));state.items.push(...bedroomPieces(k,j,chair.checked));buildAllItems();commit();jumpRoom(2,k?'above':'room');
 }},'Apply layout'));
 modal.onclose=()=>modal.remove();document.body.append(modal);modal.showModal();
}
function houseEdit(id){select({kind:'item',id});openItemSheet(id);}
function updateHouseNav(){
 if(!navReady)return;
 const k=roomKey,actions=$('#roomActions');actions.replaceChildren();$('#roomJump').value=(!k&&shot==='wet')?'wet':k;
 $('#app').classList.toggle('whole',k!==1);updateRoomSub();
 const btn=(s,fn)=>actions.append(h('button',{onclick:fn},s));
 if(!k){
   btn(shot==='wet'?'Overview':'Bath + laundry',()=>jumpRoom(0,shot==='wet'?'room':'wet'));
   if(shot==='wet'){
    btn(state.basementDoors?.shower?'Close shower':'Open shower',()=>{pushHistory();(state.basementDoors??={}).shower=!state.basementDoors.shower;commit();invalidate(3);});
   }else btn('Cinema',()=>jumpRoom(1));
   return;
 }
 if(k===6)btn('Both rooms',()=>jumpRoom(0,'wet'));
 if(k===5){
   const design=laundryDesign();
   if(!design&&(shot==='ironing'||shot==='mirror'))shot='entry';
   if(!design?.joinery&&isFleurView(shot))shot='room';
   actions.append(h('button',{class:'laundryOptions',onclick:compareLaundry},design?'Compare':'5 designs'));
   if(design)actions.append(roomMenu('Laundry design',[
     ...laundryDesigns.map(o=>[o.id,o.name]),['original','Original room']
   ],id=>chooseLaundry(id==='original'?'':id),design.id));
   actions.append(roomMenu('Laundry view',[
     ['room',design?'Counter & pair':'Washer & dryer'],['corner',design?'Floor & sink':'D/E corner'],
     ['facing',design?'Sink alcove':'Niche · wall D'],...(design?[['mirror','Arch mirror']]:[]),...(design?.joinery?fleurViews:[]),['connections','Hookups on H'],
     ['entry','Doorway'],...(design?[['ironing','Ironing board']]:[]),['above','Overhead'],['wet','Both rooms']
   ],v=>jumpRoom(v==='wet'?0:5,v),shot));
   if(design&&shot==='mirror')btn(state.mirrorLed===false?'LED on':'LED off',()=>{
     pushHistory();state.mirrorLed=state.mirrorLed===false;commit();invalidate(3);
   });
   if(design?.joinery){
     actions.append(roomMenu('Fleur finish',fleurFinishes.map(o=>[o.id,o.name]),id=>setFleurFinish(id),fleurFinish().id));
     btn('Finishes · 2700 K',fleurStudio);
     const all=fleurOpenViews.includes(shot);
     btn(all?'Close all':'Open all',()=>jumpRoom(5,fleurToggleView(shot)));
     const cabinets=FX.laundry.storage;
     if(all||shot==='drawers')btn(cabinets.full?'Stagger':'Full travel',()=>{
       cabinets.full=!cabinets.full;
       updateHouseNav();markShadowsDirty();invalidate(3);
     });
   }
   if(design)btn(state.ironingOpen?'Stow board':'Open board',()=>{
     pushHistory();state.ironingOpen=!state.ironingOpen;commit();
     if(mode!=='orbit'||shot!=='ironing'&&shot!=='above')jumpRoom(5,'ironing');
     else invalidate(3);
   });
   else btn(state.laundryTile?'Bare floor':'Tile preview',()=>{
     pushHistory();state.laundryTile=!state.laundryTile;commit();invalidate(3);
   });
 }
 if(k===1){
  const sofa=itemById('sectional');
  actions.append(roomMenu('Sectional',[['enval','The Brick'],['zigane','Meubles RD']],type=>{
   closeSheet();select(null);pushHistory();
   buildItem(setCinemaSectional(type));commit();goPreset('sectional',true);
  },sofa&&['zigane','enval'].includes(sofa.type)?sofa.type:''));
  if(sofa){
   btn('View couch',()=>{closeSheet();select(null);goPreset('sectional',true);});
   if(sofa.type==='enval')btn(sofa.p.layout==='bed'?'Close sleeper':'Open sleeper',()=>{
    pushHistory();sofa.p.layout=sofa.p.layout==='bed'?'sofa':'bed';
    buildItem(sofa);drawOutline();commit();invalidate(3);
   });
   btn('Fabric & layout',()=>houseEdit(sofa.id));
  }
  return;
 }
 if(k===2){
  actions.append(roomMenu('View',[['room','Room view'],['above','Overhead'],['bed','Bed'],['desk','Desk'],['cabinet','Cabinet']],v=>jumpRoom(2,v),shot));
  btn('Layouts',showLayouts);
 }
 if(k===2||k===7){
  const pieces=state.items.filter(i=>insideBox(houseRooms[k],i.x,i.y)).map(i=>[i.id,CATALOG[i.type].label]);
  actions.append(roomMenu('Edit furniture',pieces,houseEdit));
 }
 if(k===2)actions.append(roomMenu('Add piece',Object.entries(roomTypes).slice(0,8).map(([id,v])=>[id,v.label]),type=>{
  const o={type,id:uid(),x:-84,y:53,rot:180,p:{}};pushHistory();state.hideBedroom=false;state.items.push(o);buildItem(o);commit();houseEdit(o.id);
 }));
 if(k!==7)for(const id of k===6?[6,'shower']:[k]){
  const opened=state.basementDoors?.[id]??(id!=='shower');
  btn((opened?'Close ':'Open ')+(id==='shower'?'shower':'door'),()=>{pushHistory();(state.basementDoors??={})[id]=!opened;commit();invalidate(3);});
 }
 if(k===2)btn(state.hideBedroom?'Furnish':'Clear view',()=>{pushHistory();state.hideBedroom=!state.hideBedroom;select(null);commit();});
}
// Keep the hall viewpoint fixed when the device rotates. Only the field
// of view changes. The distance and pan the user picked are preserved.
function utilityFov(aspect,pair){
 if(roomKey===5&&laundryOverhead(shot)&&laundryDesign()){
   return 2*Math.atan(Math.max(145,166/Math.max(.15,aspect))/(2*280))/DEG;
 }
 const size=pair?Math.max(352,310/Math.max(.15,aspect)):Math.max(290,191/Math.max(.15,aspect));
 return 2*Math.atan(size*Math.tan(25*DEG)/(pair?540:350))/DEG;
}
// Eye and target in world coordinates. Preserve the horizontal field on narrow phones.
function laundryPose(view,aspect){
 const small=aspect<.85;
 const design=laundryDesign();
 const bins=small?[-5,57,237,-52,21,209,78,70]:[-6,57,236,-52,21,213,78,67];
 const furnished={
   room:small?(design?.joinery?[-38.6,45,185,0,42,183.6,94,104]:[-38,48,202,0,41,192,90,81]):[-38.6,44,183,0,41,178,103,114],
   corner:[-4,67,179,-38,20,230,82,61],
   mirror:small?[-8,53,182,-21.5,40,250,78,40]:[-6,49,181,-23,37,250,70,61],
   facing:[-3.6,47,224,-53,42,224,102,82],
   counterTile:[-24,58,178,32,58,193,55,81],
   sinkTile:[-10,56,221,-62,55,224,61,69],
   ironing:design?.joinery?[-35,58,207,9,53,181,80,91]:[-30,58,175,12,52,145,71,63],
   hampers:bins,lights:bins,darks:bins,
   supplies:[-37.5,47,193,-1,43,149,96,78],
   cupboard:[-30.2,45,143,10,42,137.5,105,62],
   allPair:small?[-48,42,158,0,40,170,99,95]:[-110,41,175,0,41,175,55,64],
   allSink:[14,40,224.375,-44,33,224.375,94,90],
   allEntry:[-25.5,56,126.5,-10,33,196,82,88],
   allEnd:[-10,48,249,-14,26,175,84,96],
   linen:[-31,73,151,9,79.2,137,43,52],
   drawers:[-37,59,185,-7,20,163,89,69],
   top:[-33,62,177,-10,33,164,68,53],
   middle:[-36,53,177,-10,23,164,68,53],
   bottom:[-36,42,177,-10,10,164,70,54],
   basin:[-6,17,236.9,-48,14,237.25,59,69],
   utility:[-6,58,228,-34,29,208,72,75]
 };
 const [x,y,z,u,h,t,vertical,horizontal]=(design&&furnished[view])||{
    room:[-41,39,212,-1,24.3,188,67,61],
    corner:[-7,54,193,-51,41,247,73,59],
    facing:[10,48,218,laundry.end,41,(laundry.step+laundry.far)/2,74,48],
    entry:[-18,55,210,-17,38,125,65,44],
    connections:[-37,44,181,32,37,179,70,83],
 }[view];
 const all=fleurOpenViews.includes(view),wide=design?.joinery&&(view==='room'||all);
 const fov=clamp(2*Math.atan(Math.tan(horizontal*DEG/2)/aspect)/DEG,vertical,small?(wide?143:design?128:124):all?121:design?106:90);
 return {eye:new THREE.Vector3(x,y,z),target:new THREE.Vector3(u,h,t),fov};
}
function jumpRoom(k,v='room'){
 closeSheet();if(selected)select(null);openPanel(null);if(mode!=='orbit')setMode('orbit');
 roomKey=k;shot=v;tween=null;
 if(k===1){goPreset('overview',true);return;}
 const [l,s,r,n]=houseRooms[k],a=camera.aspect,portrait=a<.86;
 if(k===5&&!laundryOverhead(v)){
   const pose=laundryPose(v,a);
   camera.position.copy(pose.eye);controls.target.copy(pose.target);camera.fov=pose.fov;
 }else if(k===5&&laundryOverhead(v)&&laundryDesign()){
   // Align H along the top as on the measurement sheet.
   controls.target.set((laundry.end+laundry.side)/2,18,(laundry.far+laundry.near)/2);
   if(v==='allTop')controls.target.x+=3;
   camera.position.copy(controls.target).add(v==='allTop'?new THREE.Vector3(-6,301,0):new THREE.Vector3(-75,270,0));
   camera.fov=utilityFov(a,false);
 }else if(v==='wet'||k===5||k===6){
   // View from the hallway, matching the reference orientation.
   const pair=v==='wet',b=pair?[-49,186.4,24]:k===6?[-101,191,26]:[-14,190,24];
   const theta=(pair?-29.4:-18)*DEG,tilt=(pair?53.7:52)*DEG;
   controls.target.copy(P(b[0],-b[1],b[2]));
   camera.fov=utilityFov(a,pair);
   const dist=pair?540:350;
   camera.position.copy(controls.target).addScaledVector(new THREE.Vector3(Math.sin(theta)*Math.cos(tilt),Math.sin(tilt),-Math.cos(theta)*Math.cos(tilt)),dist);
 }else if(k===2&&v!=='above'){
  const views={room:portrait?[53,2,50,89,120,38,90]:[54,4,49,69,116,39,clamp(2*Math.atan(1.5*Math.tan(67*DEG/2)/a)/DEG,51,84)],desk:portrait?[57,32,51,26,118,39,79]:[89,50,51,27,119,38,62],cabinet:[131,48,56,1,41,43,74],bed:[78,4,48,90,119,34,portrait?82:59]};
  const [x,y,z,u,b,c,f]=views[v];camera.position.copy(P(x+l,y,z));controls.target.copy(P(u+l,b,c));camera.fov=f;
 }else{
  camera.fov=45;controls.target.copy(P((l+r)/2,(s+n)/2,11));
  const dist=Math.max(171,(n-s)*1.78,(r-l)*1.55/a);
  camera.position.copy(controls.target).add(P(-.07,-.46,1.41).setLength(dist));
 }
 camera.updateProjectionMatrix();controls.update();updateLabels();updateHouseNav();invalidate(3);
}
function initHouseNav(){
 navReady=true;
 const pick=$('#roomJump');houseNames.forEach((name,i)=>pick.append(h('option',{value:i},name)));
 pick.add(h('option',{value:'wet'},'Bath + laundry'),1);
 pick.onchange=()=>mode==='plan'?openRoomPlan(pick.value):pick.value==='wet'?jumpRoom(0,'wet'):jumpRoom(+pick.value);
}
