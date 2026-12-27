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
