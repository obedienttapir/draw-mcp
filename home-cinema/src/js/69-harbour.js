// HB-01 is the Harbour Blue basket layout only. The visual model uses
// rounded trim and pull sizes. This sheet gives finished pricing dimensions.
function harbourSizes(row,sub){
  const s=harbourMillwork(),other=harbourMillwork(laundryTape.D);
  // Preserve the sixteenths in pull axes and the 1/16″ edge offsets.
  // The room's ordinary dimension formatter rounds non-eighths to quarters.
  const fmt=v=>{
    if(Number.isInteger(v*8))return planInches(v).replace(/^0(?=[⅛¼⅜½⅝¾⅞])/,'');
    if(!Number.isInteger(v*16))return v+'″';
    return (v>=1?Math.floor(v)+' ':'')+(v*16%16)+'/16″';
  };
  const size=(...v)=>v.map(fmt).join(' × ');
  const table=(heads,rows)=>h('table',{},
    h('thead',{},h('tr',{},heads.map(t=>h('th',{scope:'col'},t)))),
    h('tbody',{},rows.map(r=>h('tr',{},r.map(t=>h('td',{},t))))));
  const note=t=>h('p',{},t);
  const views=h('div',{class:'shopViews'},[
    ['All on H','allPair'],['All on D','allSink'],['Baskets','cupboard'],['Tower','supplies'],
    ['Drawers','drawers'],['Apron sink','basin'],['Sorters','hampers'],['Services','connections']
  ].map(([text,shot])=>h('button',{type:'button',onclick:()=>{
    views.closest('dialog').close();jumpRoom(5,shot);
  }},text)));
  const a=s.fronts.find(f=>f.id==='D2a'),b=other.fronts.find(f=>f.id==='D2a');
  return h('details',{id:'harbourSizes',open:location.hash==='#harbour-shop'},
    h('summary',{},'Harbour Blue · cabinet schedule'),
    note('HB-01   /   Pricing dimensions in inches. Face wall H from the door end or D from the mirror end. Measure heights from the high point of the finished floor. Verify on site before cutting.'),
    views,
    table(['Box','W × D × H','Base height'],s.modules.map(m=>[m.id,size(m.width,m.depth,m.height),fmt(m.bottom)])),
    note('H1 baskets · H2 supply tower · H3 drawers · H4 end panel · D1 sink · D2 sorter. Box depths exclude fronts and rear gaps. The 30″ sink allocation includes the left ½″ filler.'),
    row('H · clear appliance bay',size(s.h.end-s.stock-s.h.baseEnd,s.h.top-s.oak)),
    row('D1 · fluted apron','DeerValley '+s.d.sink.model),
    row('Sink W × D × H',s.d.sink.width+'″ × '+s.d.sink.depth+'″ × '+s.d.sink.height+'″'),
    note('Set the fluted side forward, centred on the drain at 15¼″. Trace the actual sink before routing the oak. The base must support the full bowl independently.'),
    row('D1 · bridge tap and spray','Kingston Brass '+s.d.mixer.model),
    note('Four centres from E at '+s.d.mixer.holes.map(fmt).join(', ')+'. All '+fmt(s.d.mixer.depth)+' from D. The centre foot feeds the spray. Check the template and thread engagement before drilling.'),
    row('D · net hamper front',size(a.width,a.height)),
    row('At '+fmt(other.d.width)+' on D',size(b.width,b.height),true),
    note('Resolve D and I on site. Keep the drain fixed. Confirm product templates, machine gaps, swing stops and support steel before signing off.'),
    sub('Finished fronts & pulls',
      note('Allow a ⅛″ joint at each shared edge. Pull centres are measured from the left wall and the floor. V is vertical, H is horizontal.'),
      table(['Front','W × H','Pull centre'],s.fronts.map(f=>[f.id,size(f.width,f.height),f.axis?fmt(f.u)+' / '+fmt(f.v)+' '+f.axis:'None'])),
      note('Top Knobs Amwell in Flat Black. Four M2630 on H2a and H3. Seven M2631 cover the other pulled fronts. Allow 1⅜″ projection.')),
    sub('Handle layout on each front',
      note('Locate the centre of the bar from the finished lower left corner, looking at the face. X goes right and Y goes up. Verify the screw centres on a sample before drilling.'),
      table(['Front','X / Y','Centres'],s.fronts.filter(f=>f.axis).map(f=>[f.id,fmt(f.dx)+' / '+fmt(f.dy),fmt(f.cc)+' '+f.axis])),
      note('Mark half the verified spacing each way from the centre along the indicated axis. Test the jig on scrap first.')),
    sub('Drawers & travel',
      table(['Box','Outside W × D × H','Travel'],s.boxes.map(b=>[b.id,size(b.width,b.depth,b.height),fmt(b.travel)])),
      note('Allow ½″ per side for the selected slides. Confirm a 19″ stop on the 20″ hamper runners. At full travel the pull leaves '+fmt(s.clear.bins)+' to the glass. Operate one side at a time.')),
    sub('Finish & construction',
      note('¾″ veneer-core cases with clear maple interiors. Blue satin recessed-panel fronts with 2⅛″ frames. Removable black kicks at 4″ high, recessed 3″.'),
      row('White oak · finished thickness',fmt(s.oak)),
      row('H · finished field before cutouts',size(s.h.end-s.h.start-.125,s.h.depth-.125)),
      row('H · removable service cover','20″ opening'),
      row('D · before sink template',size(s.d.width-.25,s.d.depth-.125)),
      note('Seal all faces and cuts. Support both tops and the apron sink independently of the appliances. Sample the oak and blue together under 2700 K light.')));
}
