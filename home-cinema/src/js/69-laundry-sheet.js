// A–I in the same orientation as the tape sketch, viewed from above.
// Use the fitted polygon itself for the drawing, including the 30″ swing.
function laundryDrawing(){
  const L=laundry,N=L.niche,k=2.15;
  const X=z=>52+(z-L.near)*k, Y=x=>44+(L.side-x)*k;
  const [a,b,c,d,e,f,g,h,i,j]=L.outline.map(([x,z])=>[X(z),Y(x)]);
  const label=(x,y,t,rot=0)=>'<text transform="translate('+x+' '+y+') rotate('+rot+')">'+t+'</text>';
  const dim=(key,x,y,r=0)=>label(x,y,key+'  '+scaleText(L.edges[key]),r);
  const rect=(x,y,w,h,attrs)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" '+attrs+'/>';
  const path=(d,color,width=1)=>'<path d="'+d+'" stroke="'+color+'" fill="none" stroke-width="'+width+'"/>';
  const swing=k*L.door;
  const line=[a,b,c,d,e,f,g,h,i,j].map(v=>v.join(',')).join(' ');
  return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Laundry plan with A through I wall lengths" viewBox="0 0 380 313">'+
    '<polygon points="'+line+'" fill="#e6d6c0"/>'+
    rect(X(N.zMin),Y(L.end),k*N.width,k*N.depth,'fill="#e2c699" stroke="#875d36" stroke-dasharray="3 2"')+
    L.units.map((u,index)=>{
      const x=X(u+L.near);
      return rect(x-k*L.unitWidth/2,i[1]+8,k*L.unitWidth,k*L.unitDepth-11,'rx="3" fill="#534d48"')+
        rect(x-23,i[1]+k*L.unitDepth-5,46,6,'rx="3" fill="#ac9985"')+
        '<g fill="#fffaf2" font-family="system-ui" font-size="11" text-anchor="middle">'+label(x,i[1]+44,index?'Dryer':'Washer')+'</g>';
    }).join('')+
    path('M'+a+'h'+swing+'A'+swing+','+swing+' 0 0 0 '+j,'#b88b5f')+
    path('M'+a+'h'+swing,'#8e602f',3)+
    '<polyline points="'+line+'" fill="none" stroke="#4a3727" stroke-width="4"/>'+
    '<g fill="#49321e" font-size="13" text-anchor="middle" font-family="system-ui" font-weight="600">'+
    dim('A',52,235)+path('M46 222L52 203','#8e602f')+
    dim('B',131,220)+dim('C',176,241)+dim('D',(d[0]+e[0])/2,298)+dim('E',366,184,90)+
    dim('F',330,104)+dim('G',291,76,90)+dim('H',161,26)+dim('I',35,83,-90)+
    label(33,155,'30″ door',-90)+label(X((N.zMin+N.zMax)/2),Y(L.end)+17,'Niche')+
    '<circle cx="'+X(L.drainZ)+'" cy="'+(Y(L.drainX)-5)+'" r="4" fill="#376e93"/>'+
    '</g></svg>';
}
function laundrySheet(row,sub){
  const L=laundry,N=L.niche,W=L.water;
  const sheet=h('div',{class:'dimsBody',id:'laundrySheet'});
  const plan=h('div',{class:'bayPlan'});plan.innerHTML=laundryDrawing();
  const body=h('tbody');
  for(const key of Object.keys(L.edges)){
    body.append(h('tr',{class:laundryTape[key]===L.edges[key]?'':'different'},
      h('td',{},key),h('td',{},scaleText(L.edges[key])),h('td',{},scaleText(laundryTape[key]))));
  }
  const table=h('table',{},h('thead',{},h('tr',{},['Wall','Model','Sketch'].map(t=>h('th',{},t)))),body);
  const drain=L.far-L.drainZ;
  sheet.append(plan,h('p',{class:'figNote'},'The niche is on wall D, shared with the shower. The blue dot marks the drain, measured from the corner with E.'),
    row('Ceiling throughout',scaleText(L.ceiling)),row('Door opening',scaleText(L.door)),
    row('Niche depth',scaleText(N.depth)),row('Drain from D/E corner',scaleText(drain)),row('Drain above floor',scaleText(L.drainY)),
    h('h3',{},'Appliance wall H'),
    row('Water box from door end',scaleText(W.left)),row('Water box width',scaleText(W.width)),
    row('Dryer outlet from far end',scaleText(L.edges.H-L.dryerPower)),row('Vent centre above floor','≈ '+scaleText(L.ventY)),
    h('h3',{},'Wall lengths'),h('p',{},'H, F, E and G match the sketch. To close the outline, D gains ¾″ at the bathroom step and I gains ½″ beside the door.'),table,
    sub('Estimated from photos',row('Niche opening',scaleText(N.width)+' × '+scaleText(N.height)),row('Niche from E / floor',scaleText(N.left)+' / '+scaleText(N.sill)),
      row('Washer and dryer width, each',scaleText(L.unitWidth)),row('Height to appliance tops',scaleText(L.unitHeight)),
      row('Wall to front of glass',scaleText(L.unitDepth)),row('Aisle at washer',scaleText(L.side-L.partition-L.unitDepth)),
      row('Water box sill / height',scaleText(W.bottom)+' / '+scaleText(W.height)),
      h('p',{},'The model assumes a tiled projection behind the niche inside the shower. Machine positions, service clearances, unmarked outlets, lights and trim are estimates. Check these on site before ordering fixtures.')));
  return sheet;
}
