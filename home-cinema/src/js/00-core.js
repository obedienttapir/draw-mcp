// ===================================================================
// 00 · Core: imports, units, default design state, helpers
// World units are INCHES. Plan coords: x = east (0 = fireplace wall),
// y = north (0 = staircase wall). three.js: X = x, Y = up, Z = -y.
// ===================================================================
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

const DEG = Math.PI / 180;
const LUX = 1550;            // candela scale: physical lights tuned in metres, world is in inches
const STORE_KEY = 'basement-cinema-layout-v1';
const QUALITY_KEY = 'basement-cinema-quality';

// A graphics choice belongs to this browser, never a room or the undo stack.
// Old Standard (fast) and High preferences keep their meaning.
const phone=matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints>0 && Math.min(screen.width,screen.height)<920);
const qualityKey=QUALITY_KEY+(phone?'-touch':'');
const profiles={
  fast:{name:'Standard',ratio:1, pixels:1350000, touch:1100000, shadow:0, mirror:640, taps:8,
    hint:'Lightest load. Warm lighting, fabric texture, contact shadows and glow.'},
  balanced:{name:'Balanced',ratio:1.25, pixels:2073600, touch:1370000, shadow:640, mirror:960, taps:12,
    hint:'Recommended for integrated graphics. Adds soft cast shadows and smoother edges.'},
  high:{name:'High',ratio:1.65, pixels:3200000, touch:1750000, shadow:1024, mirror:1536, taps:20,
    hint:'Finer shadows, sharper edges and room reflections on polished finishes.'},
};
function displayQuality(value,touch=phone){
  return typeof value==='string' && Object.hasOwn(profiles,value) ? value : touch?'fast':'balanced';
}
let quality=displayQuality(null);
try { quality=displayQuality(localStorage.getItem(qualityKey)); } catch { /* private browsing */ }

// Live resolution is bounded by the total pixels, even on a 4K monitor at
// 200% scaling. The plan dimensions and controls are full-resolution DOM/SVG.
// Explicit photos, print captures and the benchmark hook have their own size.
function displayRatio(key,width,height,dpr,touch,moving,scale,limit){
  const spec=profiles[key],pixels=moving?(touch?380000:600000):(touch?spec.touch:spec.pixels);
  // Keep small text and patterns legible on phones. High can supersample
  // the still slightly on 1x displays with headroom.
  const native=moving?1:touch?Math.min(dpr,1.95):Math.min(Math.max(dpr,key==='high'?1.15:1),spec.ratio);
  // Reduce the still pixel budget only when the viewport needs it. A small
  // window already below that budget should stay sharp on a slow machine.
  const budget=Math.sqrt(pixels/(width*height))*scale;
  return Math.min(moving?native*scale:native,budget,limit/Math.max(width,height));
}

// Render on demand: frames are drawn only while something changes or animates.
let dirty = 3;
function invalidate(n = 2) { dirty = Math.max(dirty, n); }

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const P = (x, y, z = 0) => new THREE.Vector3(x, z, -y);   // plan (x, y) + height z -> world

/** 185 -> 15′-5″ ; preserve quarter inches on tape dimensions */
function ftin(v) {
  const neg = v < 0; v = Math.abs(v);
  let inches = Math.round(v * 4) / 4;
  let ft = Math.floor(inches / 12);
  let rem = inches - ft * 12;
  if (rem >= 12) { ft += 1; rem -= 12; }
  const whole = Math.floor(rem), fraction = ['', '¼', '½', '¾'][(rem - whole)*4];
  return `${neg ? '-' : ''}${ft}′-${whole}${fraction}″`;
}
const inch = (v) => `${Math.round(v * 4) / 4}″`;
const tvDims = (diag) => ({ w: diag * 16 / Math.hypot(16, 9), h: diag * 9 / Math.hypot(16, 9) });

let _uid = 1;
const uid = (p = 'it') => `${p}${Date.now().toString(36)}${(_uid++).toString(36)}`;

// -------------------------------------------------------------------
// Default design. Room numbers come from the owner's tape (228″ wall to
// wall, 185″ stairs → TV wall, 9′ ceiling); bay geometry from the
// foundation plan (2′-7″ / 7′-9″ / 2′-7″ bay, 2′-2″ jog, steel beam W200).
// -------------------------------------------------------------------
// how much each criterion counts when the furniture sets are scored (0–5, see 45-styles)
const DEFAULT_WEIGHTS = { comfort: 4, picture: 3, acoustics: 2, care: 3, hangout: 3, budget: 3, lead: 1, fit: 3 };
const DEFAULT_STATE = {
  room: {
    width: 228,            // fireplace wall -> exterior wall
    depth: 185,            // staircase wall -> TV wall (back of bay)
    ceiling: 108,          // 9'
    bayDepth: 55,          // north wall line -> TV wall: the alcove notch on the exterior side is 10'-10" from the stair-side line
    bayLeft: 73,           // x of bay's west return: alcove measures 10'-9" across
    bayRight: 202,         // x of bay's east return (2'-2" jog to exterior wall)
    bayReturnLeft: 31.75, bayReturnRight: 31.75, // straight sections, from each opening corner
    bayFace: 83.5,         // derived below from the two 45° cuts
    soffitDepth: 12,       // bay bulkhead projection from the bay walls
    soffitBottom: 92,      // bay bulkhead underside
    beamX: 33,             // steel beam centre line (W200) from fireplace wall
    beamDepth: 73,         // fireplace-side bulkhead: runs out to the line of the TV alcove's west return
    fireWall: 131,         // fireplace wall length (10'-11"): on this side the north wall sits 1" further back
    beamBottom: 94,        // bulkhead underside over fireplace lounge
    pilasterW: 18, pilasterD: 12,   // steel-beam bump: its face is 9'-11" from the south end of the fireplace pocket
    boxX: 45,              // wall the stairs face: fireplace alcove is 3'-9" deep from its corner
    stairWidth: 40, stairStart: 92, risers: 15, floorToFloor: 122,   // 3'-11" landing, tip 11'-6" from the exterior wall
    // a U-shaped stair: the lower flight rises east to an intermediate floor (landing) at the 10th step, then 5 more
    // steps rise back west over the hallway closet to the main floor (the 5th is the main floor itself)
    landingStep: 10, upperSteps: 5, upperWidth: 42,
    // the wall facing the TV (the stairs' room side), from the exterior-wall corner:
    stairWall: 91,         // solid, floor to ceiling (pink): the stairwell opens west of it
    stairPanel: 128,       // to where the panel under the stairs meets the floor (blue): the 2nd riser
    stairKnee: 31,         // height of that panel where the solid wall ends (orange): sets the stair slope
    // the hallway behind the stairs, open to them under a railing
    hallDepth: 86,         // its east wall, from the stairs south to the far wall (green; closet door on it)
    hallWidth: 93,         // its far wall, from the wall the stairs face to the east wall (red; door on it)
    closetDoor: 28,        // the closet door opening on the east wall starts this far from the far wall
    // the wall the stairs face (west side of the landing + hallway), from its corner with the main room:
    westWall: 52,          // solid for 4'-4", then
    westOpen: 69,          // a 5'-9" opening through to the rest of the basement
    westRun: 36,           // how much of the passage beyond to show (estimate; it carries on past this)
    hallEnd: 138,
    transomW: 42, transomH: 10, transomBottom: 80, transomGap: 6,
  },
  finish: {
    wall: '#e6dfcc', ceiling: '#e6dfcc', baseboards: true,   // Shoji White SW 7042: matte walls, flat ceiling, satin baseboards
    floor: 'sutton', floorOnSite: true, slat: 'walnut',   // Kairos laminate, colour Sutton: the floor on site
    fireplaceSlats: true, tvSlats: false, bayAccent: 'paint-dark',
    fabric: '#8f877c', boucle: '#e6dccb',
    transoms: 'windows',   // windows | slatted | hidden | framed | band | shade  (the two openings are already cut)
    mantel: 'none',        // none | ledge | bench | picture | slab | shelves
  },
  tv: { size: 75, center: 44, offset: 0, screen: false, screenSize: 110 },
  fireplace: { width: 52, height: 22, bottom: 30, center: 60 },
  light: { scene: 'evening', pots: 0.35, leds: 1, tv: false, fire: true, lamp: true, bloom: true,
    bayPots: true, bias: false, steps: false, screenDown: false },
  rev: 6,                 // v6 repairs the draft north wall without resetting other v5 dimensions
  style: { set: 'warm-modern' },                          // furniture style set (pieces can override it in item.s)
  // the owner's evaluation of the sets: kept out of undo, travels with the layout code
  study: { weights: { ...DEFAULT_WEIGHTS }, ratings: {}, notes: {}, shortlist: [], pick: null },
  option: 'original',
  showSightline: false,
  showSpeakers: false,
  // Cinema tuning: analysis choices and acoustic treatment (the subwoofers themselves are items)
  tune: {
    layout: '5.1.2', sub: '15p', signal: 'lfe', xo: 80, target: 'gentle', eq: [], eqOn: true, allSeats: false,
    dsp: {}, gdelay: 0, subPol: 1, traps: 0, reflPanels: false, rearPanels: false, cloud: false, people: 0,
    spk: 'bookshelf', amp: 100, door: false, refLvl: -5,
  },
  items: [
    { id: 'sectional', type: 'sectional', x: 160, y: 52, rot: 0,
      p: { back: 136, ret: 104, depth: 38, side: 'right' } },
    { id: 'rug-main', type: 'rug', x: 140, y: 78, rot: 0, p: { w: 120, d: 96 } },
    { id: 'ottoman', type: 'ottoman', x: 136, y: 82, rot: 0, p: { w: 40, d: 30 } },
    { id: 'console', type: 'console', x: 137, y: 177, rot: 180, p: { w: 70 } },
    { id: 'rug-lounge', type: 'rug', x: 54, y: 64, rot: 90, p: { w: 96, d: 72 } },
    { id: 'chair-a', type: 'loungeChair', x: 50, y: 30, rot: 35, p: {} },
    { id: 'chair-b', type: 'loungeChair', x: 50, y: 98, rot: 145, p: {} },
    { id: 'table', type: 'roundTable', x: 62, y: 64, rot: 0, p: { dia: 34 } },
    { id: 'olive', type: 'plant', x: 12, y: 106, rot: 0, p: { h: 70 } },
    { id: 'lamp', type: 'floorLamp', x: 210, y: 112, rot: 0, p: {} },
  ],
};

const clone = (o) => JSON.parse(JSON.stringify(o));

/**
 * The design review's recommendation, layered on the original plan:
 * - fireplace wall: slats run across the two windows and a floating walnut
 *   bench sits under a lower fireplace, so the wall stops reading as a face
 * - TV alcove: largest TV that fits the 84″ wall, 6500K bias light, no pot
 *   lights scalloping the bulkhead, 110″ drop-down screen in the bulkhead
 * - stair step lights, lounge chairs moved off the path from the stairs,
 *   two poufs and a bar cart for hangout nights, a reading lamp in the lounge
 *   corner, 5.1.2 speaker pre-wire plan
 */
const RECOMMENDED_STATE = (() => {
  const s = clone(DEFAULT_STATE);
  s.option = 'recommended';
  Object.assign(s.finish, { transoms: 'slatted', mantel: 'bench' });
  Object.assign(s.tv, { size: 85, center: 46, screen: true, screenSize: 110 });
  Object.assign(s.light, { bayPots: false, bias: true, steps: true });
  const at = (id) => s.items.find((i) => i.id === id);
  // a 1′ shorter sectional and a lounge pulled north leave a 30″ path from the foot of the stairs
  Object.assign(at('sectional'), { x: 166, p: { ...at('sectional').p, back: 124 } });
  Object.assign(at('chair-a'), { x: 54, y: 48, rot: 25 });
  Object.assign(at('chair-b'), { x: 54, y: 104, rot: 155 });
  Object.assign(at('table'), { x: 58, y: 76 });
  Object.assign(at('rug-lounge'), { x: 56, y: 76 });
  // the reading lamp moves to the lounge's south-west corner, out of the path (an arc lamp reaches over chair A)
  Object.assign(at('lamp'), { x: 14, y: 14, rot: 315 });
  s.items.push(
    { id: 'pouf-a', type: 'pouf', x: 33, y: 76, rot: 0, p: {} },
    { id: 'pouf-b', type: 'pouf', x: 86, y: 94, rot: 0, p: {} },
    { id: 'bar', type: 'barCart', x: 215, y: 116, rot: 180, p: {} },
    { id: 'spk-l', type: 'towerSpeaker', x: 80, y: 157, rot: 200, p: {} },
    { id: 'spk-r', type: 'towerSpeaker', x: 191, y: 157, rot: 160, p: {} },
  );
  return s;
})();
let state = clone(DEFAULT_STATE);

function constrainRoom(r){
  // A face wider than the opening or a cut deeper than the bay inverts wall triangles.
  r.bayLeft=clamp(r.bayLeft,2,r.bayRight-3);
  r.bayDepth=clamp(r.bayDepth,24,r.depth-1);
  const span=r.bayRight-r.bayLeft;
  r.fireWall=Math.min(r.fireWall,r.depth-2);
  // Both 45° facets must leave at least 1″ of flat wall and 1″ of straight return.
  const leftDepth=r.depth-r.fireWall;
  let left=clamp(leftDepth-r.bayReturnLeft,1,leftDepth-1);
  let right=clamp(r.bayDepth-r.bayReturnRight,1,r.bayDepth-1);
  if(left+right>span-1){
    const scale=(span-3)/(left+right-2);
    left=1+(left-1)*scale;right=1+(right-1)*scale;
  }
  r.bayReturnLeft=leftDepth-left;
  r.bayReturnRight=r.bayDepth-right;
  r.bayFace=span-left-right;
  r.soffitBottom=Math.min(r.soffitBottom,r.ceiling);
  r.beamBottom=Math.min(r.beamBottom,r.ceiling);
  r.risers=r.landingStep+r.upperSteps;
  r.hallEnd=clamp(r.boxX+r.hallWidth,r.boxX+24,r.width-1);
}
/** Everything the scene needs that is derived from the editable room numbers. */
function geom(r = state.room) {
  const mainY = r.depth - r.bayDepth;
  // At each rear corner the 45° cut consumes the same width and depth.
  // The two returns meet the fireplace (131) and exterior (130) independently.
  const westY = r.fireWall;
  const leftTurn=westY+r.bayReturnLeft, rightTurn=mainY+r.bayReturnRight;
  const a=r.depth-leftTurn, aRight=r.depth-rightTurn;
  const ret=Math.min(leftTurn,rightTurn)-mainY; // common clearance for ceiling fixtures
  const bay = [
    [r.bayLeft, westY], [r.bayLeft, leftTurn], [r.bayLeft + a, r.depth],
    [r.bayRight - aRight, r.depth], [r.bayRight, rightTurn], [r.bayRight, mainY],
  ];
  const northWall = [[r.width,mainY], ...bay.slice().reverse(), [0,westY]];
  const tvX = (bay[2][0] + bay[3][0]) / 2;
  // floor outline, counter-clockwise (interior on the left of each edge)
  // the landing and the open hallway behind the stairs are part of the floor
  const hallY = -r.stairWidth - r.hallDepth, hallEnd = clamp(r.hallWidth ? r.boxX + r.hallWidth : r.hallEnd, r.boxX + 24, r.width - 1);
  // the opening in the wall the stairs face, with a short stub of the passage beyond (its far end is left open)
  const oy0 = clamp(-(r.westWall ?? 0), hallY + 1, 0), oy1 = clamp(oy0 - (r.westOpen ?? 0), hallY, oy0);
  const runX = r.boxX - clamp(r.westRun ?? 36, 6, r.boxX - 1);
  const westOpening = oy0 - oy1 > 6
    ? [[r.boxX, oy0], [runX, oy0], [runX, oy1], ...(oy1 > hallY + 0.5 ? [[r.boxX, oy1]] : [])] : [];
  const openEdge = westOpening.length ? [[runX, oy0], [runX, oy1]] : null;
  const outline = [
    [0, 0], [r.boxX, 0], ...westOpening, ...(westOpening.length && oy1 <= hallY + 0.5 ? [] : [[r.boxX, hallY]]), [hallEnd, hallY], [hallEnd, -r.stairWidth], [r.width, -r.stairWidth],
    ...northWall,
  ];
  const landingStep = clamp(Math.round(r.landingStep ?? 10), 3, 20), upperSteps = clamp(Math.round(r.upperSteps ?? 5), 2, 12);
  const riserH = r.floorToFloor / (landingStep + upperSteps);
  const treads = landingStep - 1;                          // treads in the lower flight, below the landing
  // the wall facing the TV: solid from wallX to the exterior wall; under the stairs a panel from kneeX
  const wallX = clamp(r.width - (r.stairWall ?? 0), r.stairStart + 12, r.width);
  const kneeX = clamp(r.width - (r.stairPanel ?? r.width - r.stairStart), r.stairStart, wallX);
  // tread run: the panel top (bottom of the 9″ stringer, 8½″ under the nosing line) is stairKnee up at wallX
  const run = r.stairKnee ? clamp(riserH * (wallX - r.stairStart) / (r.stairKnee + 8.5), 7, 12) : Math.min((r.width - r.stairStart) / treads, 11);
  // the landing (intermediate floor) spans both flights at the east end; the upper flight runs west beside the lower
  // one, behind a 4″ pony wall, and arrives at the main floor at topX
  const xL = Math.min(r.width - 24, r.stairStart + treads * run), topX = xL - (upperSteps - 1) * run;
  const uy1 = -r.stairWidth - 4, uy0 = uy1 - clamp(r.upperWidth ?? 42, 30, 54);
  return { mainY, westY, a, aRight, ret, bay, northWall, tvX, outline, riserH, treads, run, hallY, hallEnd, wallX, kneeX, openEdge, oy0, oy1, runX,
    landingStep, upperSteps, xL, topX, uy0, uy1 };
}

// ---------------- persistence + history ----------------
const history = [];
function snapshot() { return JSON.stringify({ ...state, light: { ...state.light } }); }
function pushHistory() {
  history.push(snapshot());
  if (history.length > 60) history.shift();
  const b = $('#undoBtn'); if (b) b.disabled = history.length === 0;
}
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ }
}
function loadSaved() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return false;
    return applyState(JSON.parse(raw), false);
  } catch (e) { return false; }
}

// The draft basement placed the fireplace shoulder at the start of the
// diagonal (163″) and the exterior shoulder at 147″. With the old 84″
// face this leaves a negative return. Some v5 saves already clamped it
// to 1″ and wrote out an 85½″ face. Recognise both forms by the shoulders,
// never by the face alone (that width is valid in a custom room).
function draftNorthWall(r,site) {
  return r.depth===site.depth && r.bayLeft===site.bayLeft && r.bayRight===site.bayRight &&
    Math.abs(r.fireWall-163)<=.5 && Math.abs(r.depth-r.bayDepth-147)<=1;
}
// Rotated furniture footprints are available only after the models are built.
let pendingNorthRepair=false;

/** Merge a (possibly partial / older) layout object onto the defaults. */
function applyState(obj, record = true) {
  if (!obj || typeof obj !== 'object' || !Array.isArray(obj.items)) return false;
  if (record) pushHistory();
  const d = clone(DEFAULT_STATE);
  const revision=obj.rev||1, stale=revision<5;
  const repair = (revision<6 || obj.room?.bayReturnLeft==null) && draftNorthWall({...d.room,...obj.room},d.room);
  if (stale) setTimeout(() => toast('Room updated to the new measurements; your furniture and finishes were kept'), 600);
  state = {
    ...d, ...obj, rev: d.rev,
    room: stale ? d.room : { ...d.room, ...(obj.room || {}) },
    finish: { ...d.finish, ...(obj.finish || {}) },
    tv: { ...d.tv, ...(obj.tv || {}) },
    fireplace: { ...d.fireplace, ...(obj.fireplace || {}) },
    light: { ...d.light, ...(obj.light || {}) },
    items: obj.items.filter((it) => it && it.type).map((it) => ({ id: it.id || uid(), rot: 0, p: {}, ...it })),
    style: { ...d.style, ...(obj.style || {}) },
    tune: { ...d.tune, ...(obj.tune || {}), dsp: { ...((obj.tune || {}).dsp || {}) } },
    study: { ...d.study, ...(obj.study || {}), weights: { ...d.study.weights, ...((obj.study || {}).weights || {}) } },
  };
  // Older saves used a common turn line. Upgrade the stock alcove while
  // keeping custom measurements and manually moved furniture in place.
  const room=state.room;
  // Some older saves already used Restore site sizes. That fixed the walls
  // but left the bed and chair in the strip beyond the bedroom floor.
  const stranded=revision<6 && room.fireWall===d.room.fireWall &&
    state.items.some(it=>it.x<0 && it.y>room.fireWall);
  pendingNorthRepair=repair || stranded;
  if(repair){
    const midpoint=(room.bayLeft+room.bayRight)/2;
    const previousCenter=obj.room?.bayReturnLeft==null?midpoint:geom(room).tvX;
    for(const key of ['fireWall','bayDepth','bayReturnLeft','bayReturnRight'])room[key]=d.room[key];
    if(room.pilasterD===24)room.pilasterD=d.room.pilasterD;
    // Follow the TV only if the stand was centred in one of the old layouts.
    trackConsole(previousCenter,room.depth);
    if(previousCenter!==midpoint)trackConsole(midpoint,room.depth);
  }else if (obj.room?.bayReturnLeft==null) {
    const custom=!stale && (['bayLeft','bayRight','depth','bayDepth','fireWall'].some(k=>room[k]!==d.room[k]) ||
      (obj.room?.bayFace!=null && obj.room.bayFace!==84));
    if(custom){
      const cut=(room.bayRight-room.bayLeft-(obj.room.bayFace??84))/2;
      room.bayReturnLeft=room.depth-room.fireWall-cut;
      room.bayReturnRight=room.bayDepth-cut;
    } else {
      const c=state.items.find(it=>it.id==='console');
      if(c?.x===137.5&&c.y===177)c.x=geom(room).tvX;
    }
  }
  constrainRoom(room);
  if (!obj.style) migrateLegacyStyle();
  // the planner's old default wall colour moves to the new default, Shoji White
  if (state.finish.wall === '#cbc2b3') state.finish.wall = '#e6dfcc';
  // once: a layout still on the old default floor (dark walnut) moves to the floor on site, Kairos Sutton
  if (!(obj.finish && obj.finish.floorOnSite)) { if (state.finish.floor === 'walnut') state.finish.floor = 'sutton'; state.finish.floorOnSite = true; }
  return true;
}

/** Layouts saved before style sets kept a colour on each piece: keep only what differs from Warm Modern (the old look). */
function migrateLegacyStyle() {
  const woodKey = (hex) => Object.keys(WOOD_FINISHES).find((k) => WOOD_FINISHES[k].color.toLowerCase() === String(hex).toLowerCase());
  for (const it of state.items) {
    const legacy = {};
    if (it.p.color) { if (UPHOLSTERED[it.type] || it.type === 'rug') legacy.color = it.p.color; else if (woodKey(it.p.color)) legacy.wood = woodKey(it.p.color); }
    if (it.p.pattern) legacy.variant = it.p.pattern;
    delete it.p.color; delete it.p.pattern;
    const base = resolveSpec(it, 'warm-modern', false), keep = {};
    for (const k of Object.keys(legacy)) if (legacy[k] !== base[k]) keep[k] = legacy[k];
    if (Object.keys(keep).length) it.s = { ...(it.s || {}), ...keep };
  }
}

let toastTimer = 0;
function toast(msg) {
  const t = $('#toast'); if (!t) return;
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
}
