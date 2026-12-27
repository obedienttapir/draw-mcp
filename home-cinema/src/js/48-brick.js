// The Brick sleeper, in inches. Looking from the TV, the 96″ return is
// on the left and the 65″ chaise is on the right. Keep the historic
// 'enval' key so existing layouts, fabric choices and bed mode still work.
function brickLinen(fog){
  return cached('brick-linen-'+fog,()=>{
    const cv=noiseCanvas(256,{base:'#efefef',amp:29,seed:44}),ctx=cv.getContext('2d'),rand=rng(73);
    // One piece of cloth per twelve inches, including on the deep chaise.
    for(let axis=0;axis<2;axis++){
      for(let i=0;i<256;i+=2){
        ctx.fillStyle='rgba(73,64,57,'+(.038+.11*rand())+')';
        ctx.fillRect(i,0,1,256);
        ctx.fillStyle='rgba(255,255,255,.44)';
        for(let j=i%4;j<256;j+=4)ctx.fillRect(i+1,j,1,2);
      }
      ctx.translate(256,0);ctx.rotate(Math.PI/2);
    }
    const map=canvasTex(cv);
    return new THREE.MeshStandardMaterial({map,bumpMap:map,bumpScale:.12,roughness:.95,
      color:new THREE.Color(fog?'#ada9a8':'#e2d5c1').multiplyScalar(1.2)});
  });
}

// A rounded blank with extra samples near the corners. Retain separate
// UV islands for the weave, but smooth the normals across their edges.
function brickPanel(w,h,d,radius,[nx,ny,nz],shape){
  const geo=new THREE.BoxGeometry(1,1,1,nx,ny,nz);
  const {position:p,normal:n,uv}=geo.attributes,avg=new Map(),refs=[];
  const edge=t=>Math.sin(Math.PI*t),v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){
    const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);
    const k=(Math.round((X+.5)*nx)*(ny+1)+Math.round((Y+.5)*ny))*(nz+1)+Math.round((Z+.5)*nz);
    if(!avg.has(k))avg.set(k,new THREE.Vector3());
    refs.push(avg.get(k));
    const x=edge(X)*w/2,y=edge(Y)*h/2,z=edge(Z)*d/2;
    const r=typeof radius==='number'?radius:radius(y);
    const a=clamp(x,r-w/2,w/2-r),b=clamp(y,r-h/2,h/2-r),c=clamp(z,r-d/2,d/2-r);
    v.set(x-a,y-b,z-c).setLength(r);
    v.x+=a;v.y+=b;v.z+=c;
    uv.setXY(i,(n.getX(i)?v.z:v.x)/12,(n.getY(i)?v.z:v.y)/12);
    shape(v);
    p.setXYZ(i,v.x,v.y,v.z);
  }
  geo.computeVertexNormals();
  refs.forEach((s,i)=>s.add(v.fromBufferAttribute(n,i)));
  for(const s of avg.values())s.normalize();
  refs.forEach((s,i)=>n.setXYZ(i,s.x,s.y,s.z));
  return geo;
}

function makeBrick(p){
  const {width:w,depth:d,height:top,body,chaise,split,arm}=BRICK;
  const group=new THREE.Group(),g=new THREE.Group(),shadows=[];
  group.add(g);g.position.set(-w/2,0,-d/2);
  const fog=p.color==='fog',fabric=brickLinen(fog),{box,black}=houseTools(g);
  const seam=fabricMat(fog?'#a6a2a2':'#d9cbb9'),tape=fabricMat(fog?'#969493':'#c7b79f');
  const smooth=THREE.MathUtils.smoothstep,foot=1.55;
  const named=(mesh,name)=>{mesh.name='The Brick · '+name;return mesh;};

  // Sweep a single padded shell through three radiused turns. Its top
  // rolls down to the two open ends, without a separate cap on the arms.
  const half=arm/2,bend=7,corner=half+bend,arc=bend*Math.PI/2;
  const first=body-corner,side=d-2*corner,back=w-2*corner,total=2*first+side+back+3*arc;
  const shell=brickPanel(total,top-foot,arm,y=>y>0?2.56:.84,[290,16,10],v=>{
    const s=v.x+total/2,offset=v.z;
    const rise=smooth(Math.min(s,total-s),0,first+arc);
    v.y=foot+(v.y/(top-foot)+.5)*(25.5+7.95*rise-foot);
    const turn=(cx,cz,a)=>{v.x=cx+(bend-offset)*Math.cos(a);v.z=cz+(bend-offset)*Math.sin(a);};
    let t=s;
    if(t<first){v.x=body-t;v.z=d-half-offset;}
    else if((t-=first)<arc)turn(corner,d-corner,Math.PI/2+t/bend);
    else if((t-=arc)<side){v.x=half+offset;v.z=d-corner-t;}
    else if((t-=side)<arc)turn(corner,corner,Math.PI+t/bend);
    else if((t-=arc)<back){v.x=corner+t;v.z=half+offset;}
    else if((t-=back)<arc)turn(w-corner,corner,1.5*Math.PI+t/bend);
    else {v.x=w-half-offset;v.z=corner+t-arc;}
  });
  named(meshAt(shell,fabric,0,0,0,g),'curved arms and back');

  function base(x0,x1,z0,z1,rolling=false){
    const x=(x0+x1)/2,z=(z0+z1)/2,W=x1-x0,D=z1-z0;
    box(fabric,x,(foot+11.95)/2,z,W-.16,11.95-foot,D-.16,1.12);
    shadows.push([x-w/2,z-d/2,W,D]);
    for(const i of [-1,1])for(const j of [-1,1])
      box(black,x+i*(W/2-3.3),foot/2,z+j*(D/2-3.3),rolling?2:3.4,foot,2.8,.24);
  }
  // The bead follows the same curved surface as its cushion, including
  // the wider toe of the chaise. Its shadow defines the boxed edge.
  function welt(parent,W,H,T,r,seat,deform){
    const points=[],R=.865*r;
    for(let j=0;j<4;j++){
      const sx=j===0||j===3?1:-1,sy=j<2?1:-1;
      const add=(a,b)=>{
        const c=T/2-.49*r,v=seat?new THREE.Vector3(a,c,b):new THREE.Vector3(a,b,c);
        deform(v);points.push(v);
      };
      for(let k=0;k<=4;k++){
        const t=(j+k/4)*Math.PI/2;
        add(sx*(W/2-r)+R*Math.cos(t),sy*(H/2-r)+R*Math.sin(t));
      }
      const N=Math.ceil((j%2?H:W)/2);
      for(let k=1;k<N;k++)add(sx*(j%2?W/2-r+R:(W/2-r)*(1-2*k/N)),sy*(j%2?(H/2-r)*(1-2*k/N):H/2-r+R));
    }
    const curve=new THREE.CatmullRomCurve3(points,true);
    meshAt(new THREE.TubeGeometry(curve,points.length*2,.047,5,true),seam,0,0,0,parent);
  }
  function cushion(parent,x,y,z,W,H,D,seat,toe=false){
    const r=seat?1.65:1.94;
    function shape(v){
      const u=v.x/(W/2),a=v.y/(H/2),b=v.z/(D/2);
      if(seat){
        v.y+=.88*Math.max(0,a)*(1-u*u)*(1-b*b);
        if(toe)v.x+=arm*smooth(z+v.z,body-.2,body+3.3)*((u+1)/2)**2;
      }else{
        v.z+=-1.6*a+1.48*Math.max(0,b)*(1-u*u)*(1-a*a);
        v.y-=.63*u*u*Math.max(0,a);
        v.x+=.21*u*(1-a*a);
      }
    }
    const blank=brickPanel(W,H,D,r,seat?[20,10,toe?76:20]:[22,18,10],shape);
    const part=meshAt(blank,fabric,x,y,z,parent);
    welt(part,W,seat?D:H,seat?H:D,r,seat,shape);
    return part;
  }
  function seat(x0,x1,z0,z1,toe=false){
    return cushion(g,(x0+x1)/2,14.92,(z0+z1)/2,x1-x0-.18,6.3,z1-z0-.18,true,toe);
  }
  function pillow(start,end,along=false){
    const mid=(start+end)/2;
    const pad=cushion(g,along?8.9:mid,25.8,along?mid:8.9,end-start-.18,16.4,7.15,false);
    if(along)pad.rotation.y=Math.PI/2;
  }
  function pull(x,z,drop){
    // Flat webbing with a rounded fold at the bottom and both ends captured
    // in the joint below the seat.
    const path=new THREE.CatmullRomCurve3([[-.79,0,0],[-.79,-drop*.62,1.2],[-.59,-drop,1.72],
      [.59,-drop,1.72],[.79,-drop*.62,1.2],[.79,0,0]].map(q=>new THREE.Vector3(...q)));
    const loop=new THREE.TubeGeometry(path,28,.22,6,false),a=loop.attributes.position;
    for(let i=0;i<a.count;i++){
      const t=Math.floor(i/7)/28,c=path.getPointAt(t);
      a.setZ(i,c.z+(a.getZ(i)-c.z)*.38);
    }
    loop.computeVertexNormals();
    meshAt(loop,tape,x,12.1,z-.16,g);
  }

  // Corner, return and end seat.
  const divide=(body+d-arm)/2;
  base(4.5,body,4.5,body);seat(arm,body,arm,body);
  pillow(arm,body);pillow(12.5,body,true);
  for(const [start,end] of [[body,divide],[divide,d-arm]]){
    base(4.5,body,start,end);seat(arm,body,start,end);pillow(start,end,true);
  }
  // Two fixed seats share a single pull-out carriage and two moving pads.
  const mid=(body+split)/2,open=p.layout==='bed';
  base(body,split,4.5,body);
  if(open)base(body,split,body,chaise,true);
  for(const [a,b] of [[body,mid],[mid,split]]){
    seat(a,b,arm,body);pillow(a,b);
    if(open)named(seat(a,b,body,chaise),'sleeper cushion');
    pull((a+b)/2,open?chaise:body,7.1);
  }
  // The long cushion fills the width in front of the sloping arm.
  base(split,w,4.5,chaise);
  pillow(split,w-arm);
  named(seat(split,w-arm,arm,chaise,true),'one-piece chaise');
  pull((split+w)/2,chaise,4.6);
  return {group,w,d,top,shadows};
}
FACTORIES.enval=makeBrick;
