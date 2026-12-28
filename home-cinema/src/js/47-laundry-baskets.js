// The rim and handles fit within the quoted basket dimensions. The front
// and rear handholds are open slots through the sides, not applied pulls.
function fleurCarryBasket(parent,settings,level,number){
  const {width:w,depth:d,height:h,centre:x,front}=settings;
  const g=laundryGroup(parent,'H · clean basket '+number,x,level,front-d/2);
  const {box,mat}=houseTools(g);
  const weave=cached('Fleur braided willow',()=>{
    const c=mkCanvas(512,384),ctx=c.getContext('2d'),r=rng(689);
    ctx.fillStyle='#96704e';ctx.fillRect(0,0,512,384);
    for(let i=0;i<24;i++){
      for(let j=-1;j<16;j++){
        const a=j*32+(i%2)*16,b=i*16;
        const lit=ctx.createLinearGradient(a,b,a,b+15);
        lit.addColorStop(0,'#ac815c');lit.addColorStop(.28,'#edd2a1');
        lit.addColorStop(.7,r()<.5?'#d7aa77':'#e1b887');lit.addColorStop(1,'#a57a50');
        ctx.fillStyle=lit;ctx.beginPath();ctx.roundRect(a,b,31.4,15.4,3);ctx.fill();
      }
    }
    return new THREE.MeshStandardMaterial({map:canvasTex(c,true),roughness:.81});
  });
  const bind=mat('#d1a36f'),cloth=fabricMat('#faf6ea'),trim=fabricMat(number===1?'#54778c':'#79959c');
  function woven(cx,cy,cz,a,b,t){
    const o=box(weave,cx,cy,cz,a,b,t,.13);
    const {uv,position:p,normal:n}=o.geometry.attributes;
    for(let i=0;i<p.count;i++)uv.setXY(i,((Math.abs(n.getX(i))>.7?p.getZ(i)+cz:p.getX(i)+cx)+10)/16,(p.getY(i)+cy)/9);
  }
  box(bind,0,.22,0,w-.38,.44,d-.38,.20);
  for(const sign of [-1,1]){
    const z=sign*(d/2-.31),sx=sign*(w/2-.31);
    woven(0,4.2,z,w-.44,8.2,.42);
    for(const side of [-1,1])woven(side*(w/4+1.34),9.52,z,w/2-3.12,2.58,.42);
    woven(0,11.13,z,w-.44,1.16,.42);
    woven(sx,h/2,0,.42,h-.32,d-.91);
    box(bind,0,h-.26,z,w,.52,.62,.25);
    box(bind,sx,h-.26,0,.62,.52,d,.25);
    box(bind,0,8.26,z,6.2,.32,.48,.16);
    box(bind,0,10.64,z,6.2,.35,.49,.17);
    box(cloth,sx,10.63,0,.56,1.54,d-1.24,.15);
    // Leave space behind each grip.
    box(cloth,0,7.43,sign*(d/2-.65),w-1.06,1.75,.43,.19);
  }
  for(let i=0;i<4;i++){
    const y=6.28+i*1.8;
    box(i===2?trim:cloth,.16*Math.sin(i),y,-.4,12.35-i*.44,1.86,11.3,.8).rotation.y=.048*Math.sin(i);
  }
  batchParts(g);
}
function fleurBasketCabinet(g,m,f){
  const {start:a,split:b,shelf,depth}=f.storage,{shelves,levels,thickness}=f.carry;
  const {box}=houseTools(g),mid=(a+b)/2;
  for(const x of [a+.375,b-.375]){
    box(m.casework,x,(f.towerHeight+4)/2,11.6,.75,f.towerHeight-4,22.2,.065);
    box(m.light,x+(x<mid?.4:-.4),39,19,.1,66,.44,.05);
  }
  span(g,m.wood,a+.75,b-.75,4,shelf,.55,1.29,.05);
  for(const y of [...shelves,shelf+thickness]){
    span(g,m.wood,a+.75,b-.75,y-thickness,y,1.29,depth-1.2,.06).name='H · shelf '+y;
  }
  const carry=m.shop?{...f.carry,centre:m.shop.h.basketAxis}:f.carry;
  levels.forEach((y,i)=>fleurCarryBasket(g,carry,y,i+1));
  laundryStack(g,m,mid,shelves[0],15,15.5,5);
  for(const x of [mid-4.8,mid+4.8])laundryStack(g,m,x,shelves[3],15,8.6,4);
  laundryStack(g,m,mid,shelves[4],15,16,4);
}
