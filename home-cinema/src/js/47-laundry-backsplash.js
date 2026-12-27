// Every panel uses coordinates from the corresponding wall elevation. The
// installer can return the material along the sides without scaling its motif.
function fleurPanel(g,name,mat,[l,r,b,t],z=.29,x0=l,y0=b){
  if(r<=l||t<=b)return;
  const w=r-l,h=t-b,[u,v]=mat.userData.inches||[w,h];
  const geo=new THREE.PlaneGeometry(w,h),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)*w+l-x0)/u,(uv.getY(i)*h+b-y0)/v);
  const panel=meshAt(geo,mat,(r+l)/2,(b+t)/2,z,g);
  panel.name=name;
  return panel;
}
function fleurEdge(g,m,l,r,y,z=.37){
  return span(g,m.brushed,l,r,y-.09,y+.09,.04,z,.04);
}
// Real concave and convex surfaces retain their shadows in an oblique view.
function fleurRibs(g,bounds,z,color='#ede0c8'){
  const [l,r,b,t]=bounds,n=Math.round((r-l)/1.12),w=(r-l)/n;
  const mat=cached('Fluted porcelain '+color,()=>new THREE.MeshStandardMaterial({
    color,roughness:.39
  }));
  const geo=new THREE.PlaneGeometry(r-l,t-b,n*10,1);
  const p=geo.attributes.position;
  for(let i=0;i<p.count;i++)p.setZ(i,.17*Math.sin(Math.PI*(p.getX(i)+(r-l)/2)/w)**2);
  geo.computeVertexNormals();
  const panel=meshAt(geo,mat,(l+r)/2,(b+t)/2,z,g);
  panel.name='Fleur · reeded porcelain';
}
function fleurArch(g,m,material,w){
  const mid=(w+laundry.niche.left+laundry.niche.width)/2,b=36.02,r=11.55,s=61.45;
  // An applied tile arch with a round metal edge. The surveyed wall and
  // original rectangular niche stay in place behind the finishes.
  const outline=[[mid-r,b],[mid+r,b]];
  for(let i=0;i<=60;i++){
    const a=Math.PI*i/60;
    outline.push([mid+r*Math.cos(a),s+r*Math.sin(a)]);
  }
  const geo=new THREE.ShapeGeometry(shapeFrom(outline)),uv=geo.attributes.uv;
  const [u,v]=material.userData.inches;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)-mid)/u,(uv.getY(i)-b)/v);
  meshAt(geo,material,0,0,.365,g).name='D · marine fan arch';
  for(const x of [mid-r,mid+r])strut(g,m.brushed,[x,b,.38],[x,s,.38],.145);
  laundryPipe(g,m.brushed,outline.slice(2).map(([x,y])=>[x,y,.38]),.145,90);
}
function fleurFoldSplash(parent,m,fit){
  const chosen=fleurAccent('counter'),id=chosen==='harbour'?'oak':chosen;
  if(id==='plain')return;
  const g=laundryGroup(parent,'H · folding backsplash');
  const wing=laundryGroup(g,'H · folding return',laundry.edges.H,0,0,-Math.PI/2);
  const {fold,foldSide}=fleurPanels(fit);
  const [left,right,b,high]=fold;
  const lower=id==='ink'||id==='oak'?fleurStone(id):fleurGlaze(id);
  for(const [p,bounds] of [[g,fold],[wing,foldSide]]){
    const [l,r,y,t]=bounds,back=p===g;
    const name=back?'H · backsplash field':'H · return field';
    const u=back?left:l-(right-left);
    if(id==='mist'){
      fleurPanel(p,'H · Delft border',fleurFrieze(),[l,r,b,b+6],.30,u-.75,b);
      if(!back)fleurPanel(p,name,lower,[l,r,y,b],.29,u,b);
      fleurEdge(p,m,l,r,b+6.1);
      fleurPanel(p,name,lower,[l,r,b+6.19,t],.29,u,b+6.19);
    }else if(id==='ink'||id==='oak'){
      const join=id==='ink'?56.25:60.25;
      fleurPanel(p,'H · slab backsplash',lower,[l,r,y,Math.min(t,join)],.31,u,b);
      if(t>join){
        if(id==='ink')fleurPanel(p,name,fleurGlaze(id),[l,r,join,t],.29,u,join);
        else fleurRibs(p,[l,r,join,t],.18);
        fleurEdge(p,m,l,r,join,.43);
      }
    }else fleurPanel(p,name,lower,bounds,.29,u,b);
  }
  // The tail of the worktop meets the end wall. Finish the two exposed
  // edges here, and stop at the fixed tower on the opposite end.
  fleurEdge(wing,m,0,fit.depth,foldSide[3]);
  span(wing,m.brushed,fit.depth-.14,fit.depth,foldSide[2],foldSide[3],.04,.36,.03);
  span(g,m.brushed,left,left+.16,b,high,.03,.395,.025);
  batchParts(wing);batchParts(g);
}
function fleurSinkSplash(parent,m,f,sides){
  const chosen=fleurAccent('sink'),id=chosen==='harbour'?'oak':chosen;
  if(id==='plain'||id==='floral')return;
  const g=laundryGroup(parent,'D · sink backsplash');
  const {surround,inset,sinkSide}=fleurPanels(f),L=laundry;
  const [a,b]=inset,bottom=sinkSide[2],w=L.edges.D;
  const oak=id==='oak',ink=id==='ink',laurel=id==='laurel';
  const field=oak||ink?fleurStone(id):fleurGarden(id);
  const glaze=oak?null:fleurGlaze(id);
  const join=oak?57:laurel?50.25:bottom;
  for(const [l,r,low,high] of surround){
    if(laurel)fleurPanel(g,'D · glazed dado',glaze,[l,r,low,Math.min(join,high)],.29,0,bottom);
    if(oak){
      fleurPanel(g,'D · travertine',field,[l,r,low,Math.min(join,high)],.31,0,bottom);
      if(high>join)fleurRibs(g,[l,r,Math.max(low,join),high],.17);
    }else fleurPanel(g,'D · feature panel',field,[l,r,Math.max(low,join),high],.29,0,bottom);
  }
  if(laurel||oak)for(const [l,r] of [[0,a],[b,w]])fleurEdge(g,m,l,r,join,.42);
  if(ink)fleurArch(g,m,glaze,w);
  if(oak)fleurRibs(g,inset,.14-L.niche.depth,chosen==='harbour'?'#54768b':'#97654b');
  else fleurPanel(g,'D · recessed tile',glaze,inset,.3-L.niche.depth,a-1,bottom);
  // Trim the existing casing on the outside of the opening. The shelf
  // edges and the lights under them are kept clear of the cladding.
  for(const x of [a-1.19,b+1.19])span(g,m.brushed,x-.075,x+.075,39.59,82.95,.23,.47,.03);
  for(const [i,side] of sides.entries()){
    const l=i?0:L.edges.C-f.sinkDepth,r=l+f.sinkDepth,edge=i?r:l;
    const y=sinkSide[2],t=laurel?join:sinkSide[3];
    const face=oak||ink?field:glaze;
    const u=i?-w:r;
    fleurPanel(side,'D · tiled return',face,[l,r,y,t],.25,u,y);
    fleurEdge(side,m,l,r,t);
    span(side,m.brushed,edge-.085,edge+.085,y,t,.025,.34,.025);
  }
  batchParts(g);
}
