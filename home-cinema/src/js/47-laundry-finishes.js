// The texture is a 48″ square field. Motifs are printed on large-format
// porcelain, with real joints only at the edges of the 24″ or 24 × 48″ pieces.
function laundryPattern(design,quiet=false){
  if(design.joinery)return fleurTile(fleurFloor().id);
  if(design.id==='celeste')return waterjetPattern(quiet);
  const c=mkCanvas(960,960),g=c.getContext('2d'),rand=rng(335),id=design.id;
  const disc=(x,y,r,col)=>{
    g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
  };
  g.fillStyle=id==='confetti'?'#f6e6cf':'#fbf1dc';g.fillRect(0,0,960,960);
  if(id==='tidepool'){
    // Alternating corners join across neighbouring tiles and the repeat.
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){
      g.save();g.translate(i*480,j*480);g.beginPath();g.rect(0,0,480,480);g.clip();
      if(i!==j){g.translate(480,0);g.rotate(Math.PI/2);}
      for(const [x,y] of [[0,0],[480,480]]){
        disc(x,y,318,'#287f80');disc(x,y,276,'#f5edd8');
        disc(x,y,253,'#88c6b8');disc(x,y,164,'#f5edd8');
        disc(x,y,140,'#e5a240');disc(x,y,104,'#f5edd8');
        disc(x,y,65,'#175159');
      }
      g.restore();
    }
  }else if(id==='confetti'){
    const pigments=['#a63d2b','#ee8665','#d09c37','#76344b','#f6b69a','#377273','#fffdf0','#b4664d'];
    for(let i=0;i<520;i++){
      const x=rand()*960,y=rand()*960,r=4+rand()**4*56,a=rand()*6, n=4+Math.floor(rand()*5);
      const pts=Array.from({length:n},(_,i)=>{
        const t=i*2*Math.PI/n, d=r*(.51+rand()*.53);
        return [Math.cos(t)*d,Math.sin(t)*d*.74];
      });
      g.fillStyle=pigments[Math.floor(rand()*pigments.length)];
      for(const dx of [-960,0,960])for(const dy of [-960,0,960]){
        if(x+dx+r<0||x+dx-r>960||y+dy+r<0||y+dy-r>960)continue;
        g.save();g.translate(x+dx,y+dy);g.rotate(a);
        g.beginPath();for(const p of pts)g.lineTo(...p);g.closePath();g.fill();g.restore();
      }
    }
  }else{
    for(const x of [240,720])for(const y of [240,720]){
      const dark=x===y;
      g.save();g.translate(x,y);g.rotate(dark?.18:-.18);
      for(let k=0;k<8;k++){
        g.rotate(Math.PI/4);
        g.beginPath();g.ellipse(0,124,47,89,0,0,Math.PI*2);
        g.fillStyle=dark?'#8075bd':'#cbc0e5';g.fill();
      }
      disc(0,0,56,dark?'#ffbf3a':'#544586');g.restore();
      for(const a of [-1,1])for(const b of [-1,1])disc(x+196*a,y+196*b,22,dark?'#edaa31':'#6c60a7');
    }
  }
  if(quiet){g.fillStyle='#fff9e8c9';g.fillRect(0,0,960,960);}
  for(let i=0;i<20000;i++){
    g.fillStyle=i%2?'#ffffff32':'#7e513b16';
    g.fillRect(rand()*960,rand()*960,1.4,1.4);
  }
  g.fillStyle=quiet?'#d2c8b6':'#b6ac9c';
  for(const i of [0,480]){
    if(!i||id!=='confetti')g.fillRect(i,0,2.5,960);
    g.fillRect(0,i,960,2.5);
  }
  return c;
}
function laundryPorcelain(design,quiet=false){
  return cached('porcelain '+design.id+quiet+(design.joinery?fleurFloor().id:''),()=>new THREE.MeshStandardMaterial({
    map:canvasTex(laundryPattern(design,quiet),true,[1/48,1/48]),roughness:.56
  }));
}
function laundrySplash(g,m,x0,x1,y0,y1,z,centered=false){
  const geo=new THREE.PlaneGeometry(x1-x0,y1-y0),uv=geo.attributes.uv;
  const u=centered?24-(x1-x0)/2:0,v=centered?24-(y1-y0)/2:0;
  for(let i=0;i<uv.count;i++)uv.setXY(i,u+uv.getX(i)*(x1-x0),v+uv.getY(i)*(y1-y0));
  meshAt(geo,m,(x0+x1)/2,(y0+y1)/2,z,g);
}
function laundryMaterials(design){
  const paint=(color,roughness=.44,metalness=0)=>cached('joinery'+color+roughness+metalness,
    ()=>new THREE.MeshStandardMaterial({color,roughness,metalness}));
  const finish=design.joinery&&fleurFinish();
  const cabinet=color=>finish?.id==='oak'?fleurOak():paint(color);
  const wood=woodMat(design.wood),casework=cabinet(finish?.paint||design.paint);
  const slab=finish?.oakTop?fleurWorktopOak():cached('laundry stone '+(finish?.id||design.id),()=>{
    const cv=noiseCanvas(512,{base:finish?.slab||(design.id==='confetti'?'#f7d9bb':design.id==='celeste'?'#f4f4f2':'#fff9ea'),amp:16,seed:818});
    const g=cv.getContext('2d'),r=rng(64);
    for(let i=0;i<1400;i++){
      g.fillStyle=i%2?'#d89c5725':'#6d58341c';g.fillRect(512*r(),512*r(),1+r()*1.3,1.5);
    }
    return new THREE.MeshStandardMaterial({map:canvasTex(cv),roughness:.31});
  });
  const shop=finish?.id==='harbour'&&fleurCupboardMode()==='baskets'?harbourMillwork():null;
  return {design,shop,wood,casework,slab,barPulls:finish?.barPulls,oakTop:finish?.oakTop,pale:paint(design.contrast),sink:finish&&cabinet(finish.sink),
    brushed:paint(finish?.metal||design.metal,.24,.77),
    shadow:paint(css(shade(finish?.paint||design.paint,-.68))),enamel:paint(design.id==='bloom'?'#ffda77':'#fffcf4',.19),
    stainless:paint('#b9c0c3',.27,.76),light:cached('laundry strip',()=>new THREE.MeshBasicMaterial({color:'#fff4d8'}))};
}

// Door furniture and face profiles. x, y and z locate the front face
// relative to its own wall. Leave a small reveal around every door.
function laundryFront(g,m,x0,x1,y0,y1,z,pull='horizontal',finish=m.casework){
  const {box,disc}=houseTools(g),w=x1-x0-.17,h=y1-y0-.17,x=(x0+x1)/2,y=(y0+y1)/2;
  const type=m.design.id;
  const framed=type==='tidepool'||type==='celeste'||type==='fleur';
  box(finish,x,y,z-.45,w,h,framed?.46:.7,.10);
  if(framed){
    const b=type==='celeste'?.97:type==='fleur'?1.35:1.55;
    for(const s of [-1,1]){
      box(finish,x+s*(w-b)/2,y,z-.16,b,h,.41,.09);
      box(finish,x,y+s*(h-b)/2,z-.16,w-2*b,b,.41,.09);
      if(type==='celeste'||type==='fleur'){
        box(finish,x+s*(w/2-b-.15),y,z-.16,.33,h-2*b,.22,.10);
        box(finish,x,y+s*(h/2-b-.15),z-.16,w-2*b,.33,.22,.10);
      }
    }
  }else if(type==='bloom'&&h>12){
    const n=Math.floor(w/1.18);
    for(let j=0;j<n;j++){
      box(finish,x+w*((j+.5)/n-.5),y,z-.12,w/n-.065,h-.1,.32,.15);
    }
  }
  if(pull==='none')return;
  const side=pull==='left'||pull==='right',below=pull==='low';
  const u=side?(pull==='left'?x0+1.73:x1-1.73):x,v=pull==='middle'?y:side?Math.min(y,y0+32):below?y0+1.7:y1-2.0;
  if(!m.barPulls&&(type==='celeste'||type==='fleur')&&(below||side)){
    disc(m.brushed,u,v,z+.06,.83,.13);
    disc(m.brushed,u,v,z+.45,.24,.82);
    houseTools(g).ball(m.brushed,u,v,z+.91,.64,.64,.43);
  }else if(type==='confetti'){
    disc(m.brushed,u,v,z+.25,.43,.8);
    disc(finish===m.casework?m.pale:m.casework,u,v,z+.72,1.05,.39);
  }else{
    const half=side?Math.min(m.barPulls?3.5:5,h/3):Math.min(3.5,w/4);
    const start=[u-(side?0:half),v-(side?half:0),z+1.02],end=[2*u-start[0],2*v-start[1],z+1.02];
    for(const [a,b] of [start,end])disc(m.brushed,a,b,z+.45,.22,1.17);
    strut(g,m.brushed,start,end,m.barPulls?.23:.19,undefined,16);
  }
}
function laundryStack(g,m,x,y,z,width,count){
  const {box,white}=houseTools(g);
  for(let i=0;i<count;i++){
    const cloth=i%2?m.pale:white;
    box(cloth,x+.2*Math.sin(i),y+.85+i*1.7,z,width,1.73,8.2,.72).rotation.y=Math.sin(i)*.06;
    box(cloth,x,y+.97+i*1.7,z+3.82,width-.7,.96,.71,.31);
  }
}
function laundryBottle(g,m,x,y,z,height,tint,pump=false){
  const {cyl,white,box}=houseTools(g);
  const r=height*.18;
  cyl(tint,x,y+height*.33,z,r,height*.66);
  cyl(tint,x,y+height*.72,z,r*.51,height*.14,r);
  cyl(white,x,y+height*.34,z,r+.025,height*.32);
  cyl(m.brushed,x,y+height*.85,z,r*.48,height*.12);
  if(pump){
    cyl(m.brushed,x,y+height*.95,z,.15,height*.14);
    box(m.brushed,x-.48,y+height,z,1.55,.21,.32,.08);
  }
}
