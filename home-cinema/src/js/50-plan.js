// Screen-space dimensions stay sharp while the WebGL view adapts resolution.
// The print API and acoustic editor keep their own camera and annotations.
const drawing={on:false,dimensions:true,inches:false,changedRoom:false,stamp:'',lastKey:null};
function expandPlanNotes(expand){
  $('#planNotes').classList.toggle('expanded',expand);
  const button=$('#planExpand');
  button.setAttribute('aria-expanded',String(expand));
  button.setAttribute('aria-label',expand?'Collapse measurements':'Expand measurements');
  if(!expand)$('#planFacts').scrollTop=0;
}
function initPlan(){
  $('#planFit').onclick=()=>{expandPlanNotes(false);fitPlan();invalidate(2);};
  $('#planExpand').onclick=()=>expandPlanNotes(!$('#planNotes').classList.contains('expanded'));
  $('#planNotes').addEventListener('keydown',e=>{
    if(e.key==='Escape')expandPlanNotes(false);
  });
  $('#planDims').onclick=()=>{
    drawing.dimensions=!drawing.dimensions;
    $('#planDims').setAttribute('aria-pressed',String(drawing.dimensions));
    fitPlan();invalidate(2);
  };
  $('#planUnits').onclick=()=>{
    drawing.inches=!drawing.inches;
    refreshDrawing();invalidate(2);
  };
  function activate(e){
    const badge=e.target.closest('[data-room]');
    if(!badge||measure.on||viewOnly())return;
    e.preventDefault();openRoomPlan(+badge.dataset.room);
  }
  $('#planInk').addEventListener('click',activate);
  $('#planInk').addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' ')activate(e);
  });
}
function openRoomPlan(id){
  closeSheet();select(null);
  roomKey=id==='wet'?0:+id;
  shot=id==='wet'?'wet':roomKey===1?'overview':'room';
  drawing.changedRoom=true;
  if(measure.on)setMeasure(false);
  updateHouseNav();setMode('plan');
}
function planDisplay(on){
  if(drawing.on===on)return;
  drawing.on=on;
  $('#app').classList.toggle('plan-view',on);
  if(!on){
    expandPlanNotes(false);
    $('#planInk').replaceChildren();
    drawing.stamp='';
  }
}
// Read the actual built footprints, just as in Sizes. Width and depth
// describe the piece before it is turned to face a particular wall.
function planContents(key){
  const sections=[];
  if(![1,2,7].includes(key))return sections;
  if(key===1){
    const sofa=itemById('sectional');
    if(sofa?.type==='enval'){
      const b=BRICK;
      sections.push({title:'The Brick · '+(sofa.p.layout==='bed'?'Sleeper open':'Sofa'),rows:[
        ['Back width',planInches(b.width)],['Left return',planInches(b.depth)],['Right chaise',planInches(b.chaise)],
        ['Body depth',planInches(b.body)],['Height',planInches(b.height)]
      ]});
    }
    const v=viewingStats();
    if(v)sections.push({title:'From the sofa',rows:[
      [v.onScreen?'To screen':'To TV',planInches(v.dist)],['Field of view',v.hAngle.toFixed(1)+'°'],
      ...(v.clearance==null?[]:[['Above soundbar',planInches(v.clearance)]])
    ]});
  }
  const rows=[];
  for(const it of state.items){
    const obj=itemObjects.get(it.id);
    if(!obj||!insideBox(houseRooms[key],it.x,it.y)||(key===2&&state.hideBedroom))continue;
    rows.push([CATALOG[it.type].label,planInches(obj.w)+' × '+planInches(obj.d)]);
  }
  if(rows.length)sections.push({title:'Furniture · W × D',rows});
  return sections;
}
function refreshDrawing(){
  const key=roomKey===0&&shot==='wet'?'wet':roomKey;
  const contents=planContents(key);
  const revision=JSON.stringify([key,drawing.inches,state.room,state.laundryDesign,state.fireplace,state.tv,contents]);
  if(revision===drawing.revision)return;
  drawing.revision=revision;
  const data=planData(key,drawing.inches);
  data.sections.push(...contents);
  drawing.data=data;drawing.stamp='';
  const unit=$('#planUnits');
  unit.textContent=drawing.inches?'in':'ft + in';
  unit.setAttribute('aria-pressed',String(drawing.inches));
  $('#planTitle').textContent=data.title;
  $('#planSubtitle').textContent=data.subtitle;
  const facts=$('#planFacts');
  if(drawing.lastKey!==key)expandPlanNotes(false);
  const saved=facts.scrollTop;
  drawing.lastKey=key;
  facts.replaceChildren(...data.sections.map(({title,rows})=>{
    const list=h('dl');
    for(const [name,value] of rows){
      list.append(h('div',{},h('dt',{},name),h('dd',{},value)));
    }
    return h('section',{},h('h3',{},title),list);
  }),h('p',{},data.note));
  facts.scrollTop=saved;
}
function fitDrawing(){
  refreshDrawing();
  drawing.stamp='';
  const S=safeRect(),notes=$('#planNotes'),W=S.r-S.l,H=S.b-S.t;
  const side=W>720 || (W>540 && W>H*1.75);
  const show=drawing.dimensions&&!viewOnly()&&H>150;
  notes.hidden=!show;
  notes.classList.toggle('below',!side);
  notes.classList.toggle('short',side&&(H<430||W<880));
  if(notes.classList.contains('expanded'))expandPlanNotes(false);
  if(show){
    const w=side?Math.min(315,Math.max(202,Math.round(W*.285))):W;
    // Reserve whole rows. A wrapped room title on a narrow phone must
    // never leave the last value below the fold while its name is visible.
    notes.style.cssText='bottom:'+(S.H-S.b+(side?10:0))+'px;left:'+(S.r-w)+'px;width:'+w+'px;--full-height:'+H+'px;--notes-height:'+(H-18)+'px';
    if(side)S.r-=w+8;
    else{
      const cells=$('dl',notes).children,rows=H<425?1:H<650?2:3;
      const last=cells[Math.min(rows*3,cells.length)-1];
      const visible=last.getBoundingClientRect().bottom-cells[0].getBoundingClientRect().top;
      const height=$('header',notes).offsetHeight+4+Math.ceil(visible);
      notes.style.setProperty('--notes-height',height+'px');
      S.b-=height+2;
    }
  }
  const [l,s,r,n]=drawing.data.bounds;
  const w=S.r-S.l,hgt=S.b-S.t;
  const tiny=hgt<350||w<340,small=tiny||w<560||hgt<510;
  const pad=drawing.dimensions?(tiny?41:small?49:70):15;
  const scale=Math.max((r-l)/Math.max(75,w-2*pad),(n-s)/Math.max(75,hgt-2*pad));
  const sx=(S.l+S.r)/2,sy=(S.t+S.b)/2,cx=(l+r)/2,cy=(s+n)/2;
  drawing.area=S;drawing.small=small;drawing.tiny=tiny;
  ortho.left=-sx*scale;ortho.right=(S.W-sx)*scale;
  ortho.top=sy*scale;ortho.bottom=-(S.H-sy)*scale;
  ortho.zoom=1;ortho.position.copy(P(cx,cy,1500));ortho.up.set(0,0,-1);
  ortho.lookAt(P(cx,cy));ortho.updateProjectionMatrix();
  planControls.target.copy(P(cx,cy));planControls.update();
  planFit=scale;updatePlanDensity();
}

// Draw once per changed projection or model. All positions come from the
// current orthographic camera, including pan, zoom and the mobile sheet inset.
function paintDrawing(){
  if(!drawing.on||!labelsGroup.visible)return;
  const {area:S,data,small,tiny,inches}=drawing;
  const origin=P(0,0).project(ortho),k=ortho.projectionMatrix.elements[0]*S.W/2;
  const ox=(origin.x+1)*S.W/2,oy=(1-origin.y)*S.H/2;
  const stamp=[ox,oy,k,measure.on].join('/');
  if(drawing.stamp===stamp)return;
  drawing.stamp=stamp;
  const X=x=>ox+x*k,Y=y=>oy-y*k;
  const project=([x,y])=>[X(x),Y(y)];
  const svg=$('#planInk');
  const frame='M0 0H'+S.W+'V'+S.H+'H0Z';
  const p=data.outline.map(project).filter(([x,y],i,all)=>x!==all.at(i-1)[0]||y!==all.at(i-1)[1]);
  // On screen the clockwise perimeter has its outside on the right of
  // the segment normal. Keep the trim and cut wall visible at any zoom.
  const rim=offsetPolyline([p.at(-1),...p,p[0],p[1]],-Math.min(3.5*k,10)).slice(1,-1);
  const edge='M'+rim.map(a=>a.join(',')).join('L')+'Z';
  let body='<path d="'+frame+edge+'" fill-rule="evenodd" fill="#f8f6f0"/>'+
    '<path d="'+edge+'" fill="none" stroke="#342f29" stroke-width="1.2"/>';
  if(drawing.dimensions){
    const detail=drawDimensions({S,data,k,X,Y,small,tiny,inches});
    body+=detail;
  }
  svg.innerHTML=body;
}
