// Fleur is a single layout. These records only describe surface finishes.
const fleurFinishes=[
  {id:'mist',name:'Blue Mist',paint:'#99b6c8',sink:'#eef2ef',metal:'#c5a16b',slab:'#f5f4ef',
   details:'Powder blue and porcelain white · champagne brass · pearl quartz',floor:'Blue waterjet scrolls'},
  {id:'laurel',name:'Laurel',paint:'#567662',sink:'#567662',metal:'#cfaa64',slab:'#eee6d6',
   details:'Laurel green · aged brass · warm ivory quartz',floor:'Sage and ivory checkerboard'},
  {id:'oak',name:'Honey Oak',paint:'#c19568',sink:'#c19568',metal:'#705040',slab:'#f6f0e4',
   details:'Honey oak · dark bronze · linen quartz',floor:'Cream octagons with cocoa dots'},
  {id:'ink',name:'Inkwell',paint:'#253e5b',sink:'#253e5b',metal:'#c4c7c9',slab:'#f6f7f7',
   details:'Ink blue · satin nickel · snow quartz',floor:'Indigo compass stars'},
  {id:'fig',name:'Wild Fig',paint:'#814957',sink:'#814957',metal:'#cd9867',slab:'#f3ded1',
   details:'Mulberry · brushed copper · blush quartz',floor:'Rose and plum terrazzo'},
  {id:'harbour',name:'Harbour Blue',paint:'#50788e',sink:'#50788e',metal:'#232628',slab:'#c4925b',oakTop:true,barPulls:true,
   details:'Slate blue · matte black · sealed oak',floor:'Blue-grey floral medallions on ivory'}
];
function fleurFinish(){
  return fleurFinishes.find(f=>f.id===state.fleurFinish)||fleurFinishes[0];
}
function fleurFloor(){
  return state.fleurWaterjet?fleurFinishes[0]:fleurFinish();
}

// Beam centres in surveyed room coordinates. A is the entry circuit.
// H and D are a single task circuit. Angles are full width at half maximum.
const fleurLamp={kelvin:2700,lumens:850,beam:90,aperture:3,cri:95};
const fleurSpots=[
  {key:'A', x:laundry.side-47,z:laundry.near+18},
  {key:'H1',x:laundry.side-27,z:laundry.near+52},
  {key:'H2',x:laundry.side-27,z:laundry.near+87},
  {key:'D1',x:laundry.end+22,z:laundry.far-14},
  {key:'D2',x:laundry.end+22,z:laundry.far-43}
];
function fleurLevels(){
  const level=(key,standard)=>Math.min(100,Math.max(0,Number.isFinite(state[key])?state[key]:standard))/100;
  return {task:level('fleurTask',100),entry:level('fleurEntry',60)};
}
// Horizontal direct illuminance, no reflectance, obstructions or IES data.
// 90° FWHM -> I(theta)=3*flux*cos²(theta)/(2*pi). Inputs in inches.
function fleurLux(x,z,y,levels=fleurLevels(),spots=fleurSpots){
  const h=laundry.ceiling-y;
  return spots.reduce((sum,p)=>{
    const r2=h*h+(x-p.x)**2+(z-p.z)**2;
    const lm=fleurLamp.lumens*(p.key==='A'?levels.entry:levels.task);
    return sum+3*lm*h**3/(2*Math.PI*.0254**2*r2**2.5);
  },0);
}
function fleurLightReport(levels=fleurLevels(),spots=fleurSpots){
  const grid=(x0,x1,z0,z1,y)=>{
    let sum=0,min=Infinity,max=0;
    for(let i=0;i<=10;i++)for(let j=0;j<=20;j++){
      const lux=fleurLux(x0+i*(x1-x0)/10,z0+j*(z1-z0)/20,y,levels,spots);
      sum+=lux;min=Math.min(lux,min);max=Math.max(lux,max);
    }
    return {mean:Math.round(sum/231),min:Math.round(min),max:Math.round(max)};
  };
  return {fold:grid(1,24,162,224,40.25),sink:grid(-59,-42,199,250,36),aisle:grid(-33,-8,129,224,0)};
}
