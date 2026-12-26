// A finish is part of the layout code. Swapping it rebuilds only the fitted
// elements of Room 5, leaving the room shell and other rooms untouched.
function chooseLaundry(id){
  const before=laundryDesign();
  if(id===(before?.id||''))return;
  pushHistory();
  state.laundryDesign=id;
  fitLaundry();
  commit();
  const view=shot==='connections'?'room':shot;
  if(mode!=='orbit'||view!==shot||!before||!id)jumpRoom(5,view);
  else invalidate(3);
}
function compareLaundry(){
  const modal=h('dialog',{id:'laundryOptions','aria-labelledby':'laundryTitle'});
  const current=laundryDesign();
  const choices=laundryDesigns.map((o,i)=>{
    const plan=laundryFit(o);
    const art=laundryPattern(o);
    art.setAttribute('aria-hidden','true');
    const palette=h('div',{class:'laundrySwatches'},art,...[o.paint,o.contrast,o.wood,o.metal].map(color=>h('i',{style:'background:'+color})));
    const use=h('button',{'aria-pressed':o===current?'true':'false',onclick:()=>{
      modal.close();chooseLaundry(o.id);
    }},o===current?'Viewing '+o.name:'View '+o.name);
    return h('article',{},palette,h('div',{},
      h('small',{},'0'+(i+1)+'  /  '+o.rate),h('h3',{},o.name),
      h('strong',{},o.rails.length===2?'2 × 57″ rails':plan.pole+'″ rail','  ·  '+o.tower+'″ tower'),
      h('p',{},o.tile+'.'),h('p',{},o.sink+'.'),h('p',{},o.storage),use));
  });
  modal.append(h('header',{},h('h2',{id:'laundryTitle'},'Three laundry designs'),
    h('button',{'aria-label':'Close',onclick:()=>modal.close()},'×')),
    h('p',{},'All three keep the room and hookups in place. The 102 × 33½″ worktop spans the pair on H. A 39 × 14″ board folds down over the left end, beside the door.'),
    h('section',{},choices),
    h('footer',{},h('button',{onclick:()=>{modal.close();chooseLaundry('');}},'Original room'),
      h('span',{},'Use Laundry view to inspect the sink, board and floor. Sizes shows the plan and site checks.')));
  modal.addEventListener('keydown',e=>e.stopPropagation());
  modal.onclose=()=>modal.remove();
  document.body.append(modal);modal.showModal();
}
