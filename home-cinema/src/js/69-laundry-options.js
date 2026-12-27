function setFleurFinish(id,changes={}){
  if(id===fleurFinish().id&&Object.keys(changes).every(key=>changes[key]===state[key]))return;
  const full=FX.laundry.storage.full;
  pushHistory();
  Object.assign(state,{fleurFinish:id,...changes});
  fitLaundry();
  FX.laundry.storage.full=full;
  commit();invalidate(3);
}
// A finish is part of the layout code. Swapping it rebuilds only the fitted
// elements of Room 5, leaving the room shell and other rooms untouched.
function chooseLaundry(id){
  const before=laundryDesign(),previous=shot;
  if(id===(before?.id||''))return;
  pushHistory();
  state.laundryDesign=id;
  fitLaundry();
  commit();
  const view=previous==='connections'||isFleurView(previous)?'room':!id&&(previous==='ironing'||previous==='mirror')?'entry':previous;
  const changedWall=!!before?.joinery!==!!laundryDesign()?.joinery;
  if(mode!=='orbit'||view!==previous||!before||!id||changedWall&&(view==='ironing'||view==='room'&&camera.aspect<.85))jumpRoom(5,view);
  else invalidate(3);
}
function compareLaundry(){
  const modal=h('dialog',{id:'laundryOptions','aria-labelledby':'laundryTitle'});
  const current=laundryDesign();
  const outcomes=[];
  const selectDesign=id=>{modal.close();chooseLaundry(id);};
  const choices=laundryDesigns.map((o,i)=>{
    const plan=laundryFit(o);
    const art=laundryPattern(o);
    art.setAttribute('aria-hidden','true');
    const swatch=o.joinery?fleurFinish():o;
    const palette=h('div',{class:'laundrySwatches'},art,...[swatch.paint,swatch.sink&&o.joinery?swatch.sink:o.contrast,o.wood,swatch.metal].map(color=>h('i',{style:'background:'+color})));
    const use=h('button',{'aria-pressed':o===current?'true':'false',onclick:()=>selectDesign(o.id)},
      o===current?'Viewing '+o.name:'View '+o.name);
    const result=h('div',{class:'laundryResult'});
    outcomes.push(result);
    return h('article',{},palette,h('div',{},
      h('small',{},'0'+(i+1)+'  /  '+o.rate),h('h3',{},o.name),
      h('strong',{},o.rails.length===2?'2 × 57″ rails':plan.pole+'″ rail','  ·  ',plan.storage?'2 hampers':o.tower+(plan.bay?'″ bay':'″ tower')),
      h('div',{},laundryDrops(o).map(scaleText).join(' / ')+' drop'),result,
      h('p',{},o.tile+'.'),h('p',{},o.sink+'.'),h('p',{},plan.carry?'Two removable clean baskets in the tall cupboard, a 10″ supply rack and a 69″ folding counter.':o.storage),use));
  });

  // The fit check is a temporary comparison, not a change to the layout.
  const slider=h('input',{type:'range',min:12,max:78,step:.25,value:36,id:'garmentLength',oninput:check});
  const value=h('output',{'for':'garmentLength'});
  const presets=[['Shorts',19],['Shirt',36],['Dress',60]].map(([label,num])=>
    h('button',{value:num,onclick:()=>{slider.value=num;check();}},label+' '+scaleText(num)));
  const summary=h('div',{class:'laundrySummary',role:'status'});
  function check(){
    const length=slider.valueAsNumber, fits=[];
    value.textContent=scaleText(length);
    slider.setAttribute('aria-valuetext',length+' inches');
    for(const btn of presets)btn.setAttribute('aria-pressed',String(+btn.value===length));
    laundryDesigns.forEach((d,i)=>{
      const {place,margin}=laundryGarmentFit(d,length);
      if(place)fits.push(d);
      outcomes[i].classList.toggle('fits',!!place);
      outcomes[i].textContent=place?place+' · '+scaleText(margin)+' clear':
        margin<0?scaleText(-margin)+' too long':margin===0?'Hem touches surface':scaleText(margin)+' gap · tight';
    });
    summary.replaceChildren();
    if(fits.length&&fits.length<=2){
      const {place,margin}=laundryGarmentFit(fits[0],length);
      for(const o of fits){
        const view=place==='Dress bay'?(o.joinery?'cupboard':'facing'):'room';
        summary.append(h('button',{onclick:()=>{selectDesign(o.id);jumpRoom(5,view);}},'View '+o.name+' →'));
      }
      summary.append(h('span',{},place+' leaves '+scaleText(margin)+' below the hem.'));
    }else summary.textContent=!fits.length?'No rail leaves 2″ below this hem.':fits.length===choices.length?
      'All five designs leave at least 2″ below the hem.':'Fits with 2″ to spare in '+fits.map(o=>o.name).join(', ')+'.';
  }
  check();
  modal.append(h('header',{},h('h2',{id:'laundryTitle'},'Five laundry designs'),
    h('button',{'aria-label':'Close',onclick:()=>modal.close()},'×')),
    h('div',{class:'laundryMeasure'},
      h('div',{class:'laundryPresets'},h('label',{'for':'garmentLength'},'Pole to hem ',value),...presets),
      slider,h('div',{class:'laundryMeasureInfo'},
        h('span',{},'Measure on a hanger from pole centre to lowest hem. Allow 2″ for air.'),summary)),
    h('section',{},choices),
    h('footer',{},h('button',{onclick:()=>selectDesign('')},'Original room'),
      h('span',{},'All five keep the walls, door, hookups and folding board. Fleur has a 69″ worktop beside tall storage. The first four have a 102″ worktop.')));
  modal.addEventListener('keydown',e=>e.stopPropagation());
  modal.onclose=()=>modal.remove();
  document.body.append(modal);modal.showModal();
}
