// Four printed repeats on one 24-inch porcelain tile. Keep the larger
// grout grid separate from the interlocking petals and corner rosettes.
function harbourMedallions(g,x,y){
  const blue='#536f7c',pale='#a0b6b8',ink='#344d58',ivory='#f5f4ec';
  function trace(path,color,width=0){
    const p=new Path2D(path);
    if(width){g.strokeStyle=color;g.lineWidth=width;g.stroke(p);}
    else{g.fillStyle=color;g.fill(p);}
  }
  g.fillStyle=ivory;g.fillRect(x,y,480,480);
  g.save();g.beginPath();g.rect(x,y,480,480);g.clip();
  for(let a=0;a<2;a++)for(let b=0;b<2;b++){
    g.save();g.translate(x+a*240+120,y+b*240+120);
    const contour='M-52 -78 C-47 -127 47 -127 52 -78 Q57 -57 78 -52';
    for(let k=0;k<4;k++){
      g.rotate(Math.PI/2);
      trace(contour,blue,6);
      g.save();g.scale(.88,.88);trace(contour,pale,4);g.restore();
      trace('M0 -25 C-24 -45 -14 -64 0 -85 C14 -64 24 -45 0 -25',blue);
      trace('M0 -35 Q-7 -51 0 -67 Q7 -51 0 -35',ivory);
      for(const sign of [-1,1]){
        g.save();g.scale(sign,1);
        trace('M4 -27 C27 -37 19 -68 37 -68 C34 -51 57 -25 4 -27',pale);
        trace('M8 -17 Q37 -47 58 -58 Q64 -29 40 -22 Q57 -37 46 -41 Q21 -18 8 -17',ink);
        trace('M79 -80 C52 -74 69 -111 91 -106 C115 -101 98 -76 89 -85 C85 -91 90 -98 94 -92',blue,5);
        trace('M112 -120 Q115 -100 120 -84 L120 -120Z',ink);
        g.restore();
      }
    }
    for(const [r,color] of [[22,ink],[16,ivory],[10,pale],[5,ink]]){
      g.fillStyle=color;g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.fill();
    }
    g.restore();
  }
  g.restore();
}

// Long-grain boards. Map the top and front edge in inches so the grain
// lines up across the sink cut-out and the separate service hatch.
function fleurWorktopOak(){
  return cached('Fleur honey oak worktop',()=>{
    const c=mkCanvas(1536,768),g=c.getContext('2d'),r=rng(190);
    for(let i=0;i<8;i++){
      const y=i*96;
      g.fillStyle=['#d7a572','#ce9966','#d49e6c','#daaa76'][i%4];
      g.fillRect(0,y,1536,96);
      g.save();g.beginPath();g.rect(0,y,1536,96);g.clip();
      const knot=200+1120*r();
      for(let j=0;j<180;j++){
        const h=r()*110-8;
        g.strokeStyle=j%3?'#88472537':'#fff0c44f';g.lineWidth=.36+r()*1.55;
        g.beginPath();
        for(let x=0;x<=1536;x+=6){
          const bend=12*Math.sin(h*.07)*Math.exp(-(((x-knot)/166)**2));
          g.lineTo(x,y+h+bend+2.2*Math.sin(x*.011+h*.04)+.71*Math.sin(x*.045)+r()*.91);
        }
        g.stroke();
      }
      g.restore();
    }
    return new THREE.MeshStandardMaterial({map:canvasTex(c,true),roughness:.38});
  });
}
function fleurOakGrain(g,m){
  if(!m.oakTop)return;
  for(const part of g.children){
    if(!part.isMesh||part.material!==m.slab)continue;
    const {position:p,uv,normal:n}=part.geometry.attributes;
    for(let i=0;i<p.count;i++){
      const x=part.position.x+p.getX(i),y=part.position.y+p.getY(i),z=part.position.z+p.getZ(i);
      uv.setXY(i,(Math.abs(n.getX(i))>.7?z:x)/76,(Math.abs(n.getY(i))>.7?z:y)/38);
    }
  }
}

// One piece of oak per wall. Draw the U and service notch directly in the
// deck outlines, so the grain continues around the openings without seams.
function harbourTop(g,m,wet){
  const {d,h,oak}=m.shop,s=d.sink,shape=new THREE.Shape(),bevel=.0625;
  const left=(wet ? .125 : h.start+.125)+bevel,right=(wet?d.width-.125:h.end)-bevel;
  const back=.125+bevel,front=(wet?d:h).depth-bevel;
  shape.moveTo(left,back);
  if(wet){
    const a=s.openingLeft-bevel,b=s.openingRight+bevel,z=s.openingBack-bevel;
    // Rounded shoulders illustrate the reveal. The delivered bowl governs.
    const r=1.125;
    shape.lineTo(right,back);shape.lineTo(right,front);shape.lineTo(b,front);
    shape.lineTo(b,z+r);shape.quadraticCurveTo(b,z,b-r,z);
    shape.lineTo(a+r,z);shape.quadraticCurveTo(a,z,a,z+r);
    shape.lineTo(a,front);
  }else{
    const a=h.hatch[0]-bevel,b=h.hatch[1]+bevel,z=h.hatchDepth+bevel;
    shape.lineTo(a,back);shape.lineTo(a,z-.25);shape.quadraticCurveTo(a,z,a+.25,z);
    shape.lineTo(b-.25,z);shape.quadraticCurveTo(b,z,b,z-.25);
    shape.lineTo(b,back);shape.lineTo(right,back);shape.lineTo(right,front);
  }
  shape.lineTo(left,front);shape.closePath();
  const geo=new THREE.ExtrudeGeometry(shape,{depth:oak-2*bevel,bevelSize:bevel,
    bevelThickness:bevel,bevelSegments:3,curveSegments:10});
  geo.rotateX(Math.PI/2);
  meshAt(geo,m.slab,0,(wet?d:h).top-bevel,0,g).name=wet?'D · oak sink deck':'H · folding counter';
}

// Model a scheduled front in the coordinates of its moving parent. The
// origin is the lower left pitch line, before the 1/16" edge deductions.
function harbourFront(g,m,ref,x0,y0,z){
  const f=m.shop.fronts.find(f=>f.id===ref),gap=m.shop.gap/2;
  const {box}=houseTools(g),{width:w,height:h}=f;
  const x=x0+gap+w/2,y=y0+gap+h/2,b=2.125;
  const face=m.casework;
  box(face,x,y,z-.46875,w,h,.5625,.058);
  for(const sign of [-1,1]){
    box(face,x+sign*(w-b)/2,y,z-.115,b,h,.23,.056);
    box(face,x,y+sign*(h-b)/2,z-.115,w-2*b,b,.23,.056);
    box(face,x+sign*(w/2-b-.125),y,z-.167,.25,h-2*b,.17,.08);
    box(face,x,y+sign*(h/2-b-.125),z-.167,w-2*b,.25,.17,.08);
  }
  if(!f.cc)return;
  const u=x0+gap+f.dx,v=y0+gap+f.dy,vertical=f.axis==='V';
  const projection=m.shop.pulls.projection;
  for(const sign of [-1,1]){
    const a=u+(vertical?0:sign*f.cc/2),b=v+(vertical?sign*f.cc/2:0);
    box(m.brushed,a,b,z+.5,vertical ? .5 : .375,vertical ? .375 : .5,1,.045);
    if(ref.startsWith('H3'))box(face,a,b,z-.09375,.4,.52,.1875,.03);
  }
  box(m.brushed,u,v,z+projection-.21875,vertical ? .5 : f.cc+.375,vertical?f.cc+.375:.5,.4375,.08);
}

function harbourHamper(bin,m,i,left,liner,border){
  const key=i?'D2b':'D2a',b=m.shop.boxes.find(q=>q.id===key);
  const {box}=houseTools(bin),side=b.width/2,shift=b.x-left;
  harbourFront(bin,m,key,-m.shop.d.pitch/2,4,22.75);
  // Move the box 3/16" toward the partition. Keep the bar centred on
  // the face. The removable spacer puts the liner ahead of the upper pull.
  box(m.wood,shift,5.5,12,b.width,.5,20,.065);
  for(const sign of [-1,1]){
    box(m.wood,shift+sign*(side-.25),14.75,12,.5,18,20,.055);
    box(m.wood,shift,14.75,12+sign*9.75,b.width-1,18,.5,.055);
    box(m.stainless,shift+sign*(side+.25),b.runner,12,.47,1.79,20,.045);
    box(liner,shift+sign*4.38,14.5,13.375,.22,17,15.96,.095);
    box(liner,shift,14.5,13.375+sign*7.88,8.52,17,.22,.095);
    box(border,shift+sign*4.23,22.92,13.375,.54,.66,16,.22);
    box(border,shift,22.92,13.375+sign*7.73,8.5,.66,.54,.22);
  }
  box(m.wood,shift,6.375,3.9375,b.width-1.15,1.25,2.875,.12);
  box(liner,shift,5.875,13.375,8.9,.25,16,.09);
  return shift;
}

// Four-hole bridge with two cross handles and separate pull-out spray.
// Turned fittings share a centreline 3" from D. Model the envelope above
// the worktop only. Thread lengths and bore sizes require the actual kit.
function harbourTap(parent,m){
  const {mixer:k,top}=m.shop.d,[hot,c,cold,spray]=k.holes;
  const g=laundryGroup(parent,'D · Kingston Brass '+k.model,0,top,k.depth);
  const {cyl,disc,white,ball}=houseTools(g),metal=m.brushed;
  const turn=(x,z,profile,mat=metal)=>{
    const points=profile.map(([r,h])=>new THREE.Vector2(r,h));
    meshAt(new THREE.LatheGeometry(points,24),mat,x,0,z,g);
  };
  for(const x of k.holes){
    const r=x===spray?1:1.0625;
    turn(x,0,[[r,0],[r,.09],[r-.07,.14],[.76,.53],[.75,.63],[.54,.69],[.54,1.23],[.64,1.33],[0,1.33]]);
  }
  strut(g,metal,[hot,2.67,0],[cold,2.67,0],.4,.4,24);
  for(const x of [hot,cold]){
    turn(x,0,[[.46,1.25],[.61,1.44],[.7,1.58],[.71,1.94],[.67,2.58],[.6,3.24],
      [.46,3.57],[.47,3.78],[.51,3.82],[.51,3.93],[.34,4.42],[.27,4.57],[.25,5.37]]);
    const h=5.4375,half=k.handle/2;
    ball(metal,x,h,0,.44,.44,.44);
    for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]]){
      const u=x+a*(half-.215),d=b*(half-.215);
      strut(g,metal,[x,h,0],[u,h,d],.13,.226,12);
      ball(metal,u,h,d,.215,.25,.215);
    }
    cyl(white,x,5.86,0,.3,.17);
  }
  turn(c,0,[[.53,1.24],[.53,2],[.71,2.22],[.79,2.71],[.73,3.44],[.57,4.04],
    [.45,4.16],[.45,4.33],[.53,4.46],[.69,5.52],[.67,6.61],[.51,7.36],[.5,7.54],
    [.57,7.62],[.55,7.73],[.43,7.82],[.43,8.76],[.61,9.09],[.61,9.91],
    [.49,10.21],[.24,10.31],[.24,10.76],[0,10.91]]);
  const up=k.height-.385,d=k.reach;
  laundryPipe(g,metal,[[c,9.54,0],[c,9.54,2.6],[c,10.03,3.75],
    [c,up-.6,6.18],[c,up,7.65],[c,up-.33,8.6],[c,11.47,d],[c,k.clearance+.35,d]],.385,38);
  turn(c,d,[[.59,k.clearance],[.59,10.22],[.64,10.31],[.56,10.41],[.52,10.59],[.38,10.73]]);
  cyl(m.shadow,c,k.clearance+.02,d,.535,.047);
  turn(spray,0,[[.6,1.23],[.55,1.49],[.39,2.09],[.36,3.21],[.45,4.46],[0,4.46]]);
  disc(metal,spray,k.sprayHeight-.54,0,.54,1.14);
  disc(m.shadow,spray,k.sprayHeight-.54,.58,.43,.03);
  strut(g,metal,[spray,4.43,-.51],[spray,2.42,-.91],.106,.09,12);
  batchParts(g);
}
