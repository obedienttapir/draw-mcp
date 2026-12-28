// A repeating painted peony and leaf print for the washable wall finish.
// The wallpaper stops at the niche opening and resumes on its recessed back.
function fleurPaper(){
  return cached('Fleur · blue peony paper',()=>{
    const c=mkCanvas(1024,1024),rnd=rng(7523); let g=c.getContext('2d');
    g.fillStyle='#f8f7f1';g.fillRect(0,0,1024,1024);
    const leaf=new Path2D('M 0 0 Q -22 -20 1 -68 Q 25 -31 0 0 Z');
    const petal=new Path2D('M 0 0 C -9 -8 -40 -29 -25 -46 C -13 -60 -7 -44 2 -53 C 18 -62 34 -42 22 -30 Q 18 -12 0 0 Z');
    function shape(path,color,scale,angle,x=0,y=0){
      g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);
      g.fillStyle=color;g.fill(path);
      g.strokeStyle='#53688525';g.lineWidth=1.2;g.stroke(path);g.restore();
    }
    function stem(){
      g.strokeStyle='#867d644c';g.lineWidth=1.86;
      g.beginPath();g.moveTo(0,-6);g.bezierCurveTo(-29,89,36,98,0,201);g.stroke();
      for(let j=0;j<10;j++){
        const x=j<4?-8:8,y=32+j*15,s=j%2?1:-1;
        const a=s*(.71+rnd()*1.2),size=.56+.63*rnd();
        shape(leaf,j%3?'#748c7d48':'#a89e784f',size,a,x,y);
        shape(leaf,j%3?'#82979340':'#a695833e',size*.83,a+.21,x,y);
      }
    }
    function bloom(){
      for(let level=0;level<4;level++){
        const n=12-level*2;
        for(let j=0;j<n;j++){
          const a=6.283*j/n+rnd()*.55,r=(4.4-level)*6;
          const x=Math.sin(a)*r,y=-Math.cos(a)*r,z=(1.74-.4*level)*(.75+.4*rnd());
          const tint=['#91b8d758','#7daacf54','#609aca5c','#5482ad75'][level];
          shape(petal,tint,z,a,x,y);
          shape(petal,'#f5fafba1',z*.72,a+.12,x-3,y+1);
        }
      }
      for(let i=0;i<30;i++){
        const a=rnd()*6.283,r=rnd()*17;
        g.fillStyle=i%2?'#a38f69ac':'#536d87bb';g.beginPath();g.arc(r*Math.cos(a),r*Math.sin(a),.63+2.33*rnd(),0,6.283);g.fill();
      }
    }
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const cx=48+i*256+(j%2)*110+rnd()*54,cy=j*256+53+69*rnd();
      const motif=mkCanvas(580,580),old=g;
      g=motif.getContext('2d');g.translate(290,290);g.rotate(6.283*rnd());g.scale(.95,1);
      stem();g.save();g.rotate(2.22);g.scale(.83,.94);stem();g.restore();
      g.save();g.translate(104,99);g.rotate(2.54);g.scale(.47,.47);bloom();g.restore();
      g.scale(.87+.22*rnd(),.8+.24*rnd());bloom();
      g=old;
      for(const dx of [-1024,0,1024])for(const dy of [-1024,0,1024])g.drawImage(motif,cx+dx-290,cy+dy-290);
    }
    for(let n=0;n<36000;n++){
      g.fillStyle=n%2?'#ffffff66':'#70776f10';
      g.fillRect(rnd()*1024,rnd()*1024,1+rnd()*1.6,1+rnd());
    }
    return new THREE.MeshStandardMaterial({map:canvasTex(c,true,[1/48,1/48]),roughness:.82});
  });
}
function fleurSinkSurround(g,m,f){
  const N=laundry.niche,u=N.left,v=u+N.width,w=laundry.edges.D,h=laundry.ceiling;
  const {cyl,box,disc,ball}=houseTools(g);
  const original=['plain','floral'].includes(fleurAccent('sink'));
  const print=fleurAccent('sink')==='floral'?fleurPaper():fleurPaint('wall'),trim=fleurPaint('trim');
  function paper(parent,l,r,lo,hi,z){
    const geo=new THREE.PlaneGeometry(r-l,hi-lo),uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,l+uv.getX(i)*(r-l),lo+uv.getY(i)*(hi-lo));
    meshAt(geo,print,(l+r)/2,(lo+hi)/2,z,parent);
  }
  paper(g,0,u,36,h,.055);paper(g,v,w,36,h,.055);
  paper(g,u,v,36,N.sill,.055);paper(g,u,v,N.sill+N.height,h,.055);
  paper(g,u,v,N.sill,N.sill+N.height,.06-N.depth);
  for(const x of [u-.54,v+.54]){
    box(trim,x,61,.24,1.12,43.92,.48,.085);
    box(trim,x,61,.49,.34,43.94,.15,.07);
  }
  for(const y of [39.56,82.48])box(trim,15.5,y,.31,25.4,.99,.64,.08);
  const sides=[];
  for(const left of [true,false]){
    const side=laundryGroup(g,'D · alcove return',left?.04:w-.04,0,left?24.5:0,left?Math.PI/2:-Math.PI/2);
    sides.push(side);
    paper(side,0,24.5,36,h,0);
    if(original)box(m.slab,12,37.77,.39,23.72,3.57,.77,.05);
  }
  fleurSinkSplash(g,m,f,sides);
  for(const x of [0,w]){
    const socket=cyl(m.brushed,x?x-.2:.2,f.storage.sinkPole,16,1.16,.41);
    socket.rotation.z=Math.PI/2;
  }
  strut(g,m.brushed,[.2,f.storage.sinkPole,16],[w-.2,f.storage.sinkPole,16],.56,.56,28).name='D · drying rail';
  if(original)box(m.slab,w/2,37.78,.43,w,3.56,.81,.09);
  // Period sink fittings, side sprayer, towel and ring.
  if(!m.shop){
    cyl(m.brushed,23.45,36.25,2.93,1.09,.5);
    cyl(m.brushed,23.45,38.3,2.93,.43,4.1);
    ball(m.brushed,23.35,40.75,2.94,.9,1.21,.93);
    disc(m.shadow,23.27,41,3.7,.55,.36);
  }
  const ring=laundryGroup(g,'D · towel rail',1.62,58.6,12,Math.PI/2);
  const t=houseTools(ring);
  for(const a of [-4.3,4.3]){
    t.disc(m.brushed,a,0,-1.4,.85,.39);t.disc(m.brushed,a,0,-.54,.23,1.5);
  }
  strut(ring,m.brushed,[-4.53,0,0],[4.53,0,0],.23);
  const cloth=fabricMat('#b6cdd8');
  for(let i=-3;i<=3;i++)t.box(cloth,.83*i,-6,.21*Math.cos(i*3),1.15,12.8,.74,.36);
  for(const y of [-10.61,-11.35])t.box(m.enamel,0,y,.54,5.9,.21,.17,.07);
  batchParts(ring);
  fleurPitcher(g,m,47,36,7.3);
}
function fleurPitcher(g,m,x,y,z){
  const {ball,mat}=houseTools(g),rand=rng(327);
  const path=[[.2,0],[2.08,0],[2.23,.37],[2.14,.62],[3,2.2],[3.19,4.1],[2.76,5.6],[2.15,6.39],[2.19,7.4],[2.6,7.85],[2.32,7.92],[2,7.15],[1.98,6.46]];
  meshAt(new THREE.LatheGeometry(path.map(([a,b])=>new THREE.Vector2(a,b)),32),m.enamel,x,y,z,g);
  laundryPipe(g,m.enamel,[[x+2,y+6.38,z],[x+4.12,y+7.14,z],[x+4.86,y+5.47,z],[x+3,y+2.85,z]],.32,32);
  const greens=[mat('#628075'),mat('#859972')],petals=[mat('#faf7e9'),mat('#fcfaf6'),mat('#e1e8cf'),mat('#cbdce6')];
  for(let j=0;j<9;j++){
    const a=j*2.4,d=4.65*Math.sqrt(j/9),cx=x+d*Math.cos(a),cy=y+14.2-.62*d,cz=z+Math.sin(a)*d;
    strut(g,greens[j%2],[x,y+6.8,z],[cx,cy,cz],.085);
    ball(greens[j%2],cx,cy-1.45,cz,1.57,.44,2.22).rotation.z=rand()*1.45;
    for(let k=0;k<16;k++){
      const q=rand()*6.28,r=rand()*1.94;
      ball(petals[Math.floor(rand()*4)],cx+Math.cos(q)*r,cy+rand()*1.5-.4*r,cz+Math.sin(q)*r,.61,.55,.64);
    }
  }
}
