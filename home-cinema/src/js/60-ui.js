// ===================================================================
// 60 · Design panel: Furnish / Lighting / Finishes / Room tabs
// ===================================================================
const h = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v === true) e.setAttribute(k, '');
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const k of kids.flat()) if (k != null) e.append(k.nodeType ? k : document.createTextNode(String(k)));
  return e;
};
const group = (title, ...kids) => h('div', { class: 'group' }, title ? h('h3', {}, title) : null, ...kids);

let _rebuildQueued = null;
/** Coalesce heavy rebuilds to one per frame while a slider is dragged. */
function queue(fn) {
  if (_rebuildQueued) { _rebuildQueued.fns.add(fn); return; }
  _rebuildQueued = { fns: new Set([fn]) };
  requestAnimationFrame(() => { const q = _rebuildQueued; _rebuildQueued = null; q.fns.forEach((f) => f()); });
}

/** Range control. onInput runs live; history is recorded once per gesture. */
function slider(id, labelText, min, max, step, value, fmt, onInput) {
  const out = h('span', { class: 'val', id: id + '-v' }, fmt(value));
  const input = h('input', { type: 'range', id, min, max, step, value: String(value) });
  let dirty = false;
  input.addEventListener('input', () => {
    if (!dirty) { pushHistory(); dirty = true; }
    const v=parseFloat(input.value),old=id.startsWith('room-')?geom():null,depth=state.room.depth;
    out.textContent=fmt(v); onInput(v);
    if(old){
      const r=state.room;
      if(id==='room-width'&&r.beamDepth===old.bay[0][0])r.beamDepth=r.bayLeft;
      constrainRoom(r);trackConsole(old.tvX,depth);
      if(r.fireWall<old.westY)fitBedroomNorth();
      for(const [key,val] of Object.entries({bayReturnLeft:r.bayReturnLeft,bayReturnRight:r.bayReturnRight,fireWall:r.fireWall,notch:r.depth-r.bayDepth,beamDepth:r.beamDepth,soffitBottom:r.soffitBottom,beamBottom:r.beamBottom})){
        const el=$('#room-'+key);
        if(el){if(key==='bayReturnLeft')el.max=r.depth-r.fireWall-1;if(key==='bayReturnRight')el.max=r.bayDepth-1;if(key==='notch')el.max=r.depth-24;if(key==='beamDepth')el.max=Math.max(84,r.bayLeft);if(key.endsWith('Bottom'))el.max=r.ceiling;
          el.value=val;$('#room-'+key+'-v').textContent=ftin(val);}
      }
    }
  });
  input.addEventListener('change', () => { dirty = false; commit(false); });
  return h('div', { class: 'slider' }, h('div', { class: 'row' }, h('label', { for: id }, labelText), out), input);
}
function toggle(id, labelText, checked, onChange) {
  const input = h('input', { type: 'checkbox', id, role: 'switch', checked: !!checked });
  input.addEventListener('change', () => { pushHistory(); onChange(input.checked); commit(false); });
  return h('label', { class: 'toggle', for: id }, h('span', {}, labelText), input);
}
function chips(name, options, current, onPick) {
  const wrap = h('div', { class: 'chips', role: 'group', 'aria-label': name });
  for (const [val, text] of options) {
    const b = h('button', { class: 'chip', 'aria-pressed': String(val === current), onclick: () => {
      pushHistory(); $$('.chip', wrap).forEach((c) => c.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', 'true'); onPick(val); commit(false);
    } }, text);
    wrap.append(b);
  }
  return wrap;
}
function swatches(name, list, current, onPick) {
  const wrap = h('div', { class: 'swatches', role: 'group', 'aria-label': name });
  for (const [color, text] of list) {
    const b = h('button', { class: 'swatch', title: text, 'aria-label': text, 'aria-pressed': String(color.toLowerCase() === String(current).toLowerCase()), style: `background:${color}` });
    b.addEventListener('click', () => {
      pushHistory(); $$('.swatch', wrap).forEach((c) => c.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', 'true'); onPick(color); commit(false);
    });
    wrap.append(b);
  }
  return wrap;
}

// ---------------- tabs ----------------
function initTabs() {
  $$('#leftPanel .tabs button').forEach((b) => b.addEventListener('click', () => {
    $$('#leftPanel .tabs button').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    $$('#leftPanel .scroll').forEach((s) => (s.hidden = s.id !== 'tab-' + b.dataset.tab));
    if(b.dataset.tab==='style')renderStyleTab();
  }));
}

function loadOption(which) {
  applyState(clone(which === 'recommended' ? RECOMMENDED_STATE : DEFAULT_STATE), true);
  setupHouse(true);
  select(null); rebuildAll(); refreshPanels(); save();
  toast(which === 'recommended' ? 'Recommended design loaded · Undo goes back' : 'Original plan loaded · Undo goes back');
}
function renderFurnish() {
  const root = $('#tab-furnish'); root.replaceChildren();
  root.append(group('Design option',
    h('div', { class: 'chips' },
      h('button', { class: 'chip', 'aria-pressed': String(state.option !== 'recommended'), onclick: () => loadOption('original') }, 'Original plan'),
      h('button', { class: 'chip', 'aria-pressed': String(state.option === 'recommended'), onclick: () => loadOption('recommended') }, 'Recommended')),
    h('p', { class: 'note' }, 'Recommended: slats across the fireplace windows, floating hearth bench, 85″ TV with a 110″ drop-down screen, bias and step lights, and a clear path from the stairs.')));
  const grid = h('div', { class: 'catalog' });
  for (const [type, def] of Object.entries(CATALOG)) {
    grid.append(h('button', { onclick: () => addItem(type), title: 'Add ' + def.label }, h('b', {}, def.label), h('small', {}, def.note)));
  }
  root.append(group('Add to the room', grid,
    h('p', { class: 'note' }, 'Or hold the floor where you want it. Tap a piece to select it, drag it to move, turn it with the ring. Furniture never passes through walls and snaps flush when it gets close.')));
  const list = h('div', { class: 'chips' });
  for (const it of state.items) {
    const sel = selected && selected.kind === 'item' && selected.id === it.id;
    list.append(h('button', { class: 'chip', 'aria-pressed': String(!!sel), onclick: () => select({ kind: 'item', id: it.id }) }, CATALOG[it.type]?.label || it.type));
  }
  list.append(h('button', { class: 'chip', onclick: () => select({ kind: 'fixture', name: 'tv' }) }, 'TV (wall-mounted)'));
  list.append(h('button', { class: 'chip', onclick: () => select({ kind: 'fixture', name: 'fireplace' }) }, 'Fireplace'));
  root.append(group('In the room', list, h('p', { class: 'note' }, 'Select a piece to resize, recolour or rotate it. Drag pieces on the floor in 3D or Plan view.')));
}

function renderLighting() {
  const root = $('#tab-light'), L = state.light; root.replaceChildren();
  root.append(group('Scene', chips('Lighting scene', Object.entries(SCENES).map(([k, s]) => [k, s.label]), L.scene, (v) => { applyScene(v); renderLighting(); })));
  root.append(group('Dimmers',
    slider('potDim', 'Pot lights', 0, 1, 0.01, L.pots, (v) => `${Math.round(v * 100)}%`, (v) => { L.pots = v; L.scene = 'custom'; updateLighting(); }),
    slider('ledDim', 'LED channels (2700K)', 0, 1, 0.01, L.leds, (v) => `${Math.round(v * 100)}%`, (v) => { L.leds = v; L.scene = 'custom'; updateLighting(); })));
  root.append(group('Sources',
    toggle('tvOn', 'TV playing', L.tv, (v) => { L.tv = v; updateLighting(); }),
    toggle('fireOn', 'Fireplace flame', L.fire, (v) => { L.fire = v; updateLighting(); }),
    toggle('lampOn', 'Floor lamps', L.lamp, (v) => { L.lamp = v; updateLighting(); }),
    toggle('biasOn', 'Bias light behind TV (6500K)', L.bias, (v) => { L.bias = v; updateLighting(); }),
    toggle('stepsOn', 'Stair step lights', L.steps, (v) => { L.steps = v; updateLighting(); }),
    toggle('bayPotsOn', 'Pot lights over the TV', L.bayPots, (v) => { L.bayPots = v; queue(() => { buildLights(); updateLighting(); }); }),
    state.tv.screen ? toggle('screenDownOn', 'Projector screen down', L.screenDown, (v) => { L.screenDown = v; updateLighting(); updateLabels(); renderInspector(); }) : null,
    toggle('bloomOn', 'Glow effect', L.bloom, (v) => { L.bloom = v; invalidate(3); }),
    h('p', { class: 'note' }, 'Movie dims the pots and leaves a little LED glow around the TV alcove to ease eye strain.')));
  // display quality is a device preference, kept out of layouts and undo
  const q = h('div', { class: 'chips', role: 'group', 'aria-label': 'Display quality' });
  for (const [val, text] of [['fast', 'Standard'], ['high', 'High']]) {
    q.append(h('button', { class: 'chip', 'aria-pressed': String(quality === val), onclick: () => { if (quality !== val) setQuality(val); } }, text));
  }
  root.append(group('Display', q, h('p', { class: 'note' }, isFast()
    ? 'Standard uses warm cove lighting, material detail, soft contact shadows and glow. High adds light reflections and cast shadows.'
    : 'High uses individual ceiling lights, area lighting and glow. Standard uses less battery.'),
    h('p', { class: 'note' }, phone?'Your choice is saved in this browser. Detail adapts while you move.':'While you move, detail adapts to keep the view responsive.')));
}

// one-click fireplace wall combinations: windows + surround + slats
const FIRE_LOOKS = {
  glow: { label: 'Glow band + bench', transoms: 'slatted', mantel: 'bench', slats: true, note: 'Slats run across both windows with one LED band behind; the bench draws a long low line under the fire.' },
  frame: { label: 'Black frame + ledge', transoms: 'framed', mantel: 'ledge', slats: true, note: 'One steel frame makes the pair a single window; the mantel splits the eyes from the mouth.' },
  stone: { label: 'Hidden windows + stone', transoms: 'hidden', mantel: 'slab', slats: true, note: 'Slats close over both windows and a tall stone panel makes the fireplace the one feature.' },
  band: { label: 'Black band + art', transoms: 'band', mantel: 'picture', slats: true, note: 'A wall-to-wall black band turns the windows into slots; a picture ledge below breaks the symmetry.' },
  shade: { label: 'Linen shade + shelves', transoms: 'shade', mantel: 'shelves', slats: false, note: 'One wide shade reads as a single soft window; shelves either side widen the fireplace into a wall of storage.' },
};
const TRANSOM_NOTES = {
  windows: 'As cut: two equal windows over the fireplace read as eyes over a mouth.',
  slatted: 'Slats run straight across both windows with one LED band behind; light still shows through the gaps.',
  hidden: 'Slats and black felt close over both windows: from the room they are gone. Add privacy film so no light leaks from the next room.',
  framed: 'One 2″ black steel frame around both panes, with a black mullion over the wall between: one window, not two eyes.',
  band: 'A matte-black band runs wall to wall at window height, with tinted film on the glass: the windows become two slots in one stripe.',
  shade: 'One linen roller shade covers both windows: a single soft rectangle, and privacy from the next room.',
};
const MANTEL_NOTES = {
  none: 'Just the fireplace.',
  ledge: 'A floating walnut ledge between the windows and the fire splits the face in two.',
  bench: 'A full-width floating bench under the fire: extra seats and one long horizontal line.',
  picture: 'A full-width picture ledge between the fire and the windows; art leaned off-centre stops the wall being symmetric. Check your fireplace’s mantel clearance.',
  slab: 'A tall porcelain or stone panel around the fireplace, up to the windows: the fire becomes the one feature.',
  shelves: 'Open shelves either side make the fireplace part of a wider built-in wall.',
};
function renderFinishes() {
  const root = $('#tab-finish'), f = state.finish; root.replaceChildren();
  // the notes name the colour actually picked, and follow the swatches as they change
  const CEILING_COLORS = [[SHOJI_WHITE, 'Shoji White SW 7042'], ['#f2f0ea', 'Ceiling white'], ['#efebe4', 'Soft white']];
  const nameOf = (list, c) => (list.find(([x]) => x.toLowerCase() === String(c).toLowerCase()) || [, 'Custom colour'])[1];
  const wallNote = h('p', { class: 'note' }), ceilNote = h('p', { class: 'note' });
  const notes = () => {
    wallNote.textContent = `${nameOf(WALL_COLORS, f.wall)} · matte walls; the baseboards are painted to match in satin.`;
    ceilNote.textContent = `${nameOf(CEILING_COLORS, f.ceiling || SHOJI_WHITE)} · flat finish.`;
  };
  notes();
  root.append(group('Wall paint', swatches('Wall paint', WALL_COLORS, f.wall, (c) => { f.wall = c; applyFinishes(); notes(); queue(rebuildRoomOnly); }), wallNote));
  root.append(group('Ceiling', swatches('Ceiling paint', CEILING_COLORS, f.ceiling || SHOJI_WHITE,
    (c) => { f.ceiling = c; applyFinishes(); notes(); queue(rebuildRoomOnly); }), ceilNote));
  root.append(group('Baseboards', toggle('fin-base', 'Baseboards (Metrie 8095D, 4¾″ colonial)', f.baseboards !== false, (v) => { f.baseboards = v; queue(rebuildRoomOnly); }),
    h('p', { class: 'note' }, '23/32″ × 4-3/4″ primed MDF, painted to match the walls in satin. They stop at door casings and the open passage, and are left off slat walls.')));
  root.append(group('TV alcove walls', chips('TV alcove walls', [['paint-dark', 'Charcoal'], ['paint-navy', 'Navy'], ['paint-green', 'Forest'], ['paint-wall', 'Same as walls']], f.bayAccent,
    (v) => { f.bayAccent = v; applyFinishes(); queue(rebuildRoomOnly); }),
  h('p', { class: 'note' }, 'A dark alcove cuts screen reflections and makes the picture look deeper.')));
  root.append(group('Fireplace wall looks',
    h('div', { class: 'chips', role: 'group', 'aria-label': 'Fireplace wall looks' },
      ...Object.entries(FIRE_LOOKS).map(([k, lk]) => h('button', { class: 'chip', title: lk.note,
        'aria-pressed': String(f.transoms === lk.transoms && f.mantel === lk.mantel && f.fireplaceSlats === lk.slats),
        onclick: () => { pushHistory(); f.transoms = lk.transoms; f.mantel = lk.mantel; f.fireplaceSlats = lk.slats; rebuildAll(); renderFinishes(); commit(false); toast(lk.label + ' · Undo goes back'); } }, lk.label))),
    h('p', { class: 'note' }, 'Two equal windows over a centred fireplace read as a face. Every look keeps the openings as cut; each one either joins the windows into one shape, hides them, or gives the eye something off-centre to land on.')));
  root.append(group('Windows above the fireplace',
    chips('Windows above the fireplace', [['windows', 'As built'], ['slatted', 'Slats across + glow band'], ['framed', 'One black frame'],
      ['hidden', 'Hidden behind slats'], ['band', 'Black band, wall to wall'], ['shade', 'One linen shade']], f.transoms,
    (v) => { f.transoms = v; if (v === 'slatted' || v === 'hidden') f.fireplaceSlats = true; queue(rebuildAll); renderFinishes(); }),
    h('p', { class: 'note' }, TRANSOM_NOTES[f.transoms] || '')));
  root.append(group('Around the fireplace',
    chips('Around the fireplace', [['none', 'Nothing'], ['ledge', 'Mantel ledge'], ['bench', 'Floating bench'],
      ['picture', 'Picture ledge + art'], ['slab', 'Stone slab surround'], ['shelves', 'Shelves either side']], f.mantel,
    (v) => { f.mantel = v; queue(rebuildFixturesAndLights); renderFinishes(); }),
    h('p', { class: 'note' }, MANTEL_NOTES[f.mantel] || '')));
  root.append(group('Floor', chips('Floor', Object.entries(FLOORS).map(([k, d]) => [k, d.label]), f.floor, (v) => { f.floor = v; applyFinishes(); }),
    h('p', { class: 'note' }, 'Kairos laminate · Sutton is the floor on site: 19 cm (7.5″) planks, water resistant.')));
  root.append(group('Wood slats', chips('Slat finish', Object.entries(SLATS).map(([k, d]) => [k, d.label]), f.slat, (v) => { f.slat = v; applyFinishes(); }),
    toggle('slatFire', 'Slats on fireplace wall', f.fireplaceSlats, (v) => { f.fireplaceSlats = v; queue(rebuildFixturesAndLights); }),
    toggle('slatTv', 'Slats behind the TV', f.tvSlats, (v) => { f.tvSlats = v; queue(rebuildFixturesAndLights); })));
}

function renderRoomTab() {
  const root = $('#tab-room'), r = state.room, f = state.fireplace; root.replaceChildren();
  const rs = (k, label, min, max, step = 1) => slider('room-' + k, label, min, max, step, r[k], ftin, (v) => { r[k] = v; queue(rebuildAll); });
  const fs = (k, label, min, max) => slider('fp-' + k, label, min, max, 1, f[k], ftin, (v) => { f[k] = v; queue(rebuildAll); });
  root.append(group('Measured',
    h('button',{class:'btn',onclick:showDimensions},'Compare with site measurements'),
    slider('room-width', 'Fireplace wall → exterior wall', 180, 280, 1, r.width, ftin, (v) => {
      const d = v - r.width; r.width = v; r.bayLeft += d; r.bayRight += d; queue(rebuildAll);   // keep the 2′-2″ jog
    }),
    slider('room-depth', 'Stairs → TV wall', 150, 230, 1, r.depth, ftin, (v) => {
      const notch = r.depth - r.bayDepth; r.depth = v; r.bayDepth = Math.max(24, v - notch); queue(rebuildAll);   // keep the notch
    }),
    rs('ceiling', 'Ceiling height', 90, 120),
    slider('room-notch', 'Stairs → TV alcove notch', 80, Math.round(r.depth - 24), 1, r.depth - r.bayDepth, ftin, (v) => {
      r.bayDepth = Math.max(24, r.depth - v); queue(rebuildAll);
    }),
    rs('fireWall', 'Fireplace wall', 90, 170),
    rs('pilasterD', 'Steel-beam bump depth', 0, 30),
    slider('room-alcove', 'TV alcove opening', 96, 160, 1, r.bayRight - r.bayLeft, ftin, (v) => {
      if (r.beamDepth === r.bayLeft) r.beamDepth = r.bayRight - v;                    // the bulkhead stops at the alcove's edge
      r.bayLeft = r.bayRight - v; queue(rebuildAll);
    }),
    rs('bayReturnLeft', 'Straight return · fireplace side', 1, r.depth-r.fireWall-1, .25),
    rs('bayReturnRight', 'Straight return · exterior side', 1, r.bayDepth-1, .25),
    rs('boxX', 'Fireplace nook depth', 24, 72),
    h('p', { class: 'note' }, 'Use Sizes to see the full dimension list, including the first riser and the stair nosing.')));
  root.append(group('Stairs and hallway',
    rs('stairWall', 'Wall facing TV, solid part (pink)', 0, Math.round(r.width - r.stairStart - 12)),
    rs('stairPanel', 'Corner → stair panel at the floor (blue)', Math.round(r.stairWall || 0), Math.round(r.width - r.stairStart)),
    rs('stairKnee', 'Stair panel height where the wall ends (orange)', 12, 60),
    slider('room-landingStep', 'Steps to the landing (intermediate floor)', 4, 14, 1, r.landingStep ?? 10, String, (v) => { r.landingStep = v; queue(rebuildAll); }),
    slider('room-upperSteps', 'Steps from the landing to the main floor', 2, 8, 1, r.upperSteps ?? 5, String, (v) => { r.upperSteps = v; queue(rebuildAll); }),
    rs('upperWidth', 'Upper flight width', 30, 54),
    rs('hallDepth', 'Hallway east wall, closet side (green)', 30, 140),
    rs('hallWidth', 'Hallway far wall, door side (red)', 30, Math.round(r.width - r.boxX - 1)),
    rs('closetDoor', 'Closet door opening from the far wall', 0, Math.max(1, Math.round(r.hallDepth - 32))),
    rs('westWall', 'Wall the stairs face, corner → opening', 0, Math.round(r.stairWidth + r.hallDepth - 12)),
    rs('westOpen', 'Opening to the rest of the basement', 0, Math.round(r.stairWidth + r.hallDepth)),
    rs('westRun', 'Passage shown beyond the opening (estimate)', 6, Math.max(7, r.boxX - 1)),
    h('p', { class: 'note' }, 'Measured from the exterior-wall corner along the wall facing the TV, and around the hallway behind the stairs. The orange height sets the stair slope.')));
  root.append(group('From the plan and photos',
    rs('soffitBottom', 'Alcove bulkhead height', 80, r.ceiling),
    rs('soffitDepth', 'Alcove bulkhead depth', 0, 24),
    rs('beamBottom', 'Fireplace bulkhead height', 80, r.ceiling),
    rs('beamDepth', 'Fireplace bulkhead depth', 0, Math.max(84,r.bayLeft)),
    rs('beamX', 'Steel beam from fireplace wall', 12, 60),
    h('p', { class: 'note' }, 'These are estimates. Set them to your measurements and everything rebuilds.')));
  root.append(group('Fireplace + windows',
    fs('center', 'Centre along wall', 30, Math.round(geom().westY - 30)),
    fs('width', 'Fireplace width', 36, 74),
    fs('bottom', 'Fireplace height off floor', 12, 48),
    rs('transomBottom', 'Window sill height', 60, Math.max(61, r.beamBottom - r.transomH - 1)),
    rs('transomW', 'Window width', 24, 54)));
  root.append(group('Overlays',
    toggle('sightOn', 'Sightline from the sofa', state.showSightline, (v) => { state.showSightline = v; updateLabels(); }),
    toggle('spkOn', `Speaker pre-wire plan (${state.tune.layout})`, state.showSpeakers, (v) => { state.showSpeakers = v; updateLabels(); }),
    h('p', { class: 'note' }, 'Blue dots show where to run speaker wire while the ceiling is open. Hover a dot for its role. Choose the layout in Cinema tuning › Speakers.')));
  root.append(group('Save or share', h('p', { class: 'note' }, 'Your layout is kept in this browser. Copy the layout code to keep versions or move it to another device.'),
    h('div', { class: 'btnrow' }, h('button', { class: 'btn', onclick: () => openCode() }, 'Layout code'))));
}

function rebuildRoomOnly() { buildRoom(); buildLights(); updateLighting(); markShadowsDirty(); }
function rebuildFixturesAndLights() { buildFixtures(); buildLights(); updateLighting(); drawOutline(); updateLabels(); }
function rebuildTV() {
  if (FX.tv) { fixturesGroup.remove(FX.tv.group); disposeGroup(FX.tv.group); }
  buildTV(); updateLighting(); drawOutline(); updateLabels();
}
function rebuildAll() { setupHouse();
  constrainRoom(state.room);
  markShadowsDirty();
  applyFinishes(); buildRoom(); buildFixtures(); buildLights(); buildAllItems();
  if(pendingNorthRepair){fitNorthRepair();pendingNorthRepair=false;}
  updateLighting();
  updateLabels(); drawOutline(); updateRoomSub();
}
function refreshPanels() { renderFurnish(); if(!$('#tab-style').hidden)renderStyleTab(); renderLighting(); renderFinishes(); renderRoomTab(); renderInspector(); }
function updateRoomSub() {
 if(!roomKey&&shot==='wet'){$('#roomSub').textContent='5 + 6 · Bath & laundry';return;}
 if(roomKey!==1){const [x,y,r,n]=houseRooms[roomKey];$('#roomSub').textContent=roomKey?houseNames[roomKey]+' · '+ftin(r-x)+' × '+ftin(n-y):'7 rooms · Floor plan';return;}
  const r = state.room;
  $('#roomSub').textContent = `Room 1 · ${ftin(r.width)} × ${ftin(r.depth)} · ${ftin(r.ceiling)} ceiling`;
}
