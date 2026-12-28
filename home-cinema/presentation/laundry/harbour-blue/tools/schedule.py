"""Common schedule data for the book and editable quote workbook."""
from joinery import *
sources={
 'P9':('Kingston Brass','KS1270AXBS dimensions','https://media.kingstonbrass.com/pdf/technical/specs/kingston-brass-KS1270AXBS-spec-sheet.pdf'),
 'P6':('DeerValley Canada','Perch DV-1K022','https://www.deervalleybath.com/en-ca/products/deervalley-dv-1k022-24-l-x-17-w-ceramic-white-farmhouse-kitchen-sink-single-bowl-with-undermount-reversible-front-apron'),
 'P7':('DeerValley','Farmhouse installation guide','https://cdn.shopify.com/s/files/1/0526/3536/9660/files/Farmhouse_Kitchen_sink-US.pdf?v=1691549319'),
 'P8':('Wayfair Canada','DRLL1053 / DV-1K022','https://www.wayfair.ca/home-improvement/pdp/deervalley-perch-24-l-x-18-w-single-bowl-farmhouseapron-kitchen-sink-with-sink-grid-and-basket-strainer-drll1053.html'),
 'P1':('Top Knobs','Amwell Bar Pull','https://www.topknobs.com/collections/amwell-bar-pull.html'),
 'P2':('Knape & Vogt','8450FM soft-close slide','https://knapeandvogt.com/products/8450fm-full-extension-soft-close-force-management-drawer-slide'),
 'P3':('Blum Canada','CLIP top BLUMOTION','https://www.blum.com/ca/en/products/hingesystems/clip-top-blumotion/overview/'),
 'P4':('Kesseböhmer','DISPENSA larder units','https://www.kesseboehmer.com/en/storage-solutions/kitchen/larder-units/dispensa'),
 'P5':('Sherwin-Williams','Shoji White SW 7042','https://www.sherwin-williams.com/en-us/color/color-family/white-paint-colors/sw7042-shoji-white')
}
# Code, quantity, ordering unit, location, selection, submittal note, source
hardware=[
 ('P01',4,'each','H2a + H3','Top Knobs M2630, Flat Black','5 1/16" centres. Sample before drilling.','P1'),
 ('P02',7,'each','H1, D1, D2','Top Knobs M2631, Flat Black','6 5/16" centres. Sample before drilling.','P1'),
 ('P03',22,'each','All bars','M4 through-screws','Check stacks. Add 6 field spacers at H3.','P1'),
 ('G01',1,'set','H1a + H1b','Linked two-leaf folding gear','Left pivot, 85° stop. Rate for both leaves.',''),
 ('G02',1,'set','H1c','Paired compact lift fittings','Hold open at 88°. Verify fascia clearance.',''),
 ('G03',4,'each','H1.4','5 mm locking shelf pins','32 mm grid. Blind holes and stop collars.',''),
 ('G04',1,'set','H2','150 lb guided pantry carrier','Custom 20" travel. Top steady plus drive.','P4'),
 ('G05',12,'each','H2 trays','19" nominal retaining rod','Two per tray. Centre 2" above tray top.',''),
 ('G06',3,'pair','H3','KV 8450FM, 22" nominal','100 lb class. Check box side space.','P2'),
 ('G07',2,'pair','D2a + b','20" side slides, 19" travel','Approved stop required. Requote if needed.','P2'),
 ('G08',1,'pair','D2c','KV 8450FM, 18" nominal','Confirm 23 1/4" box with wider face.','P2'),
 ('G09',4,'each','D1 doors','Blum 110° full overlay hinge','35 mm cups. Include matched plates.','P3'),
 ('G10',2,'each','D1 doors','Positive 80° stay or limiter','Check full swing with casing and pulls.',''),
 ('G11',2,'each','H1','16 × 19 × 12 carry baskets','Max. overall, including recessed handles.',''),
 ('G12',2,'each','D2a + b','9 × 16 × 17 1/2 washable bins','Include two removable 2 7/8" rear spacers.',''),
 ('G13',1,'set','H2 side','39 × 14 folding ironing board','Lock, offset bracket, cover and stow latch.',''),
 ('G14',1,'set','H rail','53" black tube, 2 ceiling drops','Wet-load backing. Check tip arc.',''),
 ('G15',1,'set','D rail','Black tube, 2 side sockets','Cut to returns after tile. Check deflection.',''),
 ('G16',1,'set','E return','Black 8.6" c/c towel rail','Match the sample finish and verify screws.',''),
 ('G17',1,'set','H top','Recessed stiffening and ledger','Span 57". Protect service access.',''),
 ('G18',1,'set','D1','Apron frame, 300 lb target','Verify actual full wet load and bearing.','P7'),
 ('G19',2,'set','H + D','Slotted worktop fixings','Stainless washers and corrosion-safe clips.',''),
 ('G20',1,'lot','All cases','Case connectors, anchors, kick clips','Match substrate. Include bumpers and shims.',''),
 ('G21',1,'set','H cover','Removable clips and two finger grips','Retain lid as one assembly. No tools.',''),
 ('W01',1,'each','D1','DeerValley Perch DV-1K022','White ceramic. Flutes forward. Trace casting.','P6'),
 ('W02',1,'set','D1','Kingston Brass KS1270AXBS, Matte Black','8" bridge, four holes. Verify threads on oak.','P9'),
 ('W03',1,'set','D1','Waste, trap, shutoffs and liner','Allow hose weight and leak sensor.',''),
 ('E01',5,'each','Ceiling','3" dimmable 2700 K downlights','850 lm target, CRI 95, 90° beam.',''),
 ('E02',6,'each','H + D','Diffused 24 V LED profiles','2 vertical, 1 valance, 3 at recess.',''),
 ('E03',1,'lot','Lighting','Drivers, sensors and dimmers','Ventilated access. Verify dimmer compatibility.',''),
 ('E04',1,'each','E','30 × 66 arched lit mirror','Safety backing, hanger and serviceable power.','')
]
materials=[
 ('B','Blue casework','3/4" MR veneer-core plywood','Clear maple inside. Paint exposed sides and strips.'),
 ('M','Interior stock','3/4" or 1/2" maple plywood','Clear satin both sides. Band all exposed edges.'),
 ('Q','H1 shelves','3/4" rift oak veneer on MR ply','Solid 2 mm oak front. Match the counter sample.'),
 ('V','Pivot liner','1/8" sealed hardwood facing','Bond to fixed stile. Anchor through to the gable.'),
 ('L','Drawer stock','1/2" maple ply plus listed rims','Seal end grain. Use matching hardwood lips.'),
 ('F','Fronts','3/4" moisture-resistant HDF','Routed Shaker, 3/16" recess. Blue on every face.'),
 ('W','Ladder base','3/4" exterior-bond plywood','Seal all six faces. Isolate from the tiled floor.'),
 ('K','Kick skin','1/4" sealed exterior ply','Black satin. Removable clips and dry reveals.'),
 ('O','Worktops and trim','Rift or quartered white oak','Wet-service clear satin. See C01 and C02.'),
 ('S','Casing and cove','Paint-grade maple or MR ply','Shoji White satin. Use solid maple near water.')
]
def stocks():
    groups=[[],[],[],[]]
    for q in rollup():
        if q['kind']=='front':continue
        group=3 if q['kind'] in ['box','oak'] else 2 if q['kind']=='plinth' else int(q['id'][0]=='D')
        groups[group].append(q)
    assert sum(map(len,groups))+len(fronts)==len(rollup())
    return groups
if __name__=='__main__':
    assert sum(x['qty'] for x in rollup())==164 and len(rollup())==97
    print(json.dumps(dict(issue=S,room=R,alternate=alternate,hardware=hardware,materials=materials,
        stocks=rollup(),tape=model['tape'],sources=sources,allParts=parts)))
