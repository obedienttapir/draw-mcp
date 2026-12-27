// Large porcelain fields. Print the contrasting dots and stars on a single
// tile so the only grout lines are the outside joints.
function fleurTile(id){
  if(id==='mist')return waterjetPattern(false);
  const c=mkCanvas(960,960),g=c.getContext('2d'),r=rng(122);
  const poly=(pts,color)=>{
    g.fillStyle=color;g.beginPath();
    for(const [x,y] of pts)g.lineTo(x,y);
    g.closePath();g.fill();
  };
  g.fillStyle=id==='fig'?'#f6e6d7':'#f5efe1';g.fillRect(0,0,960,960);
  for(const x of [0,480])for(const y of [0,480]){
    if(id==='harbour')harbourMedallions(g,x,y);
    else if(id==='laurel'){
      g.fillStyle=x===y?'#a1ac97':'#f5f1df';g.fillRect(x,y,480,480);
    }else if(id==='oak'){
      for(const a of [-1,1])for(const b of [-1,1]){
        const u=x+240+240*a,v=y+240+240*b;
        poly([[u,v],[u-a*67,v],[u,v-b*67]],'#674736');
      }
    }else if(id==='ink'){
      g.save();g.translate(x+240,y+240);
      for(let k=0;k<8;k++){
        const tip=k%2===0?216:163;
        poly([[0,0],[0,-tip],[29,-69]],'#324969');
        poly([[0,0],[0,-tip],[-29,-69]],'#91aaba');
        poly([[-21,-69],[21,-69],[0,-107]],'#f5efe1');
        g.rotate(Math.PI/4);
      }
      g.fillStyle='#cb9e69';g.beginPath();g.arc(0,0,23,0,Math.PI*2);g.fill();g.restore();
    }
  }
  if(id==='fig'){
    const chips=['#925161','#ca9180','#794653','#c59f77','#fffaf2','#af9488','#e4c7ad'];
    for(let j=0;j<1030;j++){
      const x=r()*960,y=r()*960,s=3+32*r()**5,angle=r()*Math.PI;
      const pts=Array.from({length:6},(_,i)=>{
        const t=i*Math.PI/3+angle,d=s*(.52+.58*r());
        return [x+Math.cos(t)*d,y+Math.sin(t)*d*.81];
      });
      poly(pts,chips[Math.floor(r()*chips.length)]);
    }
  }
  for(let i=0;i<36000;i++){
    g.fillStyle=i%2?'#fffefa35':'#87644e17';
    g.fillRect(r()*960,r()*960,r()*3,1.8);
  }
  g.fillStyle='#b4a998';
  for(const i of [0,480]){
    if(!i||id!=='fig')g.fillRect(i,0,2.5,960);
    g.fillRect(0,i,960,2.5);
  }
  return c;
}
function fleurPaint(sheen){
  return cached('Fleur Shoji '+sheen,()=>new THREE.MeshStandardMaterial({
    color:SHOJI_WHITE,roughness:{ceiling:1,wall:.83,trim:.43}[sheen]
  }));
}
function fleurOak(){
  return cached('Fleur oak veneer',()=>{
    const c=mkCanvas(512,768),g=c.getContext('2d'),r=rng(418);
    g.fillStyle='#c3986e';g.fillRect(0,0,512,768);
    for(let i=0;i<1350;i++){
      const x=r()*512;
      g.strokeStyle=i%4?'#7e46272a':'#fce2b958';g.lineWidth=.3+r()*2.15;
      g.beginPath();
      for(let y=0;y<=768;y+=8)
        g.lineTo(x+Math.sin(.009*y+x*.055)*3+Math.sin(y*.032+x*.02)*.83+r()*.7,y);
      g.stroke();
    }
    return new THREE.MeshStandardMaterial({map:canvasTex(c),roughness:.5});
  });
}

// Room-side finishes only. Leave the shared wall meshes, cutaways and the
// adjoining rooms' saved paint untouched. Split D at the surveyed recess.
function fleurRoomPaint(interior){
  const L=laundry,N=L.niche,paint=laundryGroup(interior,'Fleur · Shoji White SW 7042');
  const wall=fleurPaint('wall'),trim=fleurPaint('trim');
  function face([x,z],[u,v],low,high,m=wall,offset=.018){
    const w=Math.hypot(u-x,v-z),nx=(v-z)/w,nz=(x-u)/w;
    const panel=meshAt(new THREE.PlaneGeometry(w,high-low),m,
      (x+u)*.5+nx*offset,(low+high)*.5,(z+v)*.5+nz*offset,paint);
    panel.rotation.y=Math.atan2(nx,nz);
  }
  for(let i=0;i<L.outline.length-1;i++){
    const a=L.outline[i],b=L.outline[i+1];
    if(i===3){
      const start=[L.end,N.zMin],end=[L.end,N.zMax];
      face(a,start,0,L.ceiling);face(end,b,0,L.ceiling);
      face(start,end,0,N.sill);face(start,end,N.sill+N.height,L.ceiling);
      face(start,[N.backX,N.zMin],N.sill,N.sill+N.height);
      face([N.backX,N.zMax],end,N.sill,N.sill+N.height);
      const {box}=houseTools(paint);
      for(const h of [N.sill+.03,N.sill+N.height-.03])
        box(wall,L.end-N.depth/2,h,(N.zMin+N.zMax)/2,N.depth,.06,N.width);
    }else face(a,b,0,L.ceiling);
    if(state.finish.baseboards!==false)face(a,b,.1,3.5,trim,.366);
  }
  face(L.outline.at(-1),L.outline[0],80,L.ceiling);
  batchParts(paint);
  return paint;
}
function fleurLighting(interior){
  const pots=laundryGroup(interior,'Fleur · 2700 K downlights');
  const {cyl,mat}=houseTools(pots),h=laundry.ceiling,r=fleurLamp.aperture/2;

  for(const {key,x,z} of fleurSpots){
    cyl(fleurPaint('trim'),x,h-.07,z,r+.48,.14);
    cyl(mat('#7e6c5f'),x,h-.15,z,r,.07);
    const lens=cached('Fleur opal '+key,()=>new THREE.MeshBasicMaterial({color:'#ffe0b0'}));
    cyl(lens,x,h-.195,z,r-.1,.06).userData.lens=key;
    // 2700 K emitter. Intensity is scaled to the planner's inch-based exposure.
    const light=new THREE.SpotLight('#ffa757',0,122,Math.PI/3,.74,2);
    light.name='Fleur · '+key;light.position.set(x,h-.31,z);
    light.target.position.set(x,0,z);pots.add(light,light.target);
    light.userData.entry=key==='A';
  }
  return pots;
}
function setFleurLevels(){
  const {task,entry}=fleurLevels();
  for(const spot of FX.laundry.pots.children){
    const {lens}=spot.userData;
    if(lens)spot.material.color.set('#ffe0b0').multiplyScalar(.12+.88*(lens==='A'?entry:task));
    if(spot.isSpotLight)spot.intensity=2400*(spot.userData.entry?entry:task);
  }
}
