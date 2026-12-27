// Physical dimensions are retained across panels and outside corners. The
// handmade edges, variations in firing and brushwork are generated offline
// in the planner, so the same textures appear in exported room geometry.
function fleurCeramic(id,art,size,roughness=.32){
  return cached('Fleur ceramic '+id,()=>{
    const [w,h]=size;
    const canvas=mkCanvas(Math.round(1024*w/Math.max(w,h)),Math.round(1024*h/Math.max(w,h)));
    const g=canvas.getContext('2d'),r=rng(8907);
    g.scale(canvas.width/w,canvas.height/h);
    art(g,r,w,h);
    for(let i=0;i<30000;i++){
      g.fillStyle=i%3?'#fffbee20':'#39261d11';
      g.fillRect(r()*w,r()*h,.016+.06*r(),.016+.046*r());
    }
    const map=canvasTex(canvas);
    const mat=new THREE.MeshStandardMaterial({map,roughness});
    mat.userData.inches=size;
    mat.name='Fleur · '+id;
    return mat;
  });
}
function fleurGlaze(id){
  const a=2.5*Math.SQRT2;
  const config={
    mist:[24,33,'#eeeede',['#8eb5c9','#a8cadd','#bdd8e3','#a4c5d4','#92b8c9','#b4d0d9']],
    laurel:[a*8,a*8,'#e3dfcc',['#789685','#779785','#577d69','#9eafa0','#8da894','#a0b7a4','#6f8974']],
    fig:[24,36,'#f2e0d3',['#c87e79','#d8998d','#e7b4aa','#c88882','#d49a90','#c6807c','#d3958f']],
    ink:[24,24,'#d0c7ab',['#25526b','#32677d','#23405d','#34657a','#43798c','#153b57','#224760']]
  };
  const [w,h,grout,shades]=config[id];
  return fleurCeramic(id+' glaze',(g,r)=>{
    g.fillStyle=grout;g.fillRect(0,0,w,h);
    // Draw copies of each boundary piece with the same glaze on either side
    // of the repeat. The edge bands mimic pooled pigment under the glaze.
    function piece(pts,fan=false){
      const path=new Path2D();
      for(const [x,y] of pts)path.lineTo(x,y);
      path.closePath();
      const x0=Math.min(...pts.map(p=>p[0])),x1=Math.max(...pts.map(p=>p[0]));
      const y0=Math.min(...pts.map(p=>p[1])),y1=Math.max(...pts.map(p=>p[1]));
      const glaze=shades[Math.floor(r()*shades.length)],phase=.25+.58*r();
      const slope=(r()-.5)*.63;
      for(const dx of x1>w?[0,-w]:x0<0?[0,w]:[0])for(const dy of y1>h?[0,-h]:y0<0?[0,h]:[0]){
        g.save();g.translate(dx,dy);g.clip(path);
        g.fillStyle=glaze;g.fill(path);
        const tint=g.createLinearGradient(x0,y0,x1,y0+(y1-y0)*slope);
        tint.addColorStop(0,'#101a2422');tint.addColorStop(phase*.65,'#fffaf523');
        tint.addColorStop(phase,'#fffdf507');tint.addColorStop(1,'#19222a20');
        g.fillStyle=tint;g.fill(path);
        for(let j=0;j<10;j++){
          const x=x0+(x1-x0)*((j*.291+phase)%1),y=y0+(y1-y0)*((j*.413+slope+1)%1);
          const soft=g.createRadialGradient(x,y,0,x,y,.48+(j%3)*.37);
          soft.addColorStop(0,j%2?'#fffdec18':'#18293910');soft.addColorStop(1,'#ffffff00');
          g.fillStyle=soft;g.fill(path);
        }
        g.lineJoin='round';
        for(const [width,col] of [[.36,'#24181220'],[.235,'#fffdee69'],[.155,'#18212449'],[.085,grout]]){
          g.strokeStyle=col;g.lineWidth=width;g.stroke(path);
        }
        if(fan){
          const x=x0+3,y=y0+3;
          for(const [rad,col] of [[2.71,'#efede2b0'],[2.54,'#a6d0d484']]){
            g.beginPath();g.arc(x,y,rad,Math.PI,Math.PI*2);g.strokeStyle=col;g.lineWidth=.05;g.stroke();
          }
          for(let k=-4;k<=4;k++){
            g.beginPath();g.moveTo(x,y+3);g.lineTo(x+Math.sin(k*.34)*2.51,y-Math.cos(k*.34)*2.51);
            g.strokeStyle='#c3ddd660';g.lineWidth=.045;g.stroke();
          }
        }
        g.restore();
      }
    }
    for(let j=0;j<(id==='laurel'||id==='ink'?8:4);j++){
      if(id==='laurel'){
        // A 2½ × 10 inch brick has a four-unit run. Mirror two courses
        // on a 45 degree grid to make a true interlocking herringbone.
        for(const x of [0,4*a]){
          const y=j*a;
          piece([[x,y],[x+2*a,y+2*a],[x+1.5*a,y+2.5*a],[x-a/2,y+a/2]]);
          piece([[x+1.5*a,y+2.5*a],[x+3.5*a,y+.5*a],[x+4*a,y+a],[x+2*a,y+3*a]]);
        }
      }else if(id==='ink'){
        for(let i=0;i<4;i++){
          const x=6*i+3*(j%2),y=j*3;
          const arc=(u,v,start,end)=>Array.from({length:25},(_,n)=>{
            const t=start+n*(end-start)/24;
            return [u+3*Math.cos(t),v+3*Math.sin(t)];
          });
          piece([...arc(x,y+3,Math.PI,Math.PI*2),...arc(x+3,y+6,-Math.PI/2,-Math.PI),
            ...arc(x-3,y+6,0,-Math.PI/2)],true);
        }
      }else for(let i=0;i<8;i++){
        if(id==='fig'){
          const x=3*i+1.5*(j%2),y=j*9;
          piece([[x,y+1.5],[x+1.5,y],[x+3,y+1.5],[x+3,y+9],[x+1.5,y+10.5],[x,y+9]]);
        }else{
          const x=3*i,y=j*8.25;
          piece([[x,y],[x+3,y],[x+3,y+8.25],[x,y+8.25]]);
        }
      }
    }
  },[w,h],.26);
}

// Two different cuts of stone. The travertine follows the bedding plane.
// In the pearl slab the mineral seams split and run diagonally.
function fleurStone(id){
  return fleurCeramic(id+' slab',(g,r,w,h)=>{
    const warm=id==='oak';
    g.fillStyle=warm?'#dbc3a8':'#f6f3ed';g.fillRect(0,0,w,h);
    function seam(points,tint,weight){
      g.beginPath();
      for(const [x,y] of points)g.lineTo(x,y);
      g.strokeStyle=tint;g.lineWidth=weight;g.stroke();
    }
    if(warm){
      for(let j=0;j<900;j++){
        const cy=r()*(h+6)-3,phase=r()*6.28;
        const points=Array.from({length:290},(_,q)=>{
          const x=q*.25;
          return [x,cy+.72*Math.sin(.18*x+cy*.35)+.25*Math.cos(.34*x+cy*.19)+.11*Math.sin(x*.7+phase)+.07*r()];
        });
        seam(points,j%3?'#fff4de29':'#66432c20',.04+.42*r()**4);
      }
      for(let j=0;j<6400;j++){
        g.fillStyle=j%2?'#866c4b33':'#fff6df78';
        g.beginPath();g.ellipse(w*r(),r()*h,.04+.31*r()**3,.012+.058*r(),0,0,2*Math.PI);g.fill();
      }
    }else{
      for(let j=0;j<14;j++){
        const start=-35+j*8.8,phase=r()*5,weight=.25+1.3*r();
        const ridge=x=>x*.59+start+3.25*Math.sin(.105*x+phase)+Math.sin(.39*x+phase);
        for(let k=0;k<12;k++){
          const pts=[];let fray=0;
          for(let i=0;i<=420;i++){
            const x=i*w/420;fray=.94*fray+(r()-.5)*.51;
            pts.push([x,ridge(x)+fray+(k-4)*.36*Math.sin(.2*x+phase)+.22*Math.cos(1.2*x)]);
          }
          seam(pts,k<7?'#6680900d':k===7?'#576b7875':k===8?'#c5a06966':'#ffffffab',weight*(k<7?1:.052+r()*.067));
        }
      }
    }
  },[72,48],.38);
}
