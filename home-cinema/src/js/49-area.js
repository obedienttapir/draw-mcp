// Use the same 64x64 LTC tables shipped with Three for rect area lights.
// They are stored in their WebGL2 half-float form, expanded only on demand.
function highLights(){
 const bytes=atob('__HALF_TABLES__');
 for(let i=0;i<2;i++){
  const half=new Uint16Array(16384);
  for(let j=0,offset=i*32768;j<half.length;j++,offset+=2)half[j]=bytes.charCodeAt(offset)|(bytes.charCodeAt(offset+1)<<8);
  const t=new THREE.DataTexture(half,64,64,THREE.RGBAFormat,THREE.HalfFloatType,THREE.UVMapping,THREE.ClampToEdgeWrapping,THREE.ClampToEdgeWrapping,THREE.LinearFilter,THREE.NearestFilter,1);
  t.needsUpdate=true;
  THREE.UniformsLib['LTC_HALF_'+(i+1)]=THREE.UniformsLib['LTC_FLOAT_'+(i+1)]=t;
 }
}
