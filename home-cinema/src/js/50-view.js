// ===================================================================
// 50 · Renderer, cameras, view modes, presets, labels, sightline
// ===================================================================
const stage = $('#stage');
// Show the last rendered reference view if the device is using a viewer without 3D.
const renderer = (() => {
 try { return new THREE.WebGLRenderer({ antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false }); }
 catch(error){
   $('#startStatus').textContent='Preview only. For interactive 3D, open this file in Chrome or another browser with WebGL 2 enabled.';
   throw error;
 }
})();
let forcePR = 0;                                   // set by the render hook for print artwork
function pixelRatio() {
  if (forcePR) return forcePR;
  const d = window.devicePixelRatio || 1;
  return isFast() ? Math.min(d, 1) * dprScale : Math.min(d, 2);
}
renderer.setPixelRatio(pixelRatio());
renderer.toneMapping = THREE.ACESFilmicToneMapping;
// soft shadows (PCF: 5 filtered Vogel-disk taps) that don't depend on the camera: drawn once when something
// changes (markShadowsDirty), never per frame while you orbit
renderer.shadowMap.enabled = !isFast();
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.appendChild(renderer.domElement);
renderer.domElement.tabIndex = 0;
renderer.domElement.setAttribute('aria-label', '3D view of the basement');

scene.background = new THREE.Color('#120f0c');
let pmrem = null;   // turns the captured room (52-render) into the scene's light

const labelRenderer = new CSS2DRenderer({ element: $('#labels') });

const camera = new THREE.PerspectiveCamera(50, 1, 1, 8000);
const ortho = new THREE.OrthographicCamera(-100, 100, 100, -100, 1, 4000);
let activeCam = camera;
let mode = 'orbit';

// pointer handlers for picking are registered (in 55-edit) before controls, so they can veto a drag
let controls = null, planControls = null, inputMotion=false;
// Wheel and touch events can move the camera entirely between two rAFs.
// Render those changes at the moving resolution, including direct pinch and pan.
function markGesture(c){
 let held=false;
 c.addEventListener('start',()=>{held=true;});
 c.addEventListener('end',()=>{held=false;});
 c.addEventListener('change',()=>{if(held && c.enabled)inputMotion=true;});
}
function initControls() {
  controls = new OrbitControls(camera, renderer.domElement);
  // Direct manipulation on touch. There is no long low-resolution glide
  // between the user releasing a finger and the final detailed frame.
  controls.enableDamping = !phone && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  controls.dampingFactor = 0.12;
  controls.maxPolarAngle = 110 * DEG; controls.minDistance = 20; controls.maxDistance = 2600;
  controls.screenSpacePanning = true;
  planControls = new OrbitControls(ortho, renderer.domElement);
  planControls.enableRotate = false; planControls.screenSpacePanning = true;
  planControls.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
  planControls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_PAN };
  planControls.minZoom = 0.4; planControls.maxZoom = 6;
  planControls.enabled = false;
  planControls.addEventListener('change', updatePlanDensity);
  markGesture(controls);markGesture(planControls);
}
let planFit = 0.5;                                     // inches per pixel of the fitted plan
/** A small plan (a phone) hides the room-name tags and shrinks the dimension text until it is zoomed in. */
function updatePlanDensity() {
  $('#labels').classList.toggle('compact', mode === 'plan' && ortho.zoom / planFit < 1.6);
  $('#labels').classList.toggle('tiny', mode === 'plan' && ortho.zoom / planFit < .8);
}

/** True when the camera looks down on the room from above the basement ceiling (dollhouse views), but not when it
 *  stands inside the stairwell (on the landing or the upper flight), where the stairwell's walls must stay. */
function viewFromAbove(cam = activeCam) {
  CAP_MAT.visible = !inStairwell(cam);           // the dark wall-top caps are for the dollhouse view, not from inside the stairwell
  return cam.position.y > state.room.ceiling + 1 && !inStairwell(cam);
}
function inStairwell(cam = activeCam) {
  const c = cam.position, b = FX.stairwellBox;
  return !!b && c.y > state.room.ceiling + 1 && c.x > b.x0 && c.x < b.x1 && -c.z > b.y0 && -c.z < b.y1 && c.y < b.top;
}

// ---------------- room visible above a bottom sheet ----------------
let viewInset = 0;                                     // px of the stage covered from the bottom (phone menu sheet)
/** Shift the picture up by half the covered height, so the middle of the room sits in the middle of what you can see. */
function applyViewInset(px) {
  viewInset = px;
  const w = Math.max(1, stage.clientWidth), h = Math.max(1, stage.clientHeight);
  // the tuning panel docks on the right (or the bottom on a phone): centre the 3D picture in what's left
  const tp = TV && TV.open ? $('#tune') : null, tr = tp && !tp.hidden ? tp.getBoundingClientRect() : null;
  const ox = tr && !isNarrow() ? (w - (tr.left - stage.getBoundingClientRect().left)) / 2 : 0;
  const oy = tr && isNarrow() ? Math.max(0, stage.getBoundingClientRect().bottom - tr.top) / 2 : 0;
  if (px > 0.5 || ox || oy) camera.setViewOffset(w, h, ox, px / 2 + oy, w, h); else camera.clearViewOffset();
  if (px > 0.5) ortho.setViewOffset(w, h, 0, px / 2, w, h); else ortho.clearViewOffset();
  invalidate(2);
}

// ---------------- presets ----------------
let tween = null;
function presetPose(name) {
  const r = state.room, G = geom(), t = state.tv, seat = mainSeat();
  switch (name) {
    case 'alcove': return {pos:P(G.tvX,Math.max(10,G.mainY-113),51),target:P(G.tvX,r.depth,51)};
    case 'sofa': {const stat=viewingStats();return {pos:seat?P(seat.x,seat.y,40):P(G.tvX,25,40),target:stat?P(stat.tv.x,stat.tv.y,stat.tv.z):P(G.tvX+t.offset,r.depth,t.center)};}
    case 'sectional': {
      const it=itemById('sectional');
      if(!it) return presetPose('tvwall');
      const angle=(it.rot||0)*DEG,c=Math.cos(angle),s=Math.sin(angle);
      const local=(x,y,h)=>P(it.x+x*c-y*s,it.y+x*s+y*c,h);
      return {pos:local(-44,106,72),target:local(9,-5,14)};
    }
    case 'tvwall': return { pos: P(G.tvX, r.depth - 20, 69), target: P(G.tvX + 8, 46, 24) };
    case 'lounge': return { pos: P(128, 18, 60), target: P(0, state.fireplace.center + 8, 50) };
    case 'stairs': return { pos: P(r.boxX + 18, -24, 64), target: P(G.tvX, G.mainY + 20, 38) };
    default: return { pos: P(r.width+53,-42,477),target:P(r.width/2,G.mainY/2-13,15) };
  }
}
function setCinemaLens(aspect) {
 if(roomKey!==1||mode!=='orbit'||photo.on)return;
 const G=geom(),r=state.room;
 // Fit the full opening, the 26-inch jog and enough context to identify both returns.
 const span=shot==='alcove'?(r.bayRight-r.bayLeft+56)/Math.max(1,G.mainY-Math.max(10,G.mainY-113)):
   shot==='sofa'?1.49:shot==='sectional'?1.55:shot==='tvwall'?1.6:shot==='lounge'?1.42:shot==='stairs'?1.49:0;
 camera.fov=span?clamp(2*Math.atan(span/(2*aspect))/DEG,shot==='alcove'?54:50,127):50;
 camera.updateProjectionMatrix();
}
function goPreset(name, instant = false) {
  roomKey=1;
  if (mode !== 'orbit') setMode('orbit');
  if(name==='sectional')openPanel(null);
  shot=name;updateHouseNav();updateLabels();
  const { pos, target } = presetPose(name);
  const aspect = stage.clientWidth / Math.max(1, stage.clientHeight);
  setCinemaLens(aspect);
  if (name === 'overview' && aspect < 1.25) pos.sub(target).multiplyScalar(Math.min(2.9, Math.pow(1.25 / aspect, 0.72))).add(target);
  $$('#presets button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.preset === name)));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    tween = null; camera.position.copy(pos); controls.target.copy(target); controls.update(); invalidate(2); return;
  }
  tween = { t: 0, p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: target };
  invalidate(2);
}
function stepTween(dt) {
  if (!tween) return;
  tween.t = Math.min(1, tween.t + dt / 0.9);
  const k = tween.t < 0.5 ? 4 * tween.t ** 3 : 1 - (-2 * tween.t + 2) ** 3 / 2;
  camera.position.lerpVectors(tween.p0, tween.p1, k);
  controls.target.lerpVectors(tween.t0, tween.t1, k);
  if (tween.t >= 1) tween = null;
}

// ---------------- walk mode ----------------
const walk = { yaw: 0, pitch: 0, keys: new Set(), pos: new THREE.Vector3(), dragging: false, pad: 0 };
function enterWalk() {
  camera.fov=camera.aspect<.85?88:66;camera.updateProjectionMatrix();
  if(!roomKey&&shot==='wet'){walk.pos.copy(P(-98,-99,62));walk.pitch=-.14;walk.yaw=Math.PI;return;}
 if(roomKey>1){const [x,y,z,a]=({2:[-102,7,63,0],3:[105,-138,63,3.14],4:[165,-87,59,3.14],5:[-18,-140,63,3.14],6:[-96,-139,63,3.14],7:[6,-67,63,1.57]})[roomKey];walk.pos.copy(P(x,y,z));walk.pitch=roomKey===6?-.28:roomKey===5?-.23:-.12;walk.yaw=roomKey===5?a+.38:a;return;}
  const G = geom(), r = state.room;
  const start = P((r.boxX + r.stairStart) / 2, -r.stairWidth / 2, 64);      // foot of the stairs
  walk.pos.copy(start);
  const look = P(G.tvX, state.room.depth, 48).sub(start);
  walk.yaw = Math.atan2(-look.x, -look.z); walk.pitch = -0.08;
}
function insideRoom(x, y) {
 if(x<=33&&x>=-155&&y<=-125)return wetWalk(x,-y);
 if([houseRooms[2],houseRooms[3],houseRooms[7],...storageSections()].some(b=>insideBox(b,x,y)))return true;
 if(x>=25&&x<=46&&y<-52&&y>=-126)return true;
 if(y>=-5&&y<=1&&x>-117&&x<-85&&state.basementDoors?.[2]!==false)return true;
 if(y>=-126&&y<=-120&&((x>-117&&x<-85&&state.basementDoors?.[6]!==false)||(x>laundry.hinge&&x<laundry.latch&&state.basementDoors?.[5]!==false)))return true;
 if(y>=-131&&y<=-125&&x>90&&x<122&&state.basementDoors?.[3]!==false)return true;
 if(x>=137&&x<=143){const dy=geom().hallY+state.room.closetDoor;
  if(y>dy&&y<dy+26&&state.basementDoors?.[4]!==false)return true;}
  const o = geom().outline; let inside = false;
  for (let i = 0, j = o.length - 1; i < o.length; j = i++) {
    const [xi, yi] = o[i], [xj, yj] = o[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function stepWalk(dt) {
  const k = walk.keys, speed = (k.has('ShiftLeft') || k.has('ShiftRight') ? 110 : 55) * dt;
  let f = 0, s = 0;
  if (k.has('KeyW') || k.has('ArrowUp')) f += 1;
  if (k.has('KeyS') || k.has('ArrowDown')) f -= 1;
  if (k.has('KeyA') || k.has('ArrowLeft')) s -= 1;
  if (k.has('KeyD') || k.has('ArrowRight')) s += 1;
  f += walk.pad;
  if (f || s) {
    const fw = new THREE.Vector3(-Math.sin(walk.yaw), 0, -Math.cos(walk.yaw));
    const rt = new THREE.Vector3(Math.cos(walk.yaw), 0, -Math.sin(walk.yaw));
    const next = walk.pos.clone().addScaledVector(fw, f * speed).addScaledVector(rt, s * speed);
    const m = 9;   // keep a body's width off the walls
    if (insideRoom(next.x + m, -walk.pos.z) && insideRoom(next.x - m, -walk.pos.z)) walk.pos.x = next.x;
    if (insideRoom(walk.pos.x, -next.z + m) && insideRoom(walk.pos.x, -next.z - m)) walk.pos.z = next.z;
  }
  camera.position.copy(walk.pos);
  camera.rotation.set(walk.pitch, walk.yaw, 0, 'YXZ');
}

// ---------------- plan view ----------------
/** Screen rect (px) not covered by panels and bars, so the plan centres in what you can see. */
function safeRect() {
  const W = stage.clientWidth, H = stage.clientHeight, s = stage.getBoundingClientRect();
  let l = 0, r = W, t = 74, b = H - 70;
  const dock=document.querySelector('.dock').getBoundingClientRect();
  const topBar=document.querySelector('.topbar').getBoundingClientRect();
  if(drawing.on){t=0;b=H;}
  if(dock.height>0)b=Math.min(b,dock.top-s.top-8);
  if(topBar.height>0)t=Math.max(t,topBar.bottom-s.top+8);
  if (viewOnly()) { t = 56; b = H - 16; }                         // menus hidden: only the Show menus button
  const L = $('#leftPanel'), R = $('#rightPanel'), T = $('#tune');
  if (T && !T.hidden) {                                            // the tuning panel
    const tr = T.getBoundingClientRect();
    if (isNarrow()) b = Math.min(b, tr.top - s.top - 8); else r = Math.min(r, tr.left - s.left - 8);
  }
  if (!isNarrow()) {
    if (L && !L.classList.contains('collapsed') && L.offsetParent) l = L.getBoundingClientRect().right - s.left + 8;
    if (R && !R.classList.contains('collapsed') && R.offsetParent) r = R.getBoundingClientRect().left - s.left - 8;
  }
  if (r - l < 240) { l = 0; r = W; }
  return { W, H, l, r, t, b };
}
function fitPlan() {
  planDisplay(mode==='plan' && !TV.open && planLog===null);
  if(drawing.on){fitDrawing();return;}
  const r = state.room, S = safeRect();
  // the room out to its outermost dimension lines (inches; see updateLabels), plus pixel margins for their labels,
  // which keep their screen size however small the plan gets
  const small=phone||stage.clientWidth<780;
  const minX=roomKey===1?(small?-28:-46):-165,maxX=r.width+(roomKey===1?(small?32:48):11), minY=roomKey===1?geom().hallY-24:-267,maxY=r.depth+(roomKey===1?42:10);
  const pl=roomKey===1?34:15,pr=roomKey===1?(small?34:74):15,pt=16,pb=16;
  const scale = Math.max((maxX - minX) / Math.max(60, S.r - S.l - pl - pr), (maxY - minY) / Math.max(60, S.b - S.t - pt - pb));   // inches per px
  const cx = (minX - pl * scale + maxX + pr * scale) / 2, cy = (minY - pb * scale + maxY + pt * scale) / 2;
  const sx = (S.l + S.r) / 2, sy = (S.t + S.b) / 2;
  ortho.left = -sx * scale; ortho.right = (S.W - sx) * scale; ortho.top = sy * scale; ortho.bottom = -(S.H - sy) * scale;
  ortho.position.copy(P(cx, cy, 1500));
  ortho.up.set(0, 0, -1);
  ortho.lookAt(P(cx, cy, 0));
  ortho.zoom = 1; ortho.updateProjectionMatrix();
  planControls.target.copy(P(cx, cy, 0));
  planControls.update();
  planFit = scale; updatePlanDensity();
}

function setMode(m) {
  if (m === mode && m !== 'plan') return;
  mode = m; tween = null;
  if(m!=='plan')planDisplay(false);
  if(m==='plan'&&TV.open&&roomKey!==1){roomKey=1;shot='overview';drawing.changedRoom=true;updateHouseNav();}
  ['orbit', 'plan', 'walk'].forEach((k) => $('#mode-' + k).setAttribute('aria-pressed', String(k === m)));
  if (m !== 'orbit') $$('#presets button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  controls.enabled = m === 'orbit';
  planControls.enabled = m === 'plan';
  activeCam = m === 'plan' ? ortho : camera;
  if (m === 'plan') fitPlan(); else updatePlanDensity();
  if (m === 'walk') { enterWalk(); stepWalk(0); toast(matchMedia('(pointer: coarse)').matches ? 'Drag to look · hold ▲ to walk' : 'Drag to look · W A S D to walk · Shift to hurry'); }
  if (m === 'orbit') {
    camera.up.set(0, 1, 0);
    if (camera.position.y < 30 || prevWalk || drawing.changedRoom) {
      drawing.changedRoom=false;
      if(roomKey===1)goPreset('overview',true);else jumpRoom(roomKey,shot);
    }else if(roomKey===0)jumpRoom(0,shot);
  }
  prevWalk = m === 'walk';
  labelsGroup.visible = true;
  updateLighting();
  updateLabels();
  invalidate(3);
  $('#walkpad').hidden = m !== 'walk';
  if (TV.open) drawTuneOverlay();
  $('#hint').textContent = m === 'walk'
    ? 'Drag to look around · W A S D or arrow keys to walk · Shift to move faster'
    : m === 'plan' ? 'Drag furniture to move it · drag empty floor to pan · scroll to zoom'
      : 'Click furniture to select · drag to move · Q / E rotate · Del removes';
}
let prevWalk = false;

// ---------------- labels: plan dimensions + 3D sightline ----------------
const lineMat = new THREE.LineBasicMaterial({ color: '#d6a463', transparent: true, opacity: 0.9, depthTest: false });
const dimMat = new THREE.LineBasicMaterial({ color: '#efe6d8', transparent: true, opacity: 0.55, depthTest: false });
let planLog = null;                                   // print artwork: collects the plan's dimensions and tags
function label(text, pos, cls = 'dim', rot = 0) {
  if (planLog) planLog.push({ kind: cls === 'tag' ? 'tag' : 'label', text, x: pos.x, y: -pos.z, rot });
  const el = document.createElement('div');            // CSS2DRenderer owns this element's transform
  const inner = document.createElement('div'); inner.className = cls; inner.textContent = text;
  if (rot) inner.style.transform = `rotate(${rot}deg)`;
  el.appendChild(inner);
  const o = new CSS2DObject(el); o.position.copy(pos); o.center.set(0.5, 0.5);
  labelsGroup.add(o); return o;
}
function line(points, mat = dimMat, dashed = false) {
  const geo = new THREE.BufferGeometry().setFromPoints(points);
  let m = mat;
  if (dashed) m = new THREE.LineDashedMaterial({ color: mat.color, dashSize: 4, gapSize: 3, transparent: true, opacity: 0.8, depthTest: false });
  const l = new THREE.Line(geo, m); if (dashed) l.computeLineDistances();
  l.renderOrder = 10; labelsGroup.add(l); return l;
}
function dimLine(a, b, z, text, at = 0.5, cls = 'dim') {         // at: where along the line the label sits
  if (planLog) planLog.push({ kind: 'dim', a, b, text, at });
  const pa = P(a[0], a[1], z), pb = P(b[0], b[1], z);
  line([pa, pb]);
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), nx = -dy / len * 4, ny = dx / len * 4;
  line([P(a[0] - nx, a[1] - ny, z), P(a[0] + nx, a[1] + ny, z)]);
  line([P(b[0] - nx, b[1] - ny, z), P(b[0] + nx, b[1] + ny, z)]);
  label(text, pa.clone().lerp(pb, at), cls);
}

/** The eye point of the prime seat (plan x, y) on the main sofa, or null. */
function mainSeat() {
  const L=mainSeatLine(); if(!L)return null;
  const {it,ex,ez,lx0,lx1,lz,xs}=L;
  const G=geom(),rel=[G.tvX+state.tv.offset-it.x,state.room.depth-it.y];
  const target=rel[0]*ex[0]+rel[1]*ex[1];
  const lx=xs&&['zigane','enval'].includes(it.type)?xs.reduce((a,b)=>Math.abs(a-target)<Math.abs(b-target)?a:b):
    clamp(target,Math.min(lx0,lx1),Math.max(lx0,lx1));
  return { x: it.x + lx * ex[0] + lz * ez[0], y: it.y + lx * ex[1] + lz * ez[1] };
}

function viewingStats() {
  const seat = mainSeat(); if (!seat) return null;
  const r = state.room, G = geom(), t = state.tv;
  const face = state.finish.tvSlats ? SLAT_FACE : 0;
  const onScreen = !!(t.screen && state.light.screenDown);
  const sd = onScreen ? screenDims() : null;
  const { w, h } = onScreen ? sd : tvDims(t.size);
  const tv = onScreen ? { x: G.tvX, y: sd.y, z: sd.centre } : { x: G.tvX + t.offset, y: r.depth - face - 1.6 - .56, z: t.center };
  const eye = 40;
  const dist = Math.hypot(tv.x - seat.x, tv.y - seat.y);
  const hAngle = 2 * Math.atan(w / 2 / dist) / DEG;
  const tilt = Math.atan((tv.z - eye) / dist) / DEG;
  const sizeFor = (deg) => 2 * dist * Math.tan(deg / 2 * DEG) * Math.hypot(16, 9) / 16;
  // a TV stand under the TV (close to the TV wall and overlapping it sideways): the soundbar stands on its top
  const standW = (i) => (itemObjects.get(i.id) || {}).w || i.p.w || 70;
  const con = state.items.find((i) => STAND_TOP[i.type] != null && Math.abs(i.y - r.depth) < 30 && Math.abs(i.x - tv.x) < standW(i) / 2 + w / 2);
  const standTop = con ? ((itemObjects.get(con.id) || {}).top ?? STAND_TOP[con.type]) : 0;
  const clearance = con && !onScreen ? (t.center - (h+.5) / 2) - (standTop + SOUNDBAR_H) : null;
  return { seat, tv, dist, hAngle, tilt, w, h, eye, fit: r.bayFace-w-.5-2*Math.abs(t.offset), leftGap:(r.bayFace-w-.5)/2+t.offset, rightGap:(r.bayFace-w-.5)/2-t.offset, size30: sizeFor(30), size40: sizeFor(40), clearance, onScreen, screenFits: sd ? sd.fits : true };
}

let sightline = null;
function updateLabels() {
  disposeGroup(labelsGroup); sightline = null; invalidate(2);
  if(drawing.on){
    const before=drawing.data;
    refreshDrawing();
    if(before&&before!==drawing.data&&ortho.zoom===1&&before.bounds.some((v,i)=>v!==drawing.data.bounds[i]))fitDrawing();
    if(roomKey!==1){updateMeasureLabels();return;}
  }
 if(roomKey!==1){if(!roomKey&&mode!=='walk')for(let i=1;i<8;i++){
 if(shot==='wet'&&![3,5,6,7].includes(i))continue;
 const pt=({5:[-10,-157],6:[-95,-176],3:[96,-165],7:[-55,-62]})[i];
 const [x,y,r,n]=houseRooms[i],obj=label((phone?i:i+' · '+houseNames[i])+'',pt?P(...pt,6):P((x+r)/2,(y+n)/2,35),'tag');
 obj.element.style.pointerEvents='auto';obj.element.style.cursor='pointer';obj.element.title=houseNames[i];obj.element.onclick=()=>jumpRoom(i);
 obj.element.tabIndex=0;obj.element.setAttribute('role','button');obj.element.setAttribute('aria-label','View '+houseNames[i]);
 obj.element.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();jumpRoom(i);}};
 }return;}
  const r = state.room, G = geom();
  if (mode === 'plan' && !drawing.on) {
    const zz = r.ceiling + 2;
    for(const [i,j,sign] of [[0,1,-1],[5,4,1]]){
      const [x,y]=G.bay[i],end=G.bay[j][1],offset=x+sign*20;
      dimLine([offset,y],[offset,end],zz,inch(end-y),.5,'dim bay-detail');
    }
    if (phone||stage.clientWidth<780) {
      dimLine([0,G.hallY-22],[r.width,G.hallY-22],zz,'Width '+ftin(r.width));
      dimLine([r.bayLeft,r.depth+41],[r.bayRight,r.depth+41],zz,'Opening '+ftin(r.bayRight-r.bayLeft));
      dimLine([G.bay[2][0],r.depth+18],[G.bay[3][0],r.depth+18],zz,'Face '+ftin(r.bayFace),.5,'dim bay-detail');
      dimLine([r.width+32,0],[r.width+32,r.depth],zz,ftin(r.depth));
      dimLine([-28,0],[-28,G.westY],zz,ftin(G.westY));
      dimLine([r.boxX,G.hallY+14],[G.hallEnd,G.hallY+14],zz,ftin(G.hallEnd-r.boxX));
      if(state.showSpeakers)drawSpeakerPlan();
      return;
    }
    dimLine([0, G.hallY - 24], [r.width, G.hallY - 24], zz, `${ftin(r.width)}  fireplace wall → exterior wall`);
    dimLine([r.boxX, -r.stairWidth / 2], [r.stairStart, -r.stairWidth / 2], zz, ftin(r.stairStart - r.boxX));
    label('Hallway', P((r.boxX + G.hallEnd) / 2, G.hallY + 30, zz), 'tag');
    if (G.openEdge) {                                   // the wall the stairs face: solid part, then the opening
      dimLine([r.boxX + 7, 0], [r.boxX + 7, G.oy0], zz, ftin(-G.oy0));
      dimLine([r.boxX + 7, G.oy0], [r.boxX + 7, G.oy1], zz, `opening ${ftin(G.oy0 - G.oy1)}`);
      label('to the rest of the basement →', P(G.runX + 6, (G.oy0 + G.oy1) / 2, zz), 'tag', -90);
    }
    // your marks: the wall facing the TV (pink: solid part, blue: to the panel under the stairs) and the hallway (green, red)
    dimLine([G.wallX, -6], [r.width, -6], zz, `solid wall ${ftin(r.width - G.wallX)}`);
    dimLine([G.kneeX, -18], [r.width, -18], zz, `to stair panel ${ftin(r.width - G.kneeX)}`, 0.3);
    dimLine([G.hallEnd - 10, -r.stairWidth], [G.hallEnd - 10, G.hallY], zz, ftin(r.hallDepth));
    dimLine([r.boxX, G.hallY + 10], [G.hallEnd, G.hallY + 10], zz, ftin(G.hallEnd - r.boxX));
    // measured from the stair-side line: exterior wall to the alcove notch, then the whole depth to the TV wall
    dimLine([r.width + 20, 0], [r.width + 20, G.mainY], zz, ftin(G.mainY), 0.32);   // staggered from the outer label
    dimLine([r.width + 48, 0], [r.width + 48, r.depth], zz, `${ftin(r.depth)} to TV wall`);
    // fireplace pocket: to the face of the steel-beam bump, then the whole fireplace wall
    dimLine([-18, 0], [-18, G.westY - r.pilasterD], zz, ftin(G.westY - r.pilasterD), 0.32);
    dimLine([-46, 0], [-46, G.westY], zz, ftin(G.westY));
    dimLine([0, 9], [r.boxX, 9], zz, ftin(r.boxX));
    dimLine([G.bay[2][0], r.depth + 16], [G.bay[3][0], r.depth + 16], zz, `TV wall ${ftin(G.bay[3][0] - G.bay[2][0])}`);
    dimLine([r.bayLeft, r.depth + 34], [r.bayRight, r.depth + 34], zz, `alcove ${ftin(r.bayRight - r.bayLeft)} · bulkhead at ${ftin(r.soffitBottom)}`);
    line([P(r.beamX, 0, zz), P(r.beamX, G.westY - r.pilasterD, zz)], dimMat, true);
    label('Steel beam W200', P(r.beamX, G.westY * 0.5, zz), 'tag', -90);
    label('TV alcove', P(G.tvX, G.mainY + r.bayDepth * 0.55, zz), 'tag');
    if (r.beamDepth > 1) dimLine([0, G.bay[1][1] + 12], [r.beamDepth, G.bay[1][1] + 12], zz, `bulkhead at ${ftin(r.beamBottom)}`);
    label('Stairs ↑', P(r.stairStart + 14, -r.stairWidth * 0.7, zz), 'tag');
    label(`Landing · step ${G.landingStep}`, P((G.xL + r.width) / 2, (G.uy0) / 2, zz), 'tag', -90);
    label(`↑ ${G.upperSteps} to main floor`, P((G.topX + G.xL) / 2, (G.uy0 + G.uy1) / 2, zz), 'tag');
    dimLine([r.stairStart - 2, -r.stairWidth + 8], [r.width, -r.stairWidth + 8], zz, `tip of stairs ${ftin(r.width - r.stairStart + 2)}`);
    label('Exterior wall', P(r.width - 10, G.mainY / 2, zz), 'tag', 90);
    label('Fireplace', P(10, state.fireplace.center, zz), 'tag', -90);
  }
  const v = viewingStats();
  const overlays = mode === 'plan' || !viewOnly();
  if (v && state.showSightline && (mode==='plan'||shot==='overview') && mode !== 'walk' && overlays) {
    const a = P(v.seat.x, v.seat.y, v.eye), b = P(v.tv.x, v.tv.y, v.tv.z);
    const sl = [line([a, b], lineMat, true)];
    const dot = new THREE.Mesh(new THREE.SphereGeometry(1.6, 16, 12), new THREE.MeshBasicMaterial({ color: '#d6a463', depthTest: false }));
    dot.position.copy(a); dot.renderOrder = 11; labelsGroup.add(dot); sl.push(dot);
    sl.push(label(`${ftin(v.dist)} · ${v.hAngle.toFixed(0)}° wide`, a.clone().lerp(b, 0.62), 'dim brass'));
    sightline = { objs: sl, eye: a };
  }
  if (state.showSpeakers && overlays) drawSpeakerPlan();
  updateMeasureLabels();
}

/** Speaker pre-wire plan: the Cinema tuning layout (5.1.2 by default) placed from the main seat, plus the subwoofers. */
function speakerPlan() {
  if (!mainSeat()) return [];
  const out = tuneLayout(state.tune.layout, true).map((c) => ({ ...c }));
  for (const s of currentSubs()) out.push({ k: 'SW', name: 'Subwoofer', p: [s.x, s.y], z: 8, how: s.real ? 'floor' : 'floor, front corner (pre-wire)' });
  return out;
}
function drawSpeakerPlan() {
  const disc = new THREE.MeshBasicMaterial({ color: '#7fb3d5', depthTest: false, transparent: true, opacity: 0.9 });
  const seat = mainSeat();
  for (const s of speakerPlan()) {
    const pos = P(s.p[0], s.p[1], mode === 'plan' ? state.room.ceiling + 3 : s.z);
    const m = new THREE.Mesh(new THREE.SphereGeometry(3, 16, 12), disc); m.position.copy(pos); m.renderOrder = 12; labelsGroup.add(m);
    if (seat) line([P(seat.x, seat.y, mode === 'plan' ? state.room.ceiling + 3 : 40), pos], new THREE.LineBasicMaterial({ color: '#7fb3d5', transparent: true, opacity: 0.35, depthTest: false }));
    const o = label(s.k, pos, 'dim spk'); o.element.title = `${s.name}: ${s.how}`;
  }
}
