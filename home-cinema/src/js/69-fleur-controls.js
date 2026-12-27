// Each wall follows the selected palette until a finish is pinned to it.
// The close-up buttons return the whole screen to the model on phones.
function fleurStudio(){
  const panel=h('dialog',{id:'fleurStudio','aria-labelledby':'fleurTitle'});
  const waterjet=h('input',{type:'checkbox',checked:!!state.fleurWaterjet});
  const shirts=h('input',{type:'checkbox',checked:!!state.fleurShirts,onchange:()=>{
    pushHistory();state.fleurShirts=shirts.checked;commit();invalidate(3);
  }});
  const description=h('p',{class:'fleurDescription'});
  const choices=fleurFinishes.map(o=>{
    const tile=fleurTile(o.id);
    tile.setAttribute('aria-hidden','true');
    return h('button',{'aria-label':o.name,onclick:()=>change(o.id)},tile,
      h('i',{style:'background:'+o.paint}),h('i',{style:'background:'+o.slab}),
      h('i',{style:'background:'+o.metal}),h('span',{},o.name));
  });
  function menu(area,key,title){
    return roomMenu(title,[
      ['auto','Match cabinets'],...fleurFinishes.map(o=>[o.id,fleurAccents[o.id][area]]),
      ...(area==='sink'?[['floral','Original peony wallpaper']]:[]),['plain','Shoji White paint']
    ],id=>change(fleurFinish().id,{[key]:id}),'auto');
  }
  const counter=menu('counter','fleurCounterAccent','Counter backsplash');
  const sink=menu('sink','fleurSinkAccent','Sink surround');
  const cupboard=roomMenu('Tall cupboard',[['baskets','Two carry baskets'],['dress','Dress rail']],
    id=>change(fleurFinish().id,{fleurCupboard:id}),fleurCupboardMode());
  function refresh(){
    const finish=fleurFinish();
    choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(fleurFinishes[i]===finish)));
    cupboard.value=fleurCupboardMode();
    waterjet.checked=!!state.fleurWaterjet;
    counter.options[0].textContent='Auto · '+fleurAccents[finish.id].counter;
    sink.options[0].textContent='Auto · '+fleurAccents[finish.id].sink;
    counter.value=state.fleurCounterAccent||'auto';
    sink.value=state.fleurSinkAccent||(state.fleurFloral?'floral':'auto');
    description.textContent=finish.details+' · '+fleurFloor().floor;
  }
  function change(id,changes={}){
    setFleurFinish(id,changes);
    refresh();
  }
  function detail(view,label){
    return h('button',{onclick:()=>{
      jumpRoom(5,view);
      panel.close();
    }},label);
  }
  waterjet.onchange=()=>change(fleurFinish().id,{fleurWaterjet:waterjet.checked});
  const report=h('div',{class:'fleurReadout','aria-live':'polite'});
  const plan=h('canvas',{width:630,height:400,role:'img','aria-label':'Five pot lights over the entry, folding surface and sink'});
  function showLevels(){
    const levels=fleurLevels(),values=fleurLightReport(levels);
    report.replaceChildren(...[['Fold',values.fold],['Sink',values.sink],['Aisle',values.aisle]].map(
      ([label,v])=>h('div',{},h('strong',{},v.mean+' lx'),label)));
    drawFleurLights(plan,levels);
  }
  const level=(key,name,value)=>slider(key,name,0,100,5,Math.round(value*100),v=>v+'%',v=>{
    state[key]=v;setFleurLevels();showLevels();invalidate(3);
  });
  const {entry,task}=fleurLevels();
  panel.append(h('header',{},h('h2',{id:'fleurTitle'},'Fleur'),h('button',{'aria-label':'Close finishes',onclick:()=>panel.close()},'Done')),
    h('div',{class:'fleurChoices'},...choices),description,
    h('label',{},waterjet,' Keep the blue waterjet floor'),
    h('label',{},shirts,' Show shirts on the rail'),
    h('div',{class:'fleurWalls'},h('span',{},'Tall cupboard'),cupboard,detail('cupboard','View inside')),
    h('h3',{},'Backsplashes'),
    h('p',{},'Auto follows the cabinet palette. Choose a finish to keep it on that wall.'),
    h('div',{class:'fleurWalls'},
      h('span',{},'Counter'),counter,detail('counterTile','View counter'),
      h('span',{},'Sink'),sink,detail('sinkTile','View sink')),
    h('div',{class:'fleurPairings'},
      h('button',{onclick:()=>change('ink',{fleurCounterAccent:'mist',fleurSinkAccent:'mist',fleurWaterjet:true})},'Inkwell + Delft'),
      h('button',{onclick:()=>change(fleurFinish().id,{fleurCounterAccent:'auto',fleurSinkAccent:'auto',fleurWaterjet:false})},'Match all finishes')),
    h('p',{},'Shoji White SW 7042 · matte walls, flat ceiling and satin trim.'),
    h('h3',{},'Pot lights · 2700 K'),
    h('p',{},'Five 3″ downlights · 850 lm each · 90° beam · CRI 95+'),
    level('fleurTask','Counter and sink',task),level('fleurEntry','Entry',entry),report,
    h('p',{},'Estimated direct light only. Garments, reflections and the actual fixture will affect the readings.'),
    h('details',{},h('summary',{},'Fixture positions'),plan,
      h('p',{},'H1 / H2 · 27″ off H, 52″ and 87″ from the door wall.'),
      h('p',{},'D1 / D2 · 22″ off D, 14″ and 43″ from the end wall E.'),
      h('p',{},'A · 47″ off H, 18″ from the door wall. Check joists and services before cutting.')));
  refresh();showLevels();
  panel.addEventListener('keydown',e=>e.stopPropagation());
  panel.onclose=()=>panel.remove();
  document.body.append(panel);panel.showModal();
}
function drawFleurLights(canvas,levels){
  const g=canvas.getContext('2d'),L=laundry,fit=laundryFit(laundryDesign());
  const X=z=>73+(z-L.near)*3.94,Y=x=>31+(L.side-x)*3.45;
  function zone(z,x,w,d,fill){
    g.fillStyle=fill;g.fillRect(X(z),Y(x),3.94*w,3.45*d);
  }
  g.fillStyle='#231f1a';g.fillRect(0,0,canvas.width,canvas.height);
  g.beginPath();for(const [x,z] of L.outline)g.lineTo(X(z),Y(x));
  g.fillStyle=SHOJI_WHITE;g.fill();
  zone(L.near,L.side,fit.left,fit.storage.depth,'#b89a78');
  zone(L.near+fit.left,L.side,L.edges.H-fit.left,fit.depth,'#9bb1b3');
  zone(L.step,L.end+fit.sinkDepth,L.edges.D,fit.sinkDepth,'#9bb1b3');
  g.strokeStyle='#fff4dd';g.lineWidth=3;g.stroke();
  g.font='bold 22px system-ui';g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#fff6e9';g.fillText('H',X(L.near+68),16);g.fillText('D',X(L.far-28),384);
  g.save();g.translate(48,Y(L.hinge+15));g.rotate(-Math.PI/2);g.fillText('Door',0,0);g.restore();
  for(const {x,z,key} of fleurSpots){
    const u=X(z),v=Y(x),level=key==='A'?levels.entry:levels.task;
    g.beginPath();g.arc(u,v,44,0,2*Math.PI);g.fillStyle='rgba(255, 228, 153,'+level*.68+')';g.fill();
    g.beginPath();g.arc(u,v,24,0,2*Math.PI);g.fillStyle='#45362a';g.fill();
    g.fillStyle='#fff3cb';g.fillText(key,u,v);
  }
}
