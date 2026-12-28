import { test } from 'node:test';
import { unzipSync } from 'three/addons/libs/fflate.module.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Exercise the same module fragments used by the offline page, without a WebGL context.
const source = name => readFileSync(new URL('../src/js/'+name+'.js',import.meta.url),'utf8');
const code=['00-core','46-laundry-plan','46-laundry-styles','46-laundry-surfaces','46-laundry-millwork','47-extra','47-wet','49-plan-data','69-rooms','69-sizes','69-laundry-sheet']
  .map(source).join('\n').replace(/^import .*$/gm,'');
function evaluate(expression) {
  const json=runInNewContext(code+'\nJSON.stringify(('+expression+'))',{
    matchMedia:()=>({matches:false}),navigator:{maxTouchPoints:0},CATALOG:{},FACTORIES:{},
  });
  return JSON.parse(json);
}

test('each plan uses the finished footprint, including stepped walls and the shared wet rooms',()=>{
  const data=evaluate("[0,1,2,3,4,5,6,7,'wet'].map(k=>planData(k))");
  assert.deepEqual(data.map(p=>p.bounds),[
    [-155,-257,228,185],[0,-126,228,185],[-155,0,-6,131],[37,-234,153,-130],
    [142,-216,228,0],[-64,-252.5,33,-125],[-155,-257,-47,-125],[-155,-121,25,0],[-155,-257,33,-125]]);
  for(const {outline,sections} of data){
    assert.ok(outline.every(([x,y],i)=>x!==outline.at(i-1)[0]||y!==outline.at(i-1)[1]));
    assert.ok(outline.reduce((sum,[x,y],i)=>sum+outline.at(i-1)[0]*y-outline.at(i-1)[1]*x,0)<0);
    for(const {rows} of sections)for(const [,value] of rows)assert.doesNotMatch(value,/NaN|undefined/);
  }
  assert.deepEqual(data[0].outline.slice(1,9),evaluate('geom().northWall.reverse()'));
  assert.deepEqual(data[0].rooms.find(r=>r.id===5).size,'8′ 1″ × 10′ 7½″');
  assert.deepEqual(data[5].outline,evaluate('[laundry.outline[1],...laundry.outline.slice(2,-1).reverse()].map(([x,z])=>[x,-z])'));
  assert.deepEqual(data[5].sections[1].rows.map(row=>row[1]),['5½″','71¼″','24½″','56¼″','62¾″','24½″','34¼″','103″','37″']);
  assert.equal(Object.fromEntries(data[5].sections[0].rows)['Floor area'],'67.9 ft²');
  assert.match(data[5].note,/55½″ and 36½″/);
  assert.equal(evaluate('planData(0,true).subtitle'),'383″ × 442″ · model span');
});
test('plan values follow the room, TV, cabinet design and unit switch without editing the layout',()=>{
  const {main,cinema,bed,first,fleur,unchanged}=evaluate(`(()=>{
    state.room.fireWall=143;
    state.tv.offset=1;
    state.laundryDesign='';
    const first=planData(5);
    state.laundryDesign='fleur';
    const before=snapshot();
    return {main:planData(0,true),cinema:planData(1),bed:planData(2),first,fleur:planData(5),unchanged:before===snapshot()};
  })()`);
  const values=sheet=>Object.fromEntries(sheet.sections.flatMap(s=>s.rows));
  assert.equal(values(main).Bedroom,'149″ × 143″');
  assert.equal(values(bed)['Wall depth'],'143″');
  assert.equal(values(cinema)['Flat wall'],'95½″');
  assert.equal(values(cinema)['Side depths'],'42″ / 55″');
  assert.equal(values(cinema)['45° cuts¹'],'10¼″ / 23¼″');
  assert.equal(values(cinema)['TV side gaps'],'15¾″ / 13¾″');
  assert.equal(values(first).Worktop,undefined);
  assert.equal(values(first)['Mirror size'],undefined);
  assert.equal(values(fleur)['Mirror size'],'30″ × 66″');
  assert.equal(values(fleur)['Clear each side'],'4½″');
  assert.equal(values(fleur).Worktop,'69″ × 33½″');
  assert.equal(values(fleur)['Hamper bay'],'12⅞″');
  assert.equal(values(fleur)['Dress drop'],'68″');
  assert.ok(unchanged);
});

test('field measurements keep independent 31¾″ straight walls with two 45° facets',()=>{
  const {bay,tvX}=evaluate('geom()');
  assert.deepEqual(bay,[[73,131],[73,162.75],[95.25,185],[178.75,185],[202,161.75],[202,130]]);
  assert.equal(tvX,137);
  assert.equal(evaluate('state.room.bayFace'),83.5);
  assert.equal(evaluate('ftin(31.75)'),'2′-7¾″');
  assert.equal((evaluate('bayDrawing()').match(/31.75″/g)||[]).length,2);
  const rows=Object.fromEntries(evaluate('geometryRows(state.room,state.fireplace)'));
  for(const side of ['left','right'])assert.equal(rows['Straight return · '+side],31.75);
});
test('old layouts update stock geometry and leave customised widths or moved furniture alone',()=>{
  const result=evaluate(`[{}, {face:79}, {console:130}].map(opts=>{
    const o=clone(DEFAULT_STATE);
    delete o.room.bayReturnLeft;delete o.room.bayReturnRight;
    o.room.bayFace=opts.face??84;
    o.items.find(i=>i.id==='console').x=opts.console??137.5;
    o.finish.wall='#112233';
    applyState(o,false);
    return [state.room.bayFace,state.items.find(i=>i.id==='console').x,state.finish.wall];
  })`);
  assert.deepEqual(result,[[83.5,137,'#112233'],[79,137.5,'#112233'],[83.5,130,'#112233']]);
});
test('both versions of the draft north wall reload on the measured footprint exactly once',()=>{
  const results=evaluate(`[false,true].map(clamped=>{
    const o=clone(DEFAULT_STATE);
    o.rev=5;o.laundryDesign='fleur';o.fleurFinish='ink';o.basementDoors={2:false};
    Object.assign(o.room,{fireWall:163,bayDepth:38,pilasterD:24,bayFace:84,ceiling:110,stairWidth:41});
    if(clamped)Object.assign(o.room,{bayReturnLeft:1,bayReturnRight:15.5,bayFace:85.5});
    else{delete o.room.bayReturnLeft;delete o.room.bayReturnRight;}
    o.items.find(it=>it.id==='console').x=clamped?128:137.5;
    applyState(o,false);
    const g=geom(),pending=pendingNorthRepair,first=snapshot();
    applyState(JSON.parse(first),false);
    return [g.northWall,g.outline.slice(-8),g.westY-state.room.pilasterD,houseRooms[2],
      state.items.find(it=>it.id==='console').x,state.room.ceiling,state.room.stairWidth,
      state.laundryDesign,state.fleurFinish,state.basementDoors[2],pending,pendingNorthRepair,snapshot()===first];
  })`);
  const north=[[228,130],[202,130],[202,161.75],[178.75,185],[95.25,185],[73,162.75],[73,131],[0,131]];
  assert.deepEqual(results,[137,128].map(x=>[north,north,119,[-155,0,-6,131],x,110,41,'fleur','ink',false,true,false,true]));
});
test('custom v5 rooms keep their returns and the bedroom follows the west shoulder',()=>{
  const actual=evaluate(`[117,131,144].map(fireWall=>{
    const o=clone(DEFAULT_STATE);o.rev=5;
    Object.assign(o.room,{fireWall,bayReturnLeft:29,bayReturnRight:32,pilasterD:14});
    applyState(o,false);
    const all=[0,1,2,3].flatMap(i=>bedroomPieces(i));
    return [geom().westY,houseRooms[2][3],state.room.bayReturnLeft,state.room.bayReturnRight,
      state.room.pilasterD,pendingNorthRepair,all.every(it=>{
        const [w,d]=houseSize(it.type,it.p),half=(it.rot%180?w:d)/2;
        return it.y-half>=0&&it.y+half<=fireWall;
      })];
  })`);
  assert.deepEqual(actual,[117,131,144].map(n=>[n,n,29,32,14,false,true]));
});
test('changing a single return keeps the other fixed and respects room limits',()=>{
  const results=evaluate(`[31,31.75,32,99].map(length=>{
    const r=clone(DEFAULT_STATE.room);
    r.bayReturnRight=length;constrainRoom(r);
    const {bay}=geom(r);
    return [bay[1][1]-bay[0][1],bay[4][1]-bay[5][1],r.bayFace];
  })`);
  assert.deepEqual(results,[[31.75,31,82.75],[31.75,31.75,83.5],[31.75,32,83.75],[31.75,54,105.75]]);
});
test('the actual floor polygon closes at D and I and preserves H, F, E and G',()=>{
  const {outline,edges,ceiling,door}=evaluate('laundry');
  assert.deepEqual(edges,{A:5.5,B:71.25,C:24.5,D:56.25,E:62.75,F:24.5,G:34.25,H:103,I:37});
  assert.equal(ceiling,84.75);assert.equal(door,30);
  const lengths=outline.map(([x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length];assert.ok(x===u||z===v);
    return Math.hypot(x-u,z-v);
  });
  assert.deepEqual(lengths,[...Object.values(edges),door]);
  const tape=evaluate('laundryTape');
  assert.equal(edges.D-tape.D,.75);assert.equal(edges.I-tape.I,.5);
  assert.equal(evaluate('laundryDrawing().includes("H  103″")'),true);
});
test('floor, walk mode and appliance obstacles use both steps',()=>{
  const cases=[[15,220,true],[15,230,false],[-50,181,false],[-50,200,true],[-18,230,true],
    [-18,125,true],[-23,166,true],[11,166,false],[15,193,false],[1,252,false],[-23,255,false]];
  for(const [x,z,ok] of cases) assert.equal(evaluate('wetWalk('+x+','+z+')'),ok,[x,z].join(','));
  assert.equal(evaluate('wetWalk(-140,219)'),false);
  assert.equal(evaluate('(state.basementDoors={shower:true}, wetWalk(-140,219))'),true);
});
test('H and D service datums and hardware placement',()=>{
  const L=evaluate('laundry');
  assert.equal(L.niche.depth,11.25);
  assert.equal(L.drainX,L.end);
  assert.equal(L.far-L.drainZ,15.25);assert.equal(L.drainY,14);
  assert.equal(L.end-L.niche.backX,11.25);
  assert.ok(L.step<L.niche.zMin && L.niche.zMin<L.drainZ);
  assert.ok(L.drainZ<L.niche.zMax && L.niche.zMax<L.far);
  assert.equal(L.water.left,43);assert.equal(L.water.width,12);
  assert.equal(L.edges.H-L.dryerPower,27);assert.equal(L.ventY,9);
  assert.ok(L.units[1]-L.units[0]>=L.unitWidth);
  assert.ok(L.units[1]+L.unitWidth/2<L.vent);
  assert.ok(L.side-L.unitDepth>L.latch);
});
test('wall D recess stays clear of shower tile and leaves the glass track free',()=>{
  const {niche:n}=evaluate('laundry'), c=evaluate('showerChase');
  assert.ok(c.face<n.backX && c.start<n.zMin && c.end>n.zMax);
  assert.ok(c.bottom<n.sill && c.top>n.sill+n.height);
  assert.ok(c.start>evaluate('glassZ')+1);
  assert.equal(evaluate('wetWalk(showerChase.face+1,laundry.drainZ)'),false);
  assert.equal(evaluate('wetWalk(showerChase.face-1,laundry.drainZ)'),true);
});
test('single-file build includes offline previews, no external imports or missing assets',()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  assert.equal((html.match(/data:image\/webp;base64,/g)||[]).length,2);
  assert.doesNotMatch(html,/__(TALL|WIDE|HALF_TABLES)__|<(?:script|link)[^>]+(?:src|href)=["']https?:/);
  assert.ok(html.includes('unfinished concrete'));
});

test('the ZIP contains only the current, byte-identical index.html',()=>{
  const archive=unzipSync(readFileSync(new URL('../Basement-Planner.zip',import.meta.url)));
  assert.deepEqual(Object.keys(archive),['index.html']);
  assert.ok(readFileSync(new URL('../index.html',import.meta.url)).equals(archive['index.html']));
});

test('all five laundry designs use the same shell, service points and appliance envelopes',()=>{
  const L=evaluate('laundry');
  const options=evaluate(`laundryDesigns.map(d=>{
    state.laundryDesign=d.id;
    const fit=laundryFit(laundryDesign());
    return {fit,room:laundry,rails:d.rails,sheet:laundryDrawing(),obstacles:laundryObstacles()};
  })`);
  assert.equal(options.length,5);
  assert.deepEqual(options.map(o=>o.fit.pole),[73,90,114,73,53]);
  for(const {fit,room,rails,sheet,obstacles} of options){
    assert.deepEqual(room,L);
    assert.equal(fit.right-fit.left,fit.storage?69:102);
    assert.deepEqual(fit.units,[59.25,87.25]);
    assert.equal(fit.units[0]-L.unitWidth/2-fit.baseEnd,1);
    assert.equal(fit.units[1]-fit.units[0]-L.unitWidth,1);
    assert.equal(fit.right-.75-(fit.units[1]+L.unitWidth/2),1);
    assert.equal(fit.top-1.25-L.unitHeight,1);
    assert.ok(fit.depth<L.edges.G && fit.depth+3<L.edges.I);
    assert.equal(fit.towerHeight,L.ceiling-.5);
    assert.ok(fit.towerStart>L.niche.left+L.niche.width && fit.towerEnd<L.edges.D);
    assert.ok(fit.sinkDepth<L.edges.C);
    const m=fit.mirror,lo=m.x-m.width/2,hi=m.x+m.width/2;
    assert.deepEqual([m.width,m.height,m.depth,m.bottom,m.kelvin],[30,66,1.5,10,2700]);
    assert.equal(lo-L.end-fit.sinkDepth,4.5);
    assert.equal(L.inset-hi,4.5);
    assert.equal(L.ceiling-m.height-m.bottom,8.75);
    assert.ok(obstacles.some(([l,s,r,n])=>l===lo&&r===hi&&s===-L.far&&n===m.depth-L.far));
    assert.match(sheet,/>Mirror</);
    assert.equal(L.side-L.unitDepth-L.partition,37);
    assert.equal(L.side-L.unitDepth-(L.end+fit.sinkDepth),37.75);
    assert.ok(obstacles.every(([a,b,c,d])=>[[a,b],[a,d],[c,b],[c,d]].every(
      ([x,y])=>L.rects.some(([l,s,r,n])=>x>=l&&x<=r&&y>=s&&y<=n))));
    assert.match(sheet,/Ironing/);
    assert.match(sheet,/Sink/);
    assert.match(sheet,/H  103″/);
    assert.match(sheet,/D  56.25″/);
    const B=fit.board;
    // The switch on I, upper doors on H and the stowed board are side by side.
    if(fit.storage){
      assert.ok(B.x-B.width/2>L.side-fit.storage.depth && B.x+B.width/2<L.side);
      assert.ok(B.z-L.near>fit.storage.end+1.25);
    }else assert.ok(B.x-B.width/2>L.latch+5.25+1.42 && B.x+B.width/2<L.side-13.7);
    assert.ok(B.y+B.length<L.ceiling && B.y-1>fit.top);
    assert.ok(B.z+B.length<L.near+(fit.storage?fit.right:fit.baseEnd));
    // Even the rectangular swept envelope, including the rubber feet,
    // clears each rail's end cap throughout the 90 degree motion.
    const rim=.15, cap=.75, toWall=L.side-B.x-B.width/2-rim;
    const sweep=Math.hypot(B.length+rim,B.y-fit.top);
    for(const [start,end,height,depth] of rails){
      // A high pole can sit beyond the radius even when the plan overlaps.
      const distance=Math.hypot(L.near+start-B.z,height-B.y);
      assert.ok(depth+cap<toWall || distance>sweep+cap);
      for(let angle=0;angle<=90;angle++){
        const theta=angle*Math.PI/180;
        // Test the separate front and top corners in board coordinates.
        const dz=L.near+start-B.z,dy=height-B.y;
        const along=dz*Math.sin(theta)+dy*Math.cos(theta);
        const across=dz*Math.cos(theta)-dy*Math.sin(theta);
        assert.ok(depth+cap<toWall || along>B.length+rim+cap || Math.abs(across)>B.y-fit.top+cap);
      }
      assert.ok(height-fit.top>27 && end<=L.edges.H);
    }
  }
});
test('pole-to-hem fit includes hangers and reserves two inches of air',()=>{
  assert.deepEqual(evaluate('laundryDesigns.map(laundryDrops)'),[[29.75],[29.75],[29.75,27.75],[40,68],[40,68]]);
  const fits=evaluate('laundryDesigns.map(d=>[19,36,38,38.25,60,66,68,70].map(n=>laundryGarmentFit(d,n)))');
  for(const [shorts,shirt] of fits.slice(0,3)){
    assert.ok(shorts.place);
    assert.deepEqual(shirt,{place:'',margin:-6.25});
  }
  assert.deepEqual(fits[4],fits[3]);
  const [,shirt,limit,longShirt,dress,longDress,touch,tooLong]=fits[3];
  assert.deepEqual(shirt,{place:'Counter rail',margin:4});
  assert.deepEqual(limit,{place:'Counter rail',margin:2});
  assert.equal(longShirt.place,'Dress bay');
  assert.deepEqual(dress,{place:'Dress bay',margin:8});
  assert.deepEqual(longDress,{place:'Dress bay',margin:2});
  assert.deepEqual(touch,{place:'',margin:0});
  assert.deepEqual(tooLong,{place:'',margin:-2});
});
test('Céleste leaves hook space, hanger depth and an open tray below the dress',()=>{
  const {L,d,f}=evaluate('({L:laundry,d:laundryDesigns[3],f:laundryFit(laundryDesigns[3])})');
  const [start,,y,z]=d.rails[0];
  assert.ok(L.ceiling-y>=4 && z-11>5.5 && z+11<f.depth);
  const [left,right]=d.upperDoors;
  assert.ok(left-.5>f.board.z-L.near+f.board.y-f.top && right+.5<start-.75);
  assert.ok(f.bay.shelf-f.bay.height>=4 && f.bay.front<f.sinkDepth && f.bay.back>1.29);
  assert.equal(f.bay.front-f.bay.back,18);
  assert.equal(f.towerEnd-f.towerStart-1.5,22.5);
  assert.ok(f.towerStart>L.far-L.drainZ+13);
});
test('Fleur keeps the tall storage clear of the entry and the twin hampers off the drain',()=>{
  const {L,f}=evaluate('({L:laundry,f:laundryFit(laundryDesigns[4])})');
  const p=f.storage,handle=1.21,hingeDepth=L.side-L.hinge;
  assert.equal(p.start+p.closet+p.rack,f.left);
  assert.deepEqual([p.closet,p.rack,f.baseEnd-f.left],[23,10,11.25]);
  assert.ok(f.left<L.water.left-2);
  assert.ok(p.depth<L.edges.I-5.25-1.42);
  assert.ok(f.bay.front<p.depth-.75 && f.bay.shelf-f.bay.height>=4);
  // Swing from the hinge 1.05″ behind the jamb. The closed handle and
  // both open leaves are inside this conservative projection.
  const folded=p.depth+(p.split-p.hinge)/2+1.34;
  assert.ok(hingeDepth-folded>L.door+.7);
  const rack=p.depth+p.travel+handle;
  assert.ok(Math.hypot(p.split+1.05,hingeDepth-rack)>L.door+.7);
  assert.ok(L.side-L.partition-rack>27);
  assert.ok(p.sinkBase>L.far-L.drainZ+13);
  assert.equal(p.binWidth,12.875);
  assert.equal(p.sinkBase+2*p.binWidth,f.towerEnd);
  const openAisle=L.side-L.unitDepth-L.end-(22.7+p.hamperTravel+handle);
  assert.ok(openAisle>18.5 && openAisle<19);
});
test('Fleur opens every compartment from five angles and also reveals each drawer on its own',()=>{
  const {all,focus,full,closed}=evaluate(`(()=>{
    const p=laundryFit(laundryDesigns.find(d=>d.id==='fleur')).storage;
    const focused=['bottom','middle','top','utility','basin','linen'];
    return {all:fleurOpenViews.map(v=>[isFleurView(v),fleurOpenings(v,p),fleurToggleView(fleurToggleView(v))===v]),
      focus:focused.map(v=>fleurOpenings(v,p)),full:fleurOpenings('allSink',p,true),closed:fleurOpenings('room',p)};
  })()`);
  const open={dress:85,flap:88,rack:20,drawers:[22,15,8],basin:80,utility:10,bins:[19,19]};
  assert.equal(all.length,5);
  for(const result of all)assert.deepEqual(result,[true,open,true]);
  assert.deepEqual(full,{...open,utility:18,drawers:[22,22,22]});
  assert.deepEqual(closed,{dress:0,flap:0,rack:0,drawers:[0,0,0],basin:0,utility:0,bins:[0,0]});
  for(let i=0;i<3;i++)assert.deepEqual(focus[i],{...closed,drawers:[0,1,2].map(j=>i===j?22:0)});
  assert.deepEqual(focus[3],{...closed,utility:18});
  assert.deepEqual(focus[4],{...closed,basin:80});
  assert.deepEqual(focus[5],{...closed,flap:88});
});
test('Fleur drawer pulls clear the door sweep, vanity doors and opposite wall',()=>{
  const {L,f}=evaluate("({L:laundry,f:laundryFit(laundryDesigns.find(d=>d.id==='fleur'))})");
  const p=f.storage,drawerFace=32.47,pull=1.21;
  const opening=L.side-L.partition-(drawerFace+p.drawerTravel+pull);
  assert.ok(opening>16.75 && opening<17);
  assert.ok(f.left>L.door && f.baseEnd<f.units[0]-L.unitWidth/2);
  assert.ok(p.utilityTravel<p.hamperTravel);
  // A closed knob projects 1.34″ from its door. The hinge stops short
  // of a right angle so neither knob projects into the adjacent bay.
  const leaf=Math.min(L.far-L.drainZ-.55,p.sinkBase-(L.far-L.drainZ));
  for(let deg=0;deg<=p.doorAngle;deg++){
    const theta=deg*Math.PI/180;
    assert.ok((leaf-1.73-.64)*Math.cos(theta)-1.34*Math.sin(theta)>0);
    assert.ok(22.7+leaf*Math.sin(theta)+1.34<L.side-L.unitDepth-L.end);
  }
  assert.ok(f.towerHeight-1.31+1.34<L.ceiling);
  assert.ok(p.depth+f.towerHeight-1.31-f.bay.shelf<L.side-L.hinge-L.door);
});
test('walk obstacles follow the new pair, counter and sink, then return to the original',()=>{
  const states=evaluate(`['','tidepool','confetti','bloom','celeste','fleur',''].map(id=>{
    state.laundryDesign=id;
    return [[6,134],[-55,239],[8,214],[-18,142],[-20,207],[-18,248]].map(([x,z])=>wetWalk(x,z));
  })`);
  assert.deepEqual(states[0],[true,true,true,true,true,true]);
  for(const current of states.slice(1,-2))assert.deepEqual(current,[false,false,false,true,true,true]);
  assert.deepEqual(states.at(-2),[true,false,false,true,true,true]);
  assert.equal(evaluate('(state.laundryDesign="fleur",inAppliance(11,134))'),true);
  assert.deepEqual(states.at(-1),states[0]);
});

test('Fleur finishes only change materials and preserve both wall layouts',()=>{
  const rows=evaluate(`fleurFinishes.map(o=>{
    state.laundryDesign='fleur';state.fleurFinish=o.id;state.fleurCupboard='dress';
    const floor=fleurFloor().id;
    state.fleurWaterjet=true;const locked=fleurFloor().id;state.fleurWaterjet=false;
    return {id:o.id,floor,locked,fit:laundryFit(laundryDesign()),obstacles:laundryObstacles()};
  })`);
  assert.deepEqual(rows.map(o=>o.id),['mist','laurel','oak','ink','fig','harbour']);
  for(const row of rows){
    assert.equal(row.floor,row.id);assert.equal(row.locked,'mist');
    assert.deepEqual(row.fit,rows[0].fit);assert.deepEqual(row.obstacles,rows[0].obstacles);
  }
});

test('Harbour Blue fits two clean baskets past the folded door without moving the joinery',()=>{
  const {original,fit,plan,drops,shirt,dress,other,previous}=evaluate(`(()=>{
    state.laundryDesign='fleur';const d=laundryDesign();
    const capture=()=>({fit:laundryFit(d),obstacles:laundryObstacles()});
    const original=capture();
    state.fleurFinish='harbour';
    const fit=capture(),plan=planData(5),drops=laundryDrops(d);
    const shirt=laundryGarmentFit(d,36),dress=laundryGarmentFit(d,60);
    state.fleurCupboard='baskets';state.fleurFinish='oak';
    const other=capture();
    state.fleurCupboard='dress';state.fleurFinish='harbour';
    return {original,fit,plan,drops,shirt,dress,other,previous:capture()};
  })()`);
  assert.deepEqual(previous,original);
  assert.deepEqual(other.fit,fit.fit);
  assert.deepEqual(fit.obstacles.slice(0,-1),other.obstacles);
  const apron=fit.obstacles.at(-1);
  assert.deepEqual(apron,[-40.25,3.34-252.5,-39.75,27.16-252.5]);
  const {carry:c,storage:p,bay}=fit.fit;
  assert.equal(bay,null);
  assert.deepEqual(other,{...original,fit:{...original.fit,bay:null,carry:c}});
  assert.deepEqual([c.width,c.depth,c.height,c.levels,c.clear],[16,19,12,[17.5,36],17.75]);
  for(const y of c.levels){
    const ceiling=c.shelves[c.shelves.indexOf(y)+1]-c.thickness;
    assert.equal(ceiling-y-c.height,5.75);
  }
  const angle=p.angle*Math.PI/180;
  // Bound the folded leaf and the full bar pull, including its standoffs.
  const edge=p.hinge+(p.split-p.hinge)*Math.cos(angle)+(.75+1.02+.23)*Math.sin(angle);
  assert.ok(c.centre-c.width/2-edge>.5);
  assert.ok(p.split-.75-.1-(c.centre+c.width/2)>.5);
  assert.ok(c.front-c.depth>1.29 && c.front<p.depth-.75);
  assert.deepEqual(drops,[40]);
  assert.deepEqual(shirt,{place:'Counter rail',margin:4});
  assert.deepEqual(dress,{place:'',margin:-20});
  const sizes=Object.fromEntries(plan.sections.flatMap(s=>s.rows));
  assert.equal(sizes['Clean baskets'],'2 × 16″ × 19″');
  assert.equal(sizes['Shelf clearance'],'17¾″');
  assert.equal(sizes['Dress drop'],undefined);
});

test('Fleur directs a separate pair of 2700 K lights to each worktop and dims the entry',()=>{
  const {levels,lamp,spots,report,half,off}=evaluate(`({
    levels:fleurLevels(),lamp:fleurLamp,spots:fleurSpots,report:fleurLightReport(),
    half:fleurLightReport({task:.5,entry:.3}),off:fleurLightReport({task:0,entry:0})
  })`);
  assert.deepEqual(lamp,{kelvin:2700,lumens:850,beam:90,aperture:3,cri:95});
  assert.deepEqual(levels,{task:1,entry:.6});
  assert.deepEqual(spots.map(p=>[p.key,p.x,p.z]),[['A',-14,143],['H1',6,177],['H2',6,212],['D1',-42,238.5],['D2',-42,209.5]]);
  for(const {x,z} of spots)assert.ok(evaluate('onLaundryFloor('+x+','+z+')'));
  for(const key of ['fold','sink']){
    assert.ok(report[key].min>=250);
    assert.ok(report[key].mean>=350&&report[key].mean<=450);
  }
  // Compare the selected spacing with one centred sink light of the
  // same output. The second fixture raises light at the ends of the deck.
  const single=evaluate(`fleurLightReport(fleurLevels(),[
    ...fleurSpots.filter(p=>!p.key.startsWith('D')),
    {key:'D',x:laundry.end+22,z:(laundry.far+laundry.step)/2}
  ])`);
  assert.equal(single.sink.mean,243);
  assert.ok(report.sink.min>single.sink.min*1.8);
  for(const key of ['fold','sink','aisle']){
    assert.equal(off[key].mean,0);
    assert.ok(Math.abs(half[key].mean*2-report[key].mean)<=1);
  }
});

test('Fleur cladding covers the folding surface and surrounds the open niche on all sides',()=>{
  const {layout,fit,L}=evaluate(`(()=>{
    const fit=laundryFit(laundryDesigns[4]);return {layout:fleurPanels(fit),fit,L:laundry};
  })()`);
  const area=([x0,x1,y0,y1])=>(x1-x0)*(y1-y0);
  const {fold,foldSide,surround,inset,sinkSide}=layout;
  assert.equal(fold[0],fit.left);
  assert.ok(fold[1]>=fit.right&&fold[1]<L.edges.H);
  assert.ok(fold[2]>fit.top+2.45);
  assert.equal(foldSide[1],fit.depth);
  assert.equal(foldSide[2],fit.top);
  assert.equal(sinkSide[1],fit.sinkDepth);
  assert.equal(sinkSide[2],36);
  assert.deepEqual(inset,[4,27,40,82]);
  assert.equal(surround.reduce((a,r)=>a+area(r),0)+area(inset),L.edges.D*(L.ceiling-36));
  for(const [l,r,b,t] of surround)
    assert.ok(r<=inset[0]||l>=inset[1]||t<=inset[2]||b>=inset[3]);
});
test('Fleur wall selections independently follow or override the cabinet finish',()=>{
  const rows=evaluate(`(()=>{
    state.fleurFinish='oak';
    const pair=()=>[fleurAccent('counter'),fleurAccent('sink')],out=[pair()];
    state.fleurFloral=true;out.push(pair());
    state.fleurSinkAccent='ink';state.fleurCounterAccent='plain';out.push(pair());
    state.fleurSinkAccent='auto';state.fleurCounterAccent='mist';
    state.fleurFinish='fig';out.push(pair());
    state.fleurCounterAccent='unknown';out.push(pair());
    return out;
  })()`);
  assert.deepEqual(rows,[['oak','oak'],['oak','floral'],['plain','ink'],['mist','fig'],['fig','fig']]);
});

test('The Brick is the starter sofa, while saved and imported seating stays in place',()=>{
  const result=evaluate(`(()=>{
    setupHouse(true);
    const starters=state.items.filter(it=>it.id==='sectional'||it.type==='ottoman');
    const initial=clone(starters);
    const other=()=>state.items.filter(it=>it.id!=='sectional');
    const before=clone(other());
    const alt=setCinemaSectional('zigane');
    alt.p={color:'grey',recline:'full'};
    alt.x=151;
    const saved=clone(state);
    applyState(saved,false);
    setupHouse();
    const restored=state.items.find(it=>it.id==='sectional');
    const preserved=clone(restored);
    const brick=setCinemaSectional('enval');
    const back=state.items.filter(it=>it.id==='sectional');
    const after=other();
    const sizes=[houseSize(brick.type,brick.p),BRICK.height,BRICK.body,BRICK.chaise];
    applyState(clone(DEFAULT_STATE),false);
    setupHouse();
    return {initial,preserved,back,before,after,sizes,imported:state.items[0].type};
  })()`);
  assert.deepEqual(result.initial,[{id:'sectional',type:'enval',x:158,y:55,rot:0,p:{}}]);
  assert.deepEqual(result.back,result.initial);
  assert.deepEqual(result.sizes,[[127,96],34,37,65]);
  assert.deepEqual(result.preserved,{id:'sectional',type:'zigane',x:151,y:52,rot:0,p:{color:'grey',recline:'full'}});
  assert.deepEqual(result.after,result.before);
  assert.equal(result.imported,'sectional');
});

test('graphics defaults are device-specific and saved modes remain valid',()=>{
  const {desktop,touch,unchanged}=evaluate(`(()=>{
    const before=snapshot(),values=[null,'fast','balanced','high','bad','toString','__proto__'];
    const keys=touch=>values.map(v=>displayQuality(v,touch));
    return {desktop:keys(false),touch:keys(true),unchanged:snapshot()===before};
  })()`);
  assert.deepEqual(desktop,['balanced','fast','balanced','high','balanced','balanced','balanced']);
  assert.deepEqual(touch,['fast','fast','balanced','high','fast','fast','fast']);
  assert.ok(unchanged);
});

test('4K, high-DPI and ultrawide live views respect the per-mode and motion budgets',()=>{
  const sizes=evaluate(`Object.keys(profiles).map(k=>{
    const area=(w,h,dpr,touch,move,scale=1,limit=8192)=>{
      const ratio=displayRatio(k,w,h,dpr,touch,move,scale,limit);
      return [Math.floor(w*ratio),Math.floor(h*ratio)];
    };
    return {desktop:area(3840,2160,2,false,false),moving:area(3840,2160,2,false,true),
      touch:area(1024,1366,3,true,false),touchMove:area(1024,1366,3,true,true),
      wide:area(12000,120,2,false,false,1,4096),small:area(720,480,1,false,false,.68),
      slow:area(3840,2160,2,false,false,.68),fast:area(3840,2160,2,false,true,.4)};
  })`);
  const pixels=([width,height])=>width*height;
  for(const [i,s] of sizes.entries()){
    const budgets={desktop:[1350000,2073600,3200000][i],moving:600000,touch:[1100000,1370000,1750000][i],touchMove:380000};
    for(const [view,limit] of Object.entries(budgets)){
      const count=pixels(s[view]);
      assert.ok(count<=limit && count>.99*limit,view+' '+i+' rendered '+count);
    }
    assert.equal(s.wide[0],4096);
    assert.ok(s.small[0]>=720 && s.small[1]>=480);
    assert.ok(pixels(s.slow)<pixels(s.desktop) && pixels(s.slow)>pixels(s.moving));
    assert.ok(pixels(s.fast)<pixels(s.moving));
  }
});

test('Harbour shop dimensions keep gross pitches, reveals, pulls and drawer sides distinct',()=>{
  const {issue:s,alternate:a,initial,after}=evaluate(`(()=>{
    const initial=snapshot(),issue=harbourMillwork(),alternate=harbourMillwork(laundryTape.D);
    return {issue,alternate,initial,after:snapshot()};
  })()`);
  assert.equal(initial,after);
  assert.deepEqual(s.modules.map(u=>[u.id,u.width,u.depth,u.height]),[
    ['H1',23,22.25,80.25],['H2',10,22.25,80.25],['H3',11.25,25.375,35],
    ['H4',.75,31.75,39],['D1',29.5,21.375,30.75],['D2',25.75,21.375,30.75]
  ]);
  assert.deepEqual(s.h.hatch,[41,61]);
  assert.equal(s.h.end-s.stock-s.h.baseEnd,57);
  assert.deepEqual(s.h.shelves,[4.75,17.5,36,54.5,65.5,77.25]);
  assert.deepEqual(s.clear,{drawers:16.625,rack:27.5,closed:37.75,apron:37.25,bins:18.375,utility:19.375});
  for(const [v,pitch,width] of [[s,12.875,10.75],[a,12.5,10.375]]){
    assert.equal(v.d.tap,15.25);
    const sink=v.d.sink;
    const mixer=v.d.mixer;
    assert.equal(mixer.model,'KS1270AXBS');
    assert.deepEqual(mixer.holes,[11.25,15.25,19.25,23.75]);
    assert.ok(mixer.depth-mixer.handle/2>.5 && mixer.depth+1.0625<sink.back);
    assert.ok(mixer.depth+mixer.reach>sink.openingBack && mixer.depth+mixer.reach<sink.front);
    assert.equal(sink.model,'DV-1K022');
    assert.ok(v.modules.find(m=>m.id==='D1').width>=Math.max(sink.minimumBase,sink.width+3));
    assert.equal(sink.centre,v.d.tap);
    assert.deepEqual([sink.left,sink.right,sink.back,sink.bottom],[3.34,27.16,6.34,24.67]);
    assert.deepEqual([sink.openingLeft,sink.openingRight,sink.openingBack],[3.925,26.575,6.92]);
    assert.equal(v.d.pitch,pitch);
    assert.equal(v.d.width,30+2*pitch+v.scribe);
    assert.equal(v.fronts.length,13);
    assert.equal(v.fronts.filter(f=>f.cc===v.pulls.long).length,7);
    assert.equal(v.fronts.filter(f=>f.cc===v.pulls.short).length,4);
    for(const f of v.fronts){
      assert.equal(f.width,f.b-f.a-v.gap);
      assert.equal(f.height,f.hi-f.lo-v.gap);
      if(f.axis){
        assert.equal(f.dx+f.a+v.gap/2,f.u);
        assert.equal(f.dy+f.lo+v.gap/2,f.v);
      }
    }
    for(const b of v.boxes){
      assert.equal(b.opening-b.width,1);
      const f=v.fronts.find(f=>f.id===b.id);
      const sorter=['D2a','D2b'].includes(b.id);
      assert.equal(Math.abs(f.u-b.x),sorter?.1875:0);
      if(sorter)assert.deepEqual([f.width,b.width,b.depth,b.travel],[pitch-.125,width,20,19]);
    }
  }
});
