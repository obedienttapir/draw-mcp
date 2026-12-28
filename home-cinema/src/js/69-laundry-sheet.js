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
  const swing=k*L.door,design=laundryDesign(),fit=design&&laundryFit(design);
  let furniture='',boardOverlay='';
  if(fit){
    const {left,right,depth,towerStart,towerEnd,sinkDepth,board,storage:p}=fit;
    const basin=fit.carry&&fleurFinish().id==='harbour'&&harbourBasin();
    const swatch='fill="'+design.paint+'"';
    const caption=(x,y,t,r=0)=>'<g fill="#fff" font-size="10" font-family="system-ui" text-anchor="middle">'+label(x,y,t,r)+'</g>';
    furniture=rect(X(L.near+left),Y(L.side),k*(right-left),k*depth,swatch)+
      rect(X(L.far-towerEnd),Y(L.end+sinkDepth),k*(towerEnd-towerStart),k*sinkDepth,swatch)+
      rect(X(L.far-towerStart),Y(L.end+sinkDepth),k*(towerStart-.5),k*sinkDepth,'fill="#fff6e9"')+
      (basin?
        rect(X(L.drainZ-basin.width/2),Y(L.end+basin.front),k*basin.width,k*basin.depth,'rx="5" fill="#687f81"'):
        rect(X(L.drainZ)-23,Y(L.end+21),46,33,'rx="5" fill="#687f81"'))+
      caption(X(L.drainZ),Y(L.end+11),'Sink');
    if(p){
      const tall=(start,w,name,r)=>rect(X(L.near+start),Y(L.side),k*w,k*p.depth,'fill="#4c6c85" stroke="#fff"')+
        caption(X(L.near+start+w/2)+(r?3:0),Y(L.side-p.depth/2)+(r?0:3),name,r);
      furniture+=tall(p.start,p.closet,fit.carry?'Baskets':'Tall',0)+tall(p.split,p.rack,'Rack',-90);
      for(const [i,name] of ['Lights','Darks'].entries()){
        const z=L.far-p.sinkBase-p.binWidth*(i+1);
        furniture+=rect(X(z),Y(L.end+sinkDepth),k*p.binWidth,k*sinkDepth,'fill="#567584" stroke="#fff"')+
          caption(X(z+p.binWidth/2)+3,Y(L.end+sinkDepth/2),name,-90);
      }
    }else furniture+=caption(X(L.far-(towerEnd+towerStart)/2),Y(L.end+10),fit.bay?'Dress':'Tall')+
      caption(X(L.near+22),Y(L.side-9),'Counter');
    const m=fit.mirror;
    furniture+=rect(X(L.far-m.depth),Y(m.x+m.width/2),k*m.depth,k*m.width,'fill="#438082" stroke="#37676a"')+
      '<g fill="#28585b" font-size="10" font-family="system-ui" text-anchor="middle">'+label(X(L.far-4),Y(m.x),'Mirror',-90)+'</g>';
    boardOverlay=rect(X(board.z),Y(board.x+board.width/2),k*board.length,k*board.width,'rx="6" fill="#455e68" fill-opacity=".68" stroke="#fff" stroke-dasharray="4 3"')+
      caption(X(board.z+board.length/2),Y(board.x)+3,'Ironing');
  }
  const line=[a,b,c,d,e,f,g,h,i,j].map(v=>v.join(',')).join(' ');
  return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Laundry plan with A through I wall lengths" viewBox="0 0 380 313">'+
    '<polygon points="'+line+'" fill="#e6d6c0"/>'+
    rect(X(N.zMin),Y(L.end),k*N.width,k*N.depth,'fill="#e2c699" stroke="#875d36" stroke-dasharray="3 2"')+
    furniture+(fit||L).units.map((u,index)=>{
      const x=X(u+L.near);
      return rect(x-k*L.unitWidth/2,i[1]+8,k*L.unitWidth,k*L.unitDepth-11,'rx="3" fill="#534d48"')+
        rect(x-23,i[1]+k*L.unitDepth-5,46,6,'rx="3" fill="#ac9985"')+
        '<g fill="#fffaf2" font-family="system-ui" font-size="11" text-anchor="middle">'+label(x,i[1]+(fit?.storage?62:44),index?'Dryer':'Washer')+'</g>';
    }).join('')+boardOverlay+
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
  const drain=L.far-L.drainZ, design=laundryDesign();
  if(design){
    const fit=laundryFit(design),p=fit.storage;
    const m=fit.mirror,boardAt=p?'H':'I';
    sheet.append(h('h3',{},design.name+' · proposed fit'));
    const shop=fit.carry&&fleurFinish().id==='harbour';
    if(shop)sheet.append(harbourSizes(row,sub));
    sheet.append(plan,
      h('p',{class:'figNote'},(p?'The board folds against the fixed side of the supply cabinet.':'The dashed board folds up against I.')+' The blue dot marks the drain below the niche.'),
      row('H · worktop',scaleText(fit.right-fit.left)+' × '+scaleText(fit.depth)),
      row('Counter height',scaleText(fit.top)),
      row('H · washer / dryer centres',fit.units.map(scaleText).join(' / ')),
      row('H · nominal hanging length',design.rails.map(([a,b])=>scaleText(b-a)).join(' + ')),
      row('Counter to pole',design.rails.map(r=>scaleText(r[2]-fit.top)).join(' / ')),
      ...(fit.bay?[
        row('H · shirt rail above floor',scaleText(design.rails[0][2])),
        row((p?'H':'D')+' · dress rail length / height',scaleText(fit.bay.front-fit.bay.back)+' / '+scaleText(fit.bay.height)),
        row((p?'H':'D')+' · tray to pole',scaleText(fit.bay.height-fit.bay.tray)),
        h('p',{},'A 36″ shirt has 4″ of air below it. A 60″ dress has 8″. Measure from the pole centre with the garment on its hanger. Check your reach at the 80¼″ rail and provide blocking for wet loads. Leave the door end clear for ironing.'),
      ]:[]),
      ...(fit.carry?[
        row('H · clean baskets',fit.carry.levels.length+' × '+scaleText(fit.carry.width)+' W × '+scaleText(fit.carry.depth)+' D × '+scaleText(fit.carry.height)+' H'),
        row('H · basket shelves from floor',fit.carry.levels.map(scaleText).join(' / ')),
        row('H · clear height per section',scaleText(fit.carry.clear)),
        h('p',{},'Lift each basket by its handholds and carry it upstairs. Check the rim and loaded height against the folded door and shelf before ordering. A 36″ shirt clears the folding counter by 4″.'),
      ]:[]),
      row(boardAt+' · folding board',fit.board.length+'″ × '+fit.board.width+'″'),
      row('E · arched LED mirror',scaleText(m.width)+' × '+scaleText(m.height)),
      row('Bottom / top above floor',scaleText(m.bottom)+' / '+scaleText(m.bottom+m.height)),
      row('Clear each side',scaleText(L.inset-m.x-m.width/2)),
      row('Projection / backlight',scaleText(m.depth)+' · '+m.kelvin+' K'),
      h('p',{},'Confirm wall backing, concealed power, driver access and the fixture rating near the sink before installation.'),
      ...(p?[
        row('H · cupboard / pull-out widths',scaleText(p.closet)+' / '+scaleText(p.rack)),
        row('H · supply rack travel',scaleText(p.travel)),
        row('D · delicates rail height',scaleText(p.sinkPole)),
        row('D · hamper bays','2 × '+planInches(p.binWidth)),
        row('D · hamper travel',scaleText(p.hamperTravel)),
        h('p',{},(fit.carry?'Keep clean baskets in the tall cupboard. ':'Leave the cupboard open while drying. ')+'Pull out either hamper from the side and close it before opening a machine. '+(shop?'The selected pull leaves '+planInches(harbourMillwork().clear.bins)+' at full travel.':'About 18½″ remains at the tightest point with the drawer out.')),
      ]:[row(fit.bay?'D · bay width / height':'D · tower width / height',scaleText(design.tower)+' / '+scaleText(fit.towerHeight))]),
      h('p',{},'Machine centres are measured from the door end. Check the actual pair, side gaps, exhaust offset, counter support and shutoff access on site. Try the board at about 42″ high before fixing the hinge.'),
      h('h3',{},'Room and services'));
  }
  if(!design)sheet.append(plan,h('p',{class:'figNote'},'The niche is on wall D, shared with the shower. The blue dot marks the drain, measured from the corner with E.'));
  sheet.append(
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
