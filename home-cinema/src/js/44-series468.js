// ===================================================================
// 44 · Series 468 TV media console (Tanguay, "Meuble audio vidéo série 468", $1,039.99 CAD).
//  Published by Tanguay (product page, "Unpacked (in inches)"): 78 3/4″ W × 17 3/4″ D × 21 1/4″ H;
//  MDF, walnut finish, black metal legs; main colour black, secondary walnut, legs black; imported.
//  Tanguay publishes nothing else, and no other retailer lists this design, so the rest is measured
//  from the product photos against those overall dimensions (each marked "photo" below):
//    - a black shell with rounded ends (photo: ~5″ corner radius front and back)
//    - the walnut top sits inside a thin black rim (photo: rim ~1/2″, top a hair below it)
//    - front, left to right: black end, black door, two walnut drawers, black door, black end;
//      the drawer block is about 1/3 wider than each door (photo: doors ~19 3/4″, drawers ~26 1/4″)
//    - two equal drawers, a V-notch pull cut into the top of the lower one only; the doors and
//      the upper drawer show no hardware (push-to-open or a finger pull underneath, not visible)
//    - four tapered black metal legs at the ends, each fixed by a plate rising up the shell
//      (photo: ~6 1/4″ of clear leg under a ~15″ cabinet)
//  Interior (shelves behind the doors) isn't shown anywhere and isn't modelled: the doors are closed.
// ===================================================================
const S468 = {
  w: 78.75, d: 17.75, h: 21.25,          // published
  leg: 6.25,                              // photo: clear height under the cabinet
  R: 5,                                   // photo: corner radius of the rounded ends (plan)
  rim: 0.5, inlayDrop: 0.12,              // photo: black rim round the walnut top, top just below it
  door: 19.75, drawers: 26.25,            // photo: front widths (the rest is the rounded ends)
  seam: 0.12,                             // the gap between fronts
};
STAND_TOP.series468 = S468.h;
const S468_MAT = {
  black: () => cached('s468-black', () => new THREE.MeshStandardMaterial({ color: '#1b1a1a', roughness: 0.5, metalness: 0.02 })),
  walnut: () => woodMat('#7b5a43'),
  metal: () => cached('s468-metal', () => new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.38, metalness: 0.65 })),
  gap: () => cached('s468-gap', () => new THREE.MeshStandardMaterial({ color: '#070707', roughness: 1 })),
};
/** A flat ring: outer rounded rectangle minus an inset one, extruded from y0 to y1. */
function ringSlab(g, mat, x0, x1, z0, z1, y0, y1, R, inset) {
  const outer = planShape(x0, x1, z0, z1, [R, R, R, R]);
  const inner = planShape(x0 + inset, x1 - inset, z0 + inset, z1 - inset, [R - inset, R - inset, R - inset, R - inset]);
  outer.holes.push(new THREE.Path(inner.getPoints()));
  const geo = new THREE.ExtrudeGeometry(outer, { depth: y1 - y0, bevelEnabled: false, curveSegments: 24 });
  const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.y = y0; g.add(m); return m;
}
function makeSeries468(p, item, s) {
  const S = S468, g = new THREE.Group(), black = S468_MAT.black(), walnut = S468_MAT.walnut(), metal = S468_MAT.metal(), gap = S468_MAT.gap();
  const w = S.w, d = S.d, x0 = -w / 2, x1 = w / 2, zb = -d / 2, zf = d / 2, yb = S.leg, H = S.h, R = S.R;
  const yr = H - S.rim;                                                   // top of the black body under the rim
  // the black shell: rounded ends in plan, softened edges
  slab(g, black, x0, x1, zb, zf, yb, yr + 0.05, [R, R, R, R], 0.25);
  // the rim, and the walnut top inside it
  ringSlab(g, black, x0, x1, zb, zf, yr, H, R, S.rim);
  slab(g, walnut, x0 + S.rim, x1 - S.rim, zb + S.rim, zf - S.rim, yr - 0.1, H - S.inlayDrop, [R - S.rim, R - S.rim, R - S.rim, R - S.rim], 0.06, false);
  // the fronts on the flat part of the face: end · door · drawers · door · end
  const flat = w - 2 * R, end = (flat - 2 * S.door - S.drawers) / 2;       // ~1.5″ of black either side before the doors
  const fx = [x0 + R + end, x0 + R + end + S.door, x0 + R + end + S.door + S.drawers, x0 + R + end + 2 * S.door + S.drawers];
  const fy0 = yb + 0.35, fy1 = yr - 0.15, z = zf + 0.01;
  for (const x of fx) span(g, gap, x - S.seam / 2, x + S.seam / 2, fy0, fy1, z - 0.06, z + 0.02, 0.02);      // vertical seams
  // the two walnut drawers, equal height, a seam between them
  const mid = (fy0 + fy1) / 2;
  span(g, walnut, fx[1] + S.seam / 2, fx[2] - S.seam / 2, mid + S.seam / 2, fy1, z - 0.05, z + 0.06, 0.04);
  span(g, walnut, fx[1] + S.seam / 2, fx[2] - S.seam / 2, fy0, mid - S.seam / 2, z - 0.05, z + 0.06, 0.04);
  span(g, gap, fx[1], fx[2], mid - S.seam / 2, mid + S.seam / 2, z - 0.06, z + 0.03, 0.02);
  // the V-notch pull cut into the top of the lower drawer (photo: ~1 1/4″ wide, ~3 1/2″ deep, rounded tip)
  const v = new THREE.Shape();
  v.moveTo(-0.65, 0); v.lineTo(0.65, 0); v.lineTo(0.36, -3.1); v.quadraticCurveTo(0, -3.55, -0.36, -3.1); v.closePath();
  const notch = new THREE.Mesh(new THREE.ExtrudeGeometry(v, { depth: 0.08, bevelEnabled: false }), gap);
  notch.position.set((fx[1] + fx[2]) / 2, mid - S.seam / 2, z + 0.02); g.add(notch);
  // four tapered black metal legs at the ends, each fixed by a plate up the shell (front plates on the face, back on the back)
  const legX = w / 2 - R - 0.6;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const lx = sx * legX, lz = sz * (d / 2 - 0.55);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.52, yb + 2.2, 4, 1), metal);   // photo: ~1″ × ¾″ at the top, tapering
    leg.rotation.y = Math.PI / 4; leg.scale.set(1, 1, 0.75); leg.position.set(lx, (yb + 2.2) / 2, lz); g.add(leg);
    span(g, metal, lx - 0.7, lx + 0.7, yb - 0.2, yb + 2.6, sz * (d / 2) - 0.1, sz * (d / 2) + 0.12, 0.05);   // mounting plate
  }
  // the soundbar on top, as on every TV stand in the planner
  span(g, M.black, -20, 20, H, H + SOUNDBAR_H, -2, 2, 1.2);
  return { group: g, w, d, hv: H, top: H, shadows: [[0, 0, w, d]] };
}
CATALOG.series468 = {
  label: 'TV stand · Series 468', note: 'Tanguay: 78¾″ black & walnut, two doors, two drawers',
  defaults: {}, params: [],
};
FACTORIES.series468 = makeSeries468;
const S468_COLOURS = [{ label: 'Black & Walnut', variant: 'standard', color: '#1b1a1a' }];
