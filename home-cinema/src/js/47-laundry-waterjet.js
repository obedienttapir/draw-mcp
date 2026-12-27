// Roberto Waterjet visual study. The photo shows two sizes of blue roundel
// linked by stone leaves. Reflect one scroll about its axis, then rotate the
// pair at quarter turns. Three repeats over 48″ is a presentation scale.
function waterjetPattern(plain=false){
  const c=mkCanvas(960,960),g=c.getContext('2d'),r=rng(1047);
  g.fillStyle='#f5f4f3';g.fillRect(0,0,960,960);
  g.lineJoin=g.lineCap='round';
  const fill=(p,col,edge,w=1)=>{
    g.fillStyle=col;g.fill(p);
    if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke(p);}
  };
  // A low-contrast marble field, also used alone above the shirt counter.
  for(let i=0;i<130;i++){
    const x=r()*960,y=r()*960,dx=12+r()*91;
    g.save();g.translate(x,y);g.rotate(-.68+.45*r());g.scale(dx,dx*(.06+.25*r()));
    const wash=g.createRadialGradient(0,0,0,0,0,1);
    wash.addColorStop(0,i%4?'#8e93a41b':'#ada3951f');wash.addColorStop(1,'#a6a4b000');
    g.fillStyle=wash;g.fillRect(-1,-1,2,2);g.restore();
  }
  if(plain)return c;
  // Coordinates in a 400-square repeat, with the small blue centre at 0,0.
  const curl=new Path2D('M 18 -23 C 21 -52 64 -77 90 -102 C 124 -141 84 -188 40 -170 C -10 -148 12 -102 35 -107 C 57 -114 45 -135 33 -126');
  const inner=new Path2D('M 0 -30 C 0 -55 37 -62 35 -83 C 33 -102 6 -97 13 -84');
  const tip=new Path2D('M 0 -61 Q -2 -79 -11 -83 Q 0 -88 0 -108 Q 2 -88 11 -83 Q 2 -79 0 -61 Z');
  const leaf=new Path2D('M 0 0 C -13 14 -12 29 0 44 C 12 29 13 14 0 0 Z');
  const star=new Path2D('M -19 0 Q -6 -5 0 -23 Q 6 -5 19 0 Q 6 5 0 23 Q -6 5 -19 0 Z');
  function stone(a,b,c,width){
    const m=g.createLinearGradient(-width,-width,width,width);
    for(const [i,tint] of [b,a,b,c,b,a,c].entries())m.addColorStop(i/6,tint);
    return m;
  }
  function gem(radius,large){
    const p=new Path2D();p.arc(0,0,radius,0,2*Math.PI);
    g.save();g.rotate(r()*3);
    fill(p,stone('#566a89','#788daa','#9daabd',radius*.95),'#514e51',large?2:4);
    g.restore();
    if(!large){
      g.strokeStyle='#b1a69a';g.lineWidth=1;
      g.beginPath();g.arc(0,0,radius+2,0,2*Math.PI);g.stroke();
    }
  }
  function petal(x,y,angle,size){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size);
    fill(leaf,stone('#756453','#af9a80','#c4b7a0',14),'#615850',1.6);
    g.restore();
  }
  function scroll(p,w){
    g.strokeStyle='#464349';g.lineWidth=w;g.stroke(p);
    g.strokeStyle='#67646a';g.lineWidth=w-3;g.stroke(p);
  }
  g.scale(.8,.8);
  for(let i=0;i<=3;i++)for(let j=0;j<=3;j++){
    g.save();g.translate(400*i,400*j);
    for(let k=0;k<4;k++){
      g.rotate(Math.PI/2);
      for(const sign of [-1,1]){
        g.save();g.scale(sign,1);scroll(curl,8.5);scroll(inner,8);
        g.restore();
      }
      fill(tip,'#504d53');
      g.save();g.translate(0,-200);fill(star,'#687b99','#444a58',1.5);g.restore();
      petal(21,21,-Math.PI/4,.47);
      petal(54,54,-Math.PI/4,.68);
      g.save();g.translate(200,200);
      petal(-26,-26,3*Math.PI/4,1.28);
      petal(-36,0,Math.PI/2,1.12);
      g.restore();
    }
    gem(23,false);g.translate(200,200);gem(34,true);g.restore();
  }
  g.resetTransform();
  for(let i=0;i<28000;i++){
    g.fillStyle=i%2?'#ffffff24':'#73675a13';g.fillRect(r()*960,r()*960,1,1);
  }
  return c;
}
