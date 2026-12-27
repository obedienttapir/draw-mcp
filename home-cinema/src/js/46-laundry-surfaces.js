// Wall finishes can follow the furnishing palette or be specified independently.
// Historic saved layouts may already request the original peony wallpaper.
const fleurAccents={
  mist:{counter:'Sky glaze + Delft frieze',sink:'Blue peonies + songbird'},
  laurel:{counter:'Celadon herringbone',sink:'Lemon boughs + celadon'},
  oak:{counter:'Travertine + ivory ribs',sink:'Travertine + bronze flutes'},
  ink:{counter:'Marine fans + marble',sink:'Fan arch + marble'},
  harbour:{counter:'Travertine + ivory ribs',sink:'Travertine + blue flutes'},
  fig:{counter:'Rose pickets',sink:'Magnolias + rose pickets'}
};
function fleurAccent(area){
  const choice=area==='counter'?state.fleurCounterAccent:state.fleurSinkAccent;
  if(choice==='plain'||Object.hasOwn(fleurAccents,choice))return choice;
  if(area==='sink'&&(choice==='floral'||(!choice&&state.fleurFloral)))return 'floral';
  return fleurFinish().id;
}
// Panel bounds in local wall elevations, in inches. Split around the *opening*
// rather than drawing over it and relying on the shelves to hide the cladding.
function fleurPanels(fit,L=laundry){
  const N=L.niche,a=N.left,b=a+N.width,h=N.sill+N.height;
  const d=36,w=L.edges.D;
  return {
    fold:[fit.left,L.edges.H-.3,fit.top+2.55,82.2],
    foldSide:[0,fit.depth,fit.top,60.25],
    surround:[[0,a,d,L.ceiling],[b,w,d,L.ceiling],[a,b,d,N.sill],[a,b,h,L.ceiling]],
    inset:[a,b,N.sill,h],
    sinkSide:[0,fit.sinkDepth,d,57]
  };
}
