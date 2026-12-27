// Open rails measured to the pole centre. The example garments include their
// hangers, so the visible hem gaps match the lengths in the fit checker.
function laundryShirtRail(g,m){
  const [a,b,y,z]=m.design.rails[0],{brushed}=m;
  const {cyl,ball}=houseTools(g),top=laundry.ceiling;
  strut(g,brushed,[a,y,z],[b,y,z],.55,.55,24).name='H · shirt rail';
  for(const x of m.design.joinery?[a,b]:[a,(a+b)/2,b]){
    cyl(brushed,x,top-.16,z,1.36,.32);
    cyl(brushed,x,(top+y)/2,z,.28,top-y);
    cyl(brushed,x,top-.54,z,.57,.61);
    ball(brushed,x,y,z,.74,.74,.74);
  }
  // The inspection view parks the shirts at the far end before ironing.
  const clothing=[[54,'#9cb7d2',-.77],[75,'#f3eee4',-.82],[89,null,-1.34],[93,null,-1.34],[97,null,-1.34]];
  if(m.design.joinery)clothing[0][0]=58;
  for(const [i,[x,col,rot]] of clothing.entries()){
    const holder=laundryGroup(g,col?'H · 36″ shirt':'H · spare hanger',x,y,z,rot);
    if(m.design.joinery)holder.userData.parking={x,rot,park:[80,87,92,95,98][i]};
    laundryHanger(holder,m,-Math.PI/2-rot);
    if(col)laundryGarment(holder,col,36);
    batchParts(holder);
  }
}

function laundryDressBay(g,m,f){
  const {towerStart:a,towerEnd:b,towerHeight:high,bay}=f;
  const {height:y,tray,back,front,shelf}=bay,mid=(a+b)/2;
  const {box,disc,cyl}=houseTools(g);
  // A front-to-back pole lets the dress face the room. The tray and
  // its drip lip fit inside both the open bay and the enclosed cupboard.
  for(const x of [a+.375,b-.375]){
    box(m.casework,x,(high+4)/2,11.6,.75,high-4,22.2,.065);
    box(m.light,x+(x<mid?.4:-.4),39,19,.1,66,.44,.05);
  }
  span(g,m.wood,a+.74,b-.74,4,shelf,.55,1.29,.05);
  span(g,m.shadow,a+.75,b-.75,shelf,high,.6,21.9,.06);
  span(g,m.wood,a+.75,b-.75,shelf,shelf+.75,.6,22.7,.05);
  laundryFront(g,m,a,b,shelf,high,f.storage?f.storage.depth:22.71,'low',f.storage?m.casework:m.pale);
  const wall=f.storage?'H':'D';
  span(g,m.slab,a+.76,b-.76,4,tray,1.29,22.64,.08).name=wall+' · removable drip tray';
  for(const z of [1.51,22.45])box(m.slab,mid,tray+.23,z,b-a-1.56,.5,.4,.1);
  for(const x of [a+.96,b-.96])box(m.slab,x,tray+.23,11.95,.4,.5,21,.1);
  disc(m.brushed,mid,y,(back+front)/2,.5,front-back).name=wall+' · dress rail';
  for(const z of [back,front]){
    cyl(m.brushed,mid,shelf-.14,z,.97,.28);
    cyl(m.brushed,mid,(y+shelf)/2,z,.26,shelf-y);
    disc(m.brushed,mid,y,z,.69,.43);
  }
  const holder=laundryGroup(g,wall+' · 60″ dress',mid,y,13);
  laundryHanger(holder,m,0);
  laundryGarment(holder,'#426284',60,true);
  batchParts(holder);
}

function laundryHanger(g,m,angle){
  const hook=laundryGroup(g,'Swivel hook',0,0,0,angle);
  laundryPipe(hook,m.brushed,[[-.85,-.26,0],[-.91,.39,0],[-.48,.86,0],[.27,.94,0],[.84,.58,0],[.85,-.27,0],[.12,-1.26,0],[0,-3.67,0]],.10);
  laundryPipe(g,m.wood,[[-8.42,-6.06,0],[-7.43,-5.44,0],[-2.6,-4.14,0],[0,-3.61,0],[2.6,-4.14,0],[7.43,-5.44,0],[8.42,-6.06,0]],.49);
  strut(g,m.wood,[-8.42,-6.08,0],[8.42,-6.08,0],.23);
}

// Parametric front, back and sleeves with rolled hems, folds and seams.
// A double-sided fabric makes the inside visible at the open neckline.
function laundryGarment(g,color,length,dress=false){
  const cloth=cached('garment '+color,()=>{
    const mat=fabricMat(color).clone();mat.side=THREE.DoubleSide;return mat;
  });
  const trim=houseTools(g).mat(css(shade(color,-.11)));
  const {disc,white}=houseTools(g);
  function panel(rows,cols,point){
    const geo=new THREE.PlaneGeometry(1,1,cols,rows);
    for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
      geo.attributes.position.setXYZ(i*(cols+1)+j,...point(2*j/cols-1,i/rows));
    }
    geo.computeVertexNormals();meshAt(geo,cloth,0,0,0,g);
  }
  function seam(p,r=.04,material=trim){
    laundryPipe(g,material,Array.from({length:35},(_,i)=>p(i/34)),r,44);
  }
  const body=(u,t,side)=>{
    const v=Math.abs(u),waist=dress?.27:.54;
    const neck=side<0?0:(dress?8:1.15)*Math.max(0,1-v/(dress?.49:.29));
    const shoulder=3.2+2.62*v+neck;
    const hem=length-(dress?.22*(1+Math.cos(19*u)):2*v**3);
    const y=shoulder+(hem-shoulder)*t,lower=Math.max(0,(t-waist)/(1-waist));
    const w=dress?8.65-2.35*Math.sin(Math.min(1,t/waist)*Math.PI/2)+4.1*lower**.55:
      9.06+.47*Math.sin(2*Math.PI*t)+.74*t;
    const folds=Math.sin(14*u+.6*Math.sin(3*t+u))+.41*Math.sin(25*u+t)+.22*Math.sin(36*u-2*t);
    const billow=dress?.37+.87*lower:.4+.19*t;
    const z=Math.sqrt(1-v**7)*((dress?1.47+1.47*lower:1.31)+billow*folds);
    return [w*u,-y,side*z];
  };
  for(const sign of [-1,1]){
    panel(38,52,(u,t)=>body(-u*sign,t,sign));
    seam(s=>body(2*s-1,.99,sign));
    if(dress){
      seam(s=>body(2*s-1,.27,sign),.6,cloth);
      seam(s=>body(2*s-1,0,sign),.11,trim);
    }else{
      // Hanging sleeves and cuff bands.
      const sleeve=(u,t)=>{
        const a=u*Math.PI,w=1.74-.6*t+.3*Math.sin(4*t);
        return [sign*(8.36+1.85*Math.sin(2*t)+w*Math.cos(a)),
          -5.62-.65*Math.cos(a)*(1-t)-26.5*t,
          Math.sin(a)*(1.16+.17*Math.sin(23*t+3*u))+.69*t];
      };
      panel(34,22,(u,t)=>sleeve(u*sign,t));
      for(const t of [.914,.995])seam(s=>sleeve(2*s-1,t),.075);
      disc(white,sign*10.14,-31.04,1.9,.136,.1);
      panel(6,8,(u,t)=>{
        const p=(u+1)/2;
        return [sign*((1-t)*(.5+2.2*p)+t*(2.3+1.42*p)),
          -2.85-.54*p-t*(4-1.88*p),1.73+.35*Math.sin(Math.PI*p)+t*.17];
      });
    }
  }
  if(dress){
    for(const s of [-1,1])laundryPipe(g,cloth,[[-1,-20.42,2],[-1+s,-21,2.45],
      [-1+1.2*s,-24,2.63],[-1+1.85*s,-28+2*s,3.23]],.33);
  }else{
    seam(t=>body(0,t,1),.24,cloth);
    for(let i=0;i<8;i++){
      const [x,y,z]=body(0,.06+i*.123,1);
      disc(white,x,y,z+.25,.155,.07);
    }
  }
}
