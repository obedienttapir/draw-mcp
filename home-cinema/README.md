# Basement Planner

Download [index.html](index.html) and open it in a recent WebGL 2 browser. If a phone opens a file preview, download [the ZIP](Basement-Planner.zip) and extract the HTML file first. The page includes three.js, the renderer, its initial views and the model. It works offline. The latest layout stays in browser storage. Use **Layout code** to transfer it between browsers.

### Reading the plans

Choose **Plan** to see dimensions for the current room. Select **All rooms** for the basement or **Bath + laundry** for the shared stepped partition. Tap a room name on either drawing to open its own plan. Use the room menu to switch plans without leaving the top view.

Green lines mark overall spans and key clearances. Brown lines break down the walls, openings and returns. Dark labels identify dimensions inside a room. The adjoining list includes heights, short runs and fittings. On a phone, scroll the list or tap the chevron to expand it. **ft + in** switches longer spans to inches. Short details stay in inches.

Drag empty space to pan, pinch or scroll to zoom, and use **Fit** to recenter. The ruler toggles the annotations. **Measure** still lets you check any two points. **Hide menus** keeps the drawing and its dimensions visible.

Spans use the model’s bounds, including recesses where present. The dimensions in rooms 2–4, 6 and 7 are estimates. In Laundry the closed wall runs D and I measure 56¼″ and 37″. The list also records the sketch values of 55½″ and 36½″.

### Room 1 · The Brick sleeper

Choose **Cinema → The Brick → View couch**. New layouts use the almond sectional. Existing layouts keep their seating choice. The menu also offers Meubles RD. **Fabric & layout** switches between almond and fog. Use **Open sleeper** or **Close sleeper** to compare the two positions from the same angle.

Open the planner with `#brick` for the sofa or `#brick-bed` for the bed. These links preview the couch in the current room. Use **Undo** to return to a different saved sofa. The planner retains the original `enval` identifier for layout codes.

![The Brick sectional in the cinema, closed and with the sleeper extended](models/the-brick-sectional-preview.jpg)

Facing the couch from the TV, the **96″ return is on the left** and the **65″ chaise is on the right**. The store drawing specifies a 127″ width, 37″ body depth and 34″ overall height. The two centre cushions extend 28″ to meet the chaise. The outside footprint stays the same. The arm curves, upholstery, seat widths and pull loops are estimates from the showroom photos.

Compare the 4K views of the [sofa](presentation/renders/The-Brick-Sofa.jpg), [open sleeper](presentation/renders/The-Brick-Sleeper.jpg) and [chaise detail](presentation/renders/The-Brick-Detail.jpg).

The starter layout leaves 7″ behind the couch and 6½″ at the exterior wall. **Plan** lists the couch dimensions. **From sofa** looks towards the TV, and **View couch** looks back at the seating.

Download either 3D model in metres, with Y up and the front facing +Z. The [closed sofa](models/the-brick-enval-sofa.glb) and [open sleeper](models/the-brick-enval-bed.glb) both use the almond fabric.

### Room 5 · Laundry

New layouts open on **Fleur · Blue Mist**, with the washer on the left and dryer on the right as seen from the aisle. A saved layout keeps its selection. Open `#laundry` for the original room. See the [dimension sheets](Basement-dimensions.pdf) for the TV alcove and laundry plan. Use the view selector to inspect the niche, see the door from inside, hide the pair to check the services on H, or see both wet rooms. In the original room, **Tile preview** switches between tile and bare concrete.

#### Fleur in Harbour Blue

**Selected cabinetry · HB-01**. Open [the package](presentation/laundry/harbour-blue/) for the [30-sheet drawings](presentation/laundry/harbour-blue/Fleur-Harbour-Blue-Millwork.pdf), [editable workbook](presentation/laundry/harbour-blue/Fleur-Schedules.xlsx), CAD files and 27 planner views. Serve [the review page](presentation/laundry/harbour-blue/index.html) with the project or open it locally with its adjacent files. The page compares the two reported sink-wall widths and shows both runs open and closed without requiring WebGL.

Use `#harbour-shop` to open **Sizes → Harbour Blue · cabinet schedule** in the planner. The sheet lists case dimensions, finished fronts, pull centres, drawer travel and oak sizes. Start at `#harbour` for the finished room, `#harbour-baskets` for the clean baskets or `#harbour-open` for all the cabinetry open.

HB-01 fits a DeerValley Perch DV-1K022 under a 1¼″ white oak deck. The Kingston Brass KS1270AXBS bridge and side spray need four holes. Confirm both fixtures in hand before cutting. Keep the 29½″ sink cabinet, left ½″ filler and drain axis fixed. Each hamper face finishes at 12¾″ with the model’s 56¼″ wall D or 12⅜″ with the sketch’s 55½″. Verify D and I, appliance gaps and hardware before fabrication.

The [earlier concept book](presentation/laundry/Fleur-Harbour-Blue.pdf) and [lighting gallery](presentation/laundry/Fleur-Harbour-Blue-Gallery.html) predate the selected fixtures. Use HB-01 for pricing.

The same 23″ cabinet, folding front and top linen flap enclose two removable clean baskets. Shelf tops at 17½″ and 36″ leave 17¾″ of clear height each. The model allows 16″ wide × 19″ deep × 12″ high per basket, including the rim and recessed handholds. Check the actual basket past the fully folded door, pull and hinges before ordering. Keep heavy loads low. The pair of dirty-laundry drawers stays by the sink.

Choose **Finishes · 2700 K → Tall cupboard** to use **Two carry baskets** or **Dress rail** with any finish. **View inside** opens the cupboard. A chosen interior stays in place as you compare finishes. The basket version keeps the 53″ shirt rail above the worktop. It has 40″ of drop for a garment on a hanger.

Harbour Blue pairs a slate blue Shaker finish with matte black hardware and oak on both worktops. Specify a finish suitable for wet areas. Seal both faces, all edges, tap holes and sink cutouts. Allow for wood movement at fasteners and keep the service cover removable.

#### Fleur in Honey Oak

The [five-page design book](presentation/laundry/Fleur-Honey-Oak.pdf) pairs the closed and open cabinets with garment drops, a dimensioned plan, lighting positions and service locations. Recheck D and I on site before ordering. Download the [offline gallery](presentation/laundry/Fleur-Honey-Oak-Gallery.html) and open the HTML file in a browser to explore 44 views. Choose **Closed**, **Open** or **Full travel** on a cabinet view to compare the same angle.

In the planner, select **Fleur**, set **Fleur finish** to **Honey Oak** and choose **Match all finishes**. This pairs the oak and bronze with linen quartz, travertine-look surrounds, ivory ribs and cream porcelain with cocoa dots.

#### Fleur backsplashes

The [side-by-side comparison](presentation/laundry/Fleur-Backsplash-Pairs.png) shows six pairings. The [backsplash booklet](presentation/laundry/Fleur-Backsplashes.pdf) shows the sink walls on page 1 and the folding walls on page 2. Select a picture for both full elevations. Page 9 locates the tile edges against the existing cabinets, service cover and niche. The panels and glazes are original design studies. Sample real materials under the room lighting before ordering.

In **Finishes · 2700 K**, each wall starts on **Auto** and follows the cabinet palette. Use **Counter backsplash** or **Sink surround** to retain a particular treatment when switching cabinets. **View counter** and **View sink** open close-ups. **Match all finishes** puts both selectors back on Auto and restores the coordinated floor. You can also select plain Shoji White on either wall or the earlier floral wallpaper in the sink alcove. Turn on **Show shirts on the rail** to see the wall with laundry hanging.

| Pairing | Folding counter on H | Sink wall on D |
| --- | --- | --- |
| Blue Mist | Vertical blue tile with a 6″ Delft-style border | Peony and bird porcelain mural, glazed recess |
| Laurel | 2½ × 10″ celadon herringbone | Lemon branches above a 14¼″ herringbone base |
| Honey Oak | Travertine-look slab, bronze strip and ivory flutes | Matching slab on three sides, bronze flutes in the niche |
| Inkwell | Marine fan tile over a marble-look slab | Fan tile behind the shelves and in a nickel-edged arch |
| Wild Fig | Blush pickets with copper edges | Magnolia mural, rose pickets on the sides and in the recess |
| Harbour Blue | Travertine-look slab, black trim and ivory flutes | Matching slab and blue flutes in the niche |
| Inkwell + Delft | Blue Mist finishes, navy joinery and nickel | Blue Mist mural with the original blue waterjet floor |

The 69″ worktop retains its matching lip and 20″ lift-off utility cover. The tile stops below the concealed light. The end return follows the 33½″ worktop depth. At the sink, the tile comes down to the deck on all three sides and runs 23¾″ along each return. The arch in Inkwell is a surface inlay beside the existing 23 × 42″ opening. Check the build-up, changes of plane, shelf joints, fixture locations and valve access on site.

#### Fleur finishes and lighting

The [earlier finish booklet](presentation/laundry/Fleur-Finishes.pdf) shows both walls in each palette, a second comparison with the same waterjet tile and a reflected ceiling plan. All five keep the same joinery, door, niche, appliances and room dimensions. Walls are matte, the ceiling is flat and trim is satin in the planner’s Sherwin-Williams Shoji White SW 7042.

Use **Fleur finish** to compare palettes without moving the camera, including when all cabinets are open. **Finishes · 2700 K** lets you keep the blue waterjet floor across palettes, restore the original floral wallcovering or adjust the lights. These settings save with the layout.

| Palette | Cabinet finish | Metal | Worktop | Large-format porcelain |
| --- | --- | --- | --- | --- |
| Blue Mist | Powder blue and soft white | Champagne brass | Pearl | 24″ blue waterjet print |
| Laurel | Laurel green | Aged brass | Warm ivory | 24″ sage and ivory checks |
| Honey Oak | Oak veneer | Dark bronze | Linen | 24″ octagons with cocoa dots |
| Inkwell | Ink blue | Satin nickel | Snow | 24″ indigo compass stars |
| Wild Fig | Mulberry | Brushed copper | Blush | 24 × 48″ rose and plum terrazzo |
| Harbour Blue | Slate blue | Matte black | Sealed oak | 24″ blue-grey medallions on ivory |

Use five diffused 3″ recessed lights at a fixed 2700 K, 850 delivered lumens each, 90° beam and CRI 95 or higher. The two task pairs sit forward of the drying rails, between the user and the hanging clothes. Aim all lights straight down. Check joists, utilities, mounting depth, local requirements, fixture ratings and dimmer compatibility on site.

| Centre | Offset from side wall | Offset along wall | Starting dimmer |
| --- | --- | --- | --- |
| A · entry | 47″ from H | 18″ from I | Entry 60% |
| H1, H2 · folding | 27″ from H | 52″ and 87″ from I | Task 100% |
| D1, D2 · sink | 22″ from D | 14″ and 43″ from E | Task 100% |

The readout averages direct light over an 11 × 21 grid on each work surface and the aisle floor, assuming cosine-squared intensity and linear dimming. The starting estimates are 429 lx at the folding counter, 398 lx across the sink deck and 216 lx on the aisle floor. One light centred over D instead of the pair gave about 243 lx on that deck. The figures exclude bounced light, obstructions, garments and accent lights. Verify with the selected fixture’s photometric file. Rendered colors are illustrative. Check physical finish samples under the chosen lamp.

#### Finished room options

Open **Compare** (**5 designs** from the original room) to compare [the original Fleur concept](presentation/laundry/Fleur.pdf) and the [first four proposals](presentation/laundry/Laundry-Designs.pdf) or start the planner at `#designs`. Select a design and switch between **Counter & pair**, **Sink alcove**, **Ironing board** and **Overhead**. Use **Open board** or **Stow board** to try both positions. The design selector lets you compare the same view and return to **Original room**. The selected design and board position save with the layout. The original floor preview is kept separately.

| Design | Floor tile | Beside the sink on D | Hanging space on H | Storage at the door |
| --- | --- | --- | --- | --- |
| Tidepool · `#tidepool` | 24 × 24″ teal and gold rings | 23″ double-door cupboard | One 73″ rail | Two pull-out hampers |
| Confetti · `#confetti` | 24 × 48″ terrazzo print | 17″ cabinet with open shelves | One 90″ rail | Three drawers and a hamper |
| Bloom · `#bloom` | 24 × 24″ violet daisies | 14″ slim cupboard | Two 57″ rails | Six drawers |
| Céleste · `#celeste` | Blue and white waterjet scrolls | 24″ open dress bay | One 73″ high rail | Two hampers and two drawers |
| Fleur · `#fleur` | Six palettes including Harbour Blue | Twin hamper drawers | 53″ high rail and an optional 18″ dress rail | 23″ cupboard, 10″ supply pull-out and three drawers |

In **Fleur**, the tall cupboard at the door has folding fronts. The adjacent supply rack slides out 20″ as a single unit. The 69 × 33½″ counter starts at the fixed panel beside the supply rack. The ironing board mounts on that panel. Move the shirts to the dryer end before lowering it, as shown in **Open board**. With **Dress rail** selected the cupboard provides the same 68″ drop as Céleste’s dress bay. Leave its doors open while drying.

Facing D, the 26″ fluted sink sits on the left under the original recess. Shoji White trim outlines the opening. The shelf back and surrounding walls follow the selected finish. Use the high rail for small items clear of the tap. A shallow drawer spans two independent hampers on the right. Each has a 12⅞″ front and 19″ of travel. Allow about 18½″ between the extended pull and the dryer at the tightest point. Stand alongside and shut the drawers before loading the machine. Verify slides, bin sizes, hinge travel and the door swing on site.

#### Backlit mirror on wall E

[Compare the mirror in Wild Fig, Harbour Blue and Honey Oak](presentation/laundry/Laundry-Mirrors.jpg). Choose **Laundry view → Arch mirror** in any of the five designs. Use **LED off** or **LED on** to compare the 2700 K halo, then switch designs or Fleur finishes to compare the rim with the cabinet hardware. The real-time view reflects the opposite end of the room. The original room stays bare. Append `-mirror` to a design or finish link, for example `#tidepool-mirror`, `#fig-mirror` or `#harbour-mirror`.

The 30″ × 66″ arch sits 10″ above the finished floor and projects 1½″. Centre it on the 39″ between the return and the sink counter, leaving 4½″ on each side. **Sizes** lists the mounting heights. Verify backing, concealed power, driver access and the fixture’s suitability beside the sink before ordering.

#### Fleur with all cabinets open

See the [cabinet interiors and aisle dimensions](presentation/laundry/Fleur-Open-Cabinets.pdf). To start with the cabinetry open, append `#fleur-open` to the planner address. From Fleur, choose **Open all**. The **Laundry view** menu offers five views with every compartment open.

| View | What to inspect |
| --- | --- |
| All · machines | The folding cupboard, overhead linen flap, supply rack and drawer stack |
| All · sink | Both basin doors, the shallow drawer and the two hampers |
| All · doorway | The slide-out shelves and staggered drawer boxes from the entrance |
| All · reverse | The gap between the extended drawers and the appliances |
| All · overhead | The open footprint of both cabinet runs |

The first two views look through the opposite wall. Use **Full travel** to extend all three machine-side drawers to 22″ and the utility drawer to 18″. **Stagger** shows 8″, 15″ and 22″ of travel from top to bottom and 10″ for the utility drawer. The supply rack and hamper drawers stay at full extension. The bottom drawer leaves about 16¾″ from its pull to the partition. Close the drawers before walking through.

The same menu has close-ups of individual compartments. The upper door lifts above the hanging rail and two hinged doors expose the sink trap and valves. Use **Close all** to return to the corresponding regular view. Cabinet positions are temporary and close in walk mode. The openings use concept hardware and illustrative contents. Verify real door, hinge, slide, crown and knob clearances on site.

In **Compare**, choose a sample garment or move **Pole to hem** to the measured length on its hanger. Measure from the centre of the pole to the lowest hem. A green result allows a 2″ gap for air. This is a design allowance. The tool checks vertical clearance only. Also check the width of the hanger and skirt, the weight of wet laundry and the reach needed to lift a hook.

The first three proposals have 29¾″ of drop, with 27¾″ on Bloom’s front pole. Céleste removes the upper cabinets directly above the machines. Its pole sits 17″ off H and 80¼″ above the floor. A 36″ shirt leaves 4″ above the worktop. If that pole is out of reach, a 78¼″ installation still leaves 2″ for a 36″ shirt. Slide garments right before lowering the board.

Céleste trades the broom cupboard for an open bay beside the sink. The 18″ pole runs front to back at 72½″ above the floor. A removable tray at 4½″ gives 68″ of drop, with 22½″ of clear width between side panels. The floor and niche pattern is a procedural interpretation of the supplied Roberto Waterjet photo. The illustrative 16″ repeat does not specify a sheet size. Check the physical sample, layout, floor suitability and wet slip resistance before ordering.

In the first four designs, the existing 103″ wall H takes a 102 × 33½″ worktop and the board folds up on I beside the switch. All five worktops sit 40¼″ high. Facing H, the washer and dryer sit at the right end, with centres 59¼″ and 87¼″ from the door wall. The model leaves 1″ above and between the 27″ machines and at each outer side. The glass doors project 2″ beyond the worktop. The aisle at the washer measures 37″. The 39 × 14″ board has a working height of about 42″. Move hangers to the right before opening the board.

On D, the basin sits under the existing niche and over the existing drain. Its 23¾″ deep counter fits inside the 24½″ step. The tall cabinets stop ½″ below the ceiling, with a scribed trim piece in Fleur. The door, wall lengths, shower, alcove, service points and other rooms keep their original locations. **Hookups on H** hides the machines, board and counter to inspect the services.

These are concept dimensions based on the planner’s appliance and niche estimates. Check clearances in the appliance manuals, vent and hose routing, the lift-off service cover, worktop support across the machines, rail load ratings and hinge backing before fabrication. Confirm finished-floor levels, ironing height and a safe iron outlet location on site. Tile patterns are illustrative designs.

#### Existing room

**Sizes → Laundry A–I** compares the photographed sketch with the built polygon. The plan keeps the hall, furnace partition and the four controlling wall lengths fixed. The 30″ door opens into the laundry. The ceiling is 84¾″ across the room.

| Finished face | Sketch | Model |
| --- | ---: | ---: |
| A · hinge side | 5½″ | 5½″ |
| B · partition | 71¼″ | 71¼″ |
| C · bathroom step | 24½″ | 24½″ |
| D · niche and sink plumbing | 55½″ | 56¼″ |
| E · plain end wall | 62¾″ | 62¾″ |
| F · end return | 24½″ | 24½″ |
| G · setback | 34¼″ | 34¼″ |
| H · appliance wall | 103″ | 103″ |
| I · latch side | 36½″ | 37″ |

The horizontal runs differ by ¾″ and the vertical runs by ½″ on the sketch. The model absorbs those differences at D and I. The niche is on the right-hand wall D as you enter the laundry. Wall E is plain in the original room and carries the mirror in each fitted design. The niche is 11¼″ deep. Facing D, the drain centre is 15¼″ from the corner with E and 14″ above the floor. The model assumes a tiled projection behind the niche because its depth exceeds the estimated 7″ partition. The shower pan and sliding glass retain their previous dimensions. On H the 12″ water box starts 43″ from the door end and the dryer outlet is 27″ from the far end. The vent centre is about 9″ up. The niche opening, appliance sizes and positions, unmarked service locations, light placement, casing and other details are photo estimates. Verify them on site before ordering or building.

Append `#laundry`, `#corner`, `#niche`, `#connections`, `#laundry-sizes`, `#wet`, `#alcove` or `#sizes` to the page address to start on the corresponding view. The room menu also opens the bedroom layouts, furniture editor and both cinema sectionals.

### Rendering

Choose **Design → Lighting → Display quality**. Start with **Balanced** on a PC with integrated graphics. This is the default for a new desktop browser. Touch devices start in **Standard**. The browser remembers each choice separately from your room layout and keeps existing preferences.

| Mode | Detail when you stop moving | Desktop limit | Touch limit |
| --- | --- | ---: | ---: |
| Standard | Textured surfaces, contact shadows and optional glow | 1.35 MP | 1.10 MP |
| Balanced | Adds soft cast shadows and edge smoothing | 2.07 MP | 1.37 MP |
| High | Finer shadows, higher mirror resolution and reflections on polished surfaces | 3.20 MP | 1.75 MP |

All three modes share the same room, fixtures and materials. Orbit, Walk and dragging use a lighter pass with a ceiling of 600,000 pixels on desktop and 380,000 on touch. The planner reduces resolution further on slow frames and refines the view after movement stops. Controls and plan measurements stay at display resolution.

Balanced and High reuse a single overhead shadow map as you move the camera. High traces short reflections from the visible room and approximates light from outside the frame. The arched laundry mirror has its own perspective view in all three modes.

For detailed stills on a slower PC, keep the live view on Balanced and choose **Photo → Capture settings → High quality**. The shutter renders at your selected size, up to 4096 pixels on the long edge, without changing your live quality preference.

## Cinema dimensions

In **Cinema → Plan**, the dimensions beside the alcove show both straight returns. Pinch to zoom in on small screens. **All rooms → Plan** shows the bedroom and fireplace sharing the same north wall line. The model uses the measured 131″ fireplace wall to locate the bedroom’s north wall and window. The bedroom’s 149″ clear width is an estimate.

Opening or importing an older layout with the draft 163″ and 147″ wall positions repairs the alcove automatically. Those positions could leave a 1″ left return and put a wall through the bed. The planner moves affected pieces back inside, keeping the bed, rug and bedside furniture together where space permits. Other custom room sizes and saved finishes are retained. **Sizes → Cinema & rooms** compares the current geometry with the site measurements.

The straight walls before the two angled corners each measure **31¾″**. The fireplace return starts 131″ from the stairs and the exterior return starts 130″ from the stairs. The ends of those straight walls are at 162¾″ and 161¾″ respectively. At 45° the two remaining cuts take 22¼″ and 23¼″ off the 129″ opening. The resulting flat TV wall is **83½″** across, centred 137″ from the fireplace wall. The earlier design review documents show the previous estimate.

| Element | Value | Source |
| --- | --- | --- |
| Fireplace wall → exterior wall | 228″ (19′-0″) | tape measure |
| Staircase wall → TV wall | 185″ (15′-5″) | tape measure |
| Ceiling | 108″ (9′) | owner |
| TV alcove (bay) | 10′-9″ (129″) wide at the opening, 83½″ flat TV wall with 45° corners, 4′-7″ (55″) deep; its notch on the exterior side is 10′-10″ from the stair-side line, with a 2′-2″ jog to the exterior wall | tape measure, plan, photos |
| Alcove bulkhead | follows the bay outline, 12″ deep, underside 7′-8″ | estimated from photos |
| Fireplace wall | 10′-11″ (131″) long: on this side of the alcove the north wall sits 1″ further back than at the notch | tape measure |
| Fireplace nook | 3′-9″ (45″) deep, from the fireplace wall to the corner of the wall facing the stairs | tape measure |
| Fireplace-side bulkhead | over the W200 beam, from the fireplace wall to the alcove's west return (73″), and out over the stair landing; underside 7′-10″ | photos |
| Steel beam bump | 18″ wide and 12″ deep on the north wall of the fireplace pocket: its face is 9′-11″ from the pocket's south wall; beam line 33″ from the fireplace wall | tape measure, plan, photos |
| Stairs | U-shaped: the lower flight (40″ wide) rises along the staircase wall to an intermediate floor (landing) at the 10th step, then 5 more steps rise back west over the hallway closet to the main floor (the 5th is the main floor), 15 risers in all; bottom step 3′-11″ from the wall in front; tip of the stairs 11′-6″ from the exterior wall; open on the far side with a railing over the hallway | tape measure, photos |
| Wall facing the TV (stairs' room side) | solid floor to ceiling for 91″ from the exterior-wall corner (pink); the panel under the stairs meets the floor 128″ from the corner (blue) and is 31″ high where the solid wall ends (orange); open with a railing above the panel | tape measure |
| Wall the stairs face (west side of the landing and hallway) | solid for 4′-4″ from its corner with the main room, then a 5′-9″ opening through to the rest of the basement; the passage continues into the hall | tape measure |
| Stair slope | set by that 31″ panel height: about 9¼″ tread run with 8⅛″ risers (122″ floor to floor over 15 risers) | from the tape numbers |
| Landing and upper flight | the landing spans both flights at the east end (81″ up); the upper flight is 3′-6″ wide, beside the lower one behind a 4″ pony wall, and arrives at the main floor right over the hallway's closet wall | owner, main-floor plan, photos |
| Stair sides | the upper flight's open side is a stained cut stringer, its saw-tooth under the treads, crossing the pony-wall cap in an X as seen from the room; stained skirt boards follow the nosing line along the walls of both flights | photos |
| Landing and main floor | 24″ × 12″ striated porcelain, the long side parallel to the stair nosings, in a ⅓ running bond with thin taupe grout; stained nosings at the top of each flight; white baseboards round the landing and along the main floor; the stairwell is lit from upstairs (follows the pot-light dimmer) | owner's photos |
| Railings and posts | the hallway-side railing ends at a tall post where the pony wall starts; the pony wall rises with the lower flight to rail height, capped by the handrail, and you see the upper flight over it; a tall newel at the landing; the upper flight's open side has balusters, a handrail and a post on the main floor | photos |
| Hallway behind the stairs | 93″ wide along its far wall, with a door (red) and 86″ along its east wall from the stairs, with the closet door's opening starting 2′-4″ from the far wall (green); open to the stairs under a railing | tape measure |
| Fireplace + 2 windows | 52″ linear fireplace, two 42″ × 10″ reeded transoms above (openings already cut) | photos |

Your tape measurements are sliders under **Room › Measured**. The plan and its measurement list follow the model as you edit. You can also change the estimated values in this tab.

## Using it

- **◎ Tune** (`T`): the Cinema tuning studio, see [below](#cinema-tuning--tune-or-t).
- **3D / Plan / Walk** (keys `1` `2` `3`): orbit the dollhouse, read a dimensioned plan, or walk at eye height (`W A S D` or arrows, drag to look, hold ▲ on touch screens).
- **Camera presets**: Overview, From sofa, TV wall, Fireplace, From stairs.
- **Select and move**: click a piece, drag it on the floor (snaps to ½″, and flush to a wall within 3″), drag the knob on its ring to turn it. `Q` / `E` rotate 15° (Shift: 45°), `R` turns 90° clockwise, arrows nudge 1″ (Shift: 6″), `Del` removes, `Ctrl+D` duplicates, `Ctrl+Z` undoes. See [Editing](#editing-select-move-turn).
- **TV**: click it to change size (65″–98″), mount height and offset. The details panel reports eye-to-screen distance, the field of view the picture fills (SMPTE 30° / THX 36° references), whether it fits the 84″ alcove wall, neck tilt, and whether it clears the soundbar.
- **Measure** (`M`): click two points. In Plan view points are taken on the floor.
- **Lighting**: Bright, Evening, Movie and Fireside scenes, plus dimmers for the pot lights and the 2700K LED channels, TV, flame and lamps.
- **Finishes**: wall paint, alcove accent colour, floor (default **Kairos laminate · Sutton**, the 19 cm / 7.5″ water-resistant laminate on site; a layout still on the old dark-walnut default moves to it once), slat wood, slats on the fireplace wall and/or behind the TV. Walls, ceiling and baseboards default to **Sherwin-Williams Shoji White (SW 7042)**: matte walls, flat ceiling, satin baseboards (the wall swatch shows SW 7042's published RGB, 230 / 223 / 204).
- **Baseboards**: Metrie 8095D colonial, 23/32″ × 4-3/4″ primed MDF, traced from its profile (flat face, step, cove, rounded bead) and run along every wall, painted to match the walls in satin. They wrap the outside corners (the steel-beam bump), stop at the door casings and the open passage, run along the wall facing the TV and the panels under the stairs, and are left off slat walls. **Finishes › Baseboards** turns them off.
- **Layout code**: copy the whole design as text to keep versions, paste one back to restore it. The latest layout is also saved in the browser.
- **Hide menus** (`H`): hides every bar and panel so a phone shows only the 3D room. In this mode touches only move the camera (one finger turns, two fingers zoom and pan), so furniture can't be bumped by accident. Tap **Show menus** (or press `H` or `Esc`) to bring them back.

## Photo mode

**◉ Photo** in the top bar (or `P`) turns the screen into a camera for good snapshots, on a phone too, to keep or to send to another app for rendering.

- **Lenses in real focal lengths**: 16, 20, 24, 28, 35 and 50 mm, full-frame equivalent and matched on the diagonal like a phone camera, so a 24 mm shot here frames like 24 mm in a render app. Interiors are usually shot at 16–24 mm.
- **Framing**: 4:3, 3:2, 16:9, 1:1, 4:5 or 9:16, a thirds grid, and everything outside the frame dimmed. The label in the corner shows the lens and aspect.
- **Straight verticals** (⊥ Level, on by default): the camera stays level and the lens shifts instead of tilting, so walls stay upright, the look of architectural photography. Views steeper than 35° (aerials) tilt freely, and the label says *aerial tilt*.
- **Live camera moves, like a camera app**:

  | | 3D | Walk |
  | --- | --- | --- |
  | One finger / drag | orbit | look around |
  | Two fingers / right-drag | pan | move (up = forward, sideways = step aside) |
  | Pinch / trackpad pinch | move in and out (camera and aim point travel together, so you can push past it) | walk forward and back |
  | Hold ▲ ▼ / mouse wheel | move in and out | walk forward and back (also W A S D) |
  | Lens chips / Alt + wheel | focal length: chips 16–50 mm; Alt + wheel anywhere from 12 to 85 mm | the same |

  The frame label shows the focal length live.
- **Walk** at a seated (3′-6″), eye (5′-0″) or high (6′-0″) camera height.
- **Viewpoints**: the camera presets plus your own saved shots (**＋ Save this view**), which keep their lens, aspect and position and travel with the layout code.
- **Light**: exposure (±2 EV; double-tap to reset) and the lighting scene.
- Press **Shutter** or `Space` to save a JPEG or PNG at 2K, 3K or 4K on the long edge. The photo excludes labels and outlines. High quality is enabled by default for photos.
- **After the shot**: **Share to an app…** (the phone's share sheet: a render or AI app, Photos, Messages), **Download**, **Copy**, and for render apps: **Scene + camera (.glb)**, the whole room and furniture in metres with a glTF camera that matches the shot (Blender, D5, SketchUp, Twinmotion open it with the same framing), and **Camera data** (position, look-at, focal length, sensor, field of view, aspect and the lens shift to set when straight verticals is on).
- `Esc` or ✕ leaves photo mode; editing is off while it's open, so taps only move the camera.

## Editing: select, move, turn

The same gestures work with a finger or a mouse, in 3D and in Plan.

- **Tap (or click) a piece to select it**: it gets an outline, a facing arrow, a **turning ring** on the floor and a small toolbar floating just above it (below it when there's no room above): **Turn 90°**, **Face the TV** (seats), **Copy**, **Delete** and **Edit**. The toolbar never covers the piece or its ring, and follows it as you orbit. Tap empty floor (or press `Esc`) to deselect.
- **Drag a selected piece to move it.** With a mouse any piece drags straight away. On a touch screen, dragging a piece that isn't selected moves the camera instead, so one finger can orbit without bumping furniture; **press and hold** a piece to pick it up at once (a ring fills under your finger, the phone buzzes, the piece lifts).
- **Live distances**: while a piece moves or turns, dashed lines show the gap from each side to the nearest wall or obstacle. Within 3″ of a wall a square-on piece **snaps flush** (the tag turns green and reads *flush*, the phone ticks).
- **Turn by dragging the knob** on the ring: 15° steps with the angle shown next to your finger, a tick at every right angle. Next to a wall the piece steps out just enough to clear it, and back again when it's square.
- **Undo is always one tap away**: Delete and Copy leave an **Undo** button at the bottom for a few seconds; `Ctrl+Z` and the Undo button in the top bar undo moves and turns too.
- **Edit** opens the detail sheet: tabs that appear only when the piece has them (**Colour**, **Fabric** or **Finish**, **Style**, **Layout**, **Size**) and the finer moves the toolbar doesn't carry (15° left / right, **Face fire**, **Add on it** for rugs, **3D file**; Up / Down / Slide for wall pieces). **Done** closes it and keeps the piece selected. Tap a tab again, or touch the room, to fold it to a slim strip; swipe the grip to resize or close it. On a phone the room shifts up so it stays in view above the sheet, and the camera glides to the piece if the sheet would hide it.
- **Hold the floor** to open **Add here**: the piece lands on that spot, seats turn to face the TV, and if it's too big for the spot it goes to the nearest place it fits.
- **Hold a wall** to open **Hang on this wall**: frames, a gallery wall, mirrors, shelves, sconces and acoustic panels land flat on that wall at the height you held.
- **Walls are solid**: dragging, nudging, turning, copying and adding all keep a piece's footprint on the floor and clear of the stairs and the steel-beam bump. A drag into a wall stops at the wall and slides along it. Turning next to a wall shifts the piece out a little, or says there's no room. A piece that already overlaps a wall (an old layout) can be dragged free but never further in.

## Cinema tuning (◎ Tune, or `T`)

An acoustic model of this basement that answers the questions a homeowner actually has: *how will it sound, what should I do first, what will it cost, and what do I buy?* The engineering behind it (wave-equation bass model, room EQ, waterfall, decay, room modes, energy-time charts, RT60 tables) is one switch away under **Pro detail**. It opens beside the room (below it on a phone), draws its results in the room, and re-analyses every change.

**Summary** gives one line on what's wrong, a score today and with the plan (out of 100), and five qualities anyone can judge by ear. Each one has a verdict (Poor / Fair / Good / Excellent), a meter (● today, ○ with the plan) and a sentence about what you'd hear, written to match the verdict:
- **Bass at every seat**: does everyone on the sofa get the same bass? e.g. *"Seat 4 gets 9 dB less bass than the rest of the sofa around 45 Hz (F1: the lowest bass-guitar and synth notes)."*
- **Tight, clean bass**: punchy, or boomy and one-note? Peaks, notes that ring on, and nulls that EQ can't fill.
- **Clear dialogue**: early echoes off the walls and ceiling at every seat, and the echo time.
- **Surround immersion**: how many speakers sit at Dolby's angles, and why the others can't.
- **Keeps the movie downstairs**: the open stairwell, and what a door does.

It also lists what the analysis assumes (for example, where a sub is assumed when none is placed yet) and lets you choose the listening level: **Cinema loud** (reference), **Loud** or **Comfortable**.

**Hear the difference** plays a bass line with drums, a movie rumble or a slow sweep through the room model at any seat. You can A/B **Today**, **With the plan** and an **Ideal room**, each level-matched as after calibration, so what changes is the evenness, the boom and the ringing, not the volume. During the sweep the floor map follows the note. Use headphones or a good speaker.

**Plan** lists the steps in order of what helps most. They are tried one after another on a copy of your room, so the effects add up as shown. Each step has why it helps, which qualities move (e.g. *Bass at every seat Fair → Excellent*), the score before and after, a typical cost and the time it takes. Steps include:
- the best one or two subwoofer spots, with their gain, delay and polarity;
- room EQ;
- sliding the sofa out of a null;
- bass traps;
- one package of dialogue treatment: side-wall panels sized to cover every seat, a ceiling cloud where the front speakers' ceiling bounce lands, and thick panels behind the sofa. Early bounces add up, so treating one of several barely helps;
- a rug;
- a speaker layout that fits;
- a door at the stairs.

**Do it** applies one step, **Apply the whole plan** applies them all in one undoable step, and the subwoofer step can be previewed first.

**Bass**:
- every seat's verdict and its biggest problem (*thin around 45 Hz*, *boomy around 58 Hz*);
- a floor map of **where in the room the bass is good**, or **one note at a time** with note names and what lives there (explosions, a bass guitar's low E, kick drums);
- subwoofer options as cards with the recommended one first, each with a preview, and a search of every spot for 1–4 subs;
- **how much subwoofer you need** for your listening level: one or two of three classes, with whether each is enough for the bass peaks and the deepest rumble at your seat, and a typical price.

**Dialogue**:
- where the panels go, wall by wall: how many, how wide a zone and how high, covering the bounces for every seat on the sofa, with one button to hang them;
- the bounces drawn in the room (red: too loud);
- the mirror trick to confirm it on site;
- echo time for bass, voices and treble in plain words, plus treatment switches and the door.

**Speakers**:
- layouts from 2.1 to 9.1.6 as cards, saying what each adds and whether it fits this room;
- where every speaker goes and whether it meets Dolby's angle;
- **what to buy**: the sensitivity each group of speakers needs at 100 W and 200 W for your listening level, in plain words ("most bookshelf and in-wall speakers").

The chosen layout is also the **speaker pre-wire plan** (Room tab › Overlays).

**Report**:
- a **shopping list** with specs and typical prices: subwoofers, speakers, receiver, treatment, door, and a measurement microphone;
- a downloadable one-page report for your installer, with the qualities, the plan, the shopping list, the charts and the installer settings (sub positions and DSP, room EQ, each speaker's distance, delay and trim);
- the same as text.

**How the bass is modelled.** Below ~200 Hz a room is a set of standing waves, so the planner solves the actual floor plan rather than assuming a box:
- The floor (room, TV alcove, fireplace lounge, pilaster, stairs, hall and the passage to the rest of the basement) is cut into 5″ cells. Its modes are solved from the wave equation (shift-invert Lanczos), and the flat 9′ ceiling adds the vertical modes.
- Each mode is damped by what its pressure meets: drywall, floor, the openings, the seats, and any traps or panels. So a corner trap works on almost every mode, as in a real room.
- Seat responses, maps, impulse responses and what you hear all come from the same modal sum, including each sub's roll-off, the crossover, DSP and EQ.
- Checked against a plain rectangle: the first 40 modes land within 0.4 % of the exact values.

It is a model, not a measurement. Walls are treated as rigid with an absorption-based loss, furniture doesn't block bass, and absorption figures and prices are typical. Scores use targets common in professional home-cinema design, in the spirit of the CEDIA/CTA RP22 levels, but are not a certification. Confirm with a measurement microphone; the EQ and DSP workflow is the same.

## Wayfair Tremee U-sectional

**U-sectional · Tremee** models the Latitude Run *Tremee U Shaped Sectional Sofa Sleeper Sofa Couch With Storage* from Wayfair, built to the listing's dimension sheet:

| Part | Size | Check |
| --- | --- | --- |
| Overall | 134.2″ W × 79.6″ D × 33.9″ H | 5 × 24.8″ seats + 2 × 5.1″ arms = 134.2″ |
| Seat module | 24.8″ W × 30″ D, seat 17.7″ high, 18.9″ usable depth | 54.8″ chaise − 24.8″ ottoman = 30″ |
| Back cushion | 18.1″ tall, top at 33.9″ | back frame + cushion = 30 − 18.9 = 11.1″, so the 43.7″ label = 54.8 − 11.1 |
| Arm | 5.1″ wide × 27.2″ high, full depth | |
| Ottoman (×3) | 24.8″ square × 17.7″ high | the spec table says 25.6″; the drawing's 24.8″ is the one that adds up |
| Back cushions | 6: one per seat, plus one standing along the corner seat's side against the arm, so that end is a corner (left as pictured; **Layout › Side back cushion** moves it right or removes it) | listing photos |
| In the box | 10 packages: 5 seats, 3 ottomans, 2 arms | |

The 79.6″ depth is the drawing's layout: a long chaise (seat + two ottomans) on one end and a single chaise on the other. The listing photo instead shows a chaise at each end and the third ottoman loose in front (93.5″ deep with a 14″ gap).

- **Fabric** offers the four Wayfair options: Green Corduroy, Grey Polyester, Grey Velvet and Light Corduroy (the listing cuts the fourth name off at "Ligh…"), in a new **Jumbo corduroy** cover, plus every other cover in the planner.
- **Configurations** (one tap, in Layout): **1 · U + loose ottoman** (listing photo), **2 · Long chaise, left**: the loose ottoman joins the end of the left chaise (134″ × 80″, the dimension sheet), **3 · Long chaise, right** (mirrored) and **Sleeper**. Left and right are as you face the sofa.
- **Layout**: 3–7 seats; chaises at both ends (U), *Long left + right* (as dimensioned), *Left + long right*, left, right or none; the loose ottoman in front or put away; arms or armless; the listing photo's throw pillows on or off; and **Sleeper (bed)** mode, which pulls the ottomans in front of the middle seats into one bed deck. A badge says whether the layout uses only what's in the box (5 seats, 3 ottomans).
- **Style**: *Tremee, as sold* or *Cloud pillow-back* (overstuffed cushions, lower back).
- The price is an indicative range, not Wayfair's.

### Download a 3D file

Any piece can be downloaded as a **.glb** (binary glTF) with its current fabric, colour and layout: **3D file** in the Edit sheet, or **3D file (.glb)** in the details panel. Files are in metres, Y up, front facing +Z, and open in Blender, SketchUp (glTF importer), Windows 3D Viewer, Android Scene Viewer and most web viewers. Corduroy ribs come through as a colour texture; glTF has no bump maps.

Ready-made files in [`models/`](models/):

- `tremee-u-sectional-green-corduroy.glb`: as in the listing photo (U with the loose ottoman), 134.2″ × 93.5″ × 33.9″
- `tremee-u-sectional-as-dimensioned.glb`: as in the dimension drawing (long left chaise), 134.2″ × 79.5″ × 33.9″

## Must Société Pretty sectional

**Pretty sectional · Must** models the Must Société *Pretty – Fabric Modular Sectional Sofa* (SKU 906121): a low corner L in a textured bouclé, with open, fully rounded ends and lumbar pillows against low, thick backs.

| Part | Size | Source |
| --- | --- | --- |
| Overall | 127″ W × 93″ D × 26″ H | product page |
| Seat | 14″ high, 20″ deep | product page |
| Modules | 30″ deep with a 10″ back (leaving the 20″ seat); long run = 30″ corner + 30″ middle + 67″ end; short run = 30″ corner + 63″ end | read from the photo to fit the totals |
| Open ends | the back stops 28″ short of each end; the seat finishes in a half-round | photo |

- **Fabric**: the four colours on the product page (Light grey, Taupe, Light blue, Green) are listed first, plus every other cover.
- **Layout**: 0–3 middle modules (the listing has 1), the short end on the left as pictured or on the right, lumbar pillows on or off.
- Price shown is the listed $3,796 (or $3,036.80 on the Black Friday sale), scaled for extra middles; lead time is a guess.
- Ready-made 3D file: [`models/pretty-sectional-green.glb`](models/pretty-sectional-green.glb), 127″ × 93″ × 26″.

## Povison Aether TV stand

**TV stand · Aether** models the Povison *Aether 78.74″ Mid-Century Modern TV Stand* with its integrated LED, in both colourways: **Walnut & Black** (walnut body, black sintered-stone top) and **Cream**. Pick the colour under **Style**, or with the swatches on its card in **Add here**.

- 78.74″ W × 15.75″ D × 15.95″ H (product page), modelled from the photos: a recessed base, a body with rounded front corners and four fronts, a set-back reveal under the top and a top slab slightly proud of the body.
- The LED under the top glows with the **LED channels** dimmer, so it follows every lighting scene (Movie dims it, Evening brings it up) and blooms in high quality.
- Indicative price: C$2,149 walnut & black, C$1,999 cream (C$1,599 on sale); ships in 48 hours. The cream finish bounces more light at the screen, which the **Screen contrast** score reflects.
- Ready-made 3D files: [`models/aether-tv-stand-walnut.glb`](models/aether-tv-stand-walnut.glb), [`models/aether-tv-stand-cream.glb`](models/aether-tv-stand-cream.glb).

**The soundbar, across the board**: every TV stand (the media console in all its styles, and the Aether) carries the 40″ soundbar on its own top, and the TV's details panel checks the clearance from the bottom of the TV to the top of the soundbar using that stand's real height (the Aether: 15.95″ + 2.6″ soundbar; a 75″ TV centred at 44″ clears it by 7″).

## Tanguay Series 468 TV console

**TV stand · Series 468** (Tanguay, *Meuble audio vidéo série 468*, $1,039.99 CAD) is in the Furnish catalogue and in **Add here**. Added from the catalogue, a TV stand now lands centred under the TV against the TV wall. It carries the soundbar like every TV stand, and the TV panel checks the soundbar clears the screen.

- **Published by Tanguay, modelled exactly:** 78¾″ W × 17¾″ D × 21¼″ H (unpacked); MDF with walnut finish; black body; black metal legs.
- **Measured from the product photos against those dimensions** (Tanguay publishes nothing more, and no other retailer lists this design):
  - about 6¼″ of clear leg under a 15″ cabinet;
  - rounded ends, about a 5″ radius;
  - a walnut top set inside a ½″ black rim;
  - fronts left to right: black end, black door (about 19¾″), two equal walnut drawers (about 26¼″ wide), black door, black end;
  - a V-notch pull on the lower drawer only, and no visible hardware on the doors or the upper drawer;
  - four tapered black legs at the ends, each fixed by a plate up the cabinet.
- **Not modelled:** the interior behind the doors, which isn't shown anywhere.
- **With the 85″ TV of the recommended design at a 46″ centre:** the soundbar sits about 1¼″ under the screen, and the TV panel asks for a 46½″ centre. At 48″ it clears by 3½″.

## Wall décor

Six wall pieces, under **Furnish** or by holding a wall (or the floor: they go on the nearest wall):

| Piece | Styles | Options |
| --- | --- | --- |
| Picture frame | wood, thin metal, floating, gallery canvas | six artworks (warm abstract, dusk landscape, botanical, film poster, B&W photograph, line drawing), white mat or none, any size |
| Gallery wall | wood or black metal frames | 3, 5 or 6 (grid) frames, mixed or matching art |
| Mirror | round, arch, rectangle | brass, black or nickel; size |
| Wall shelf | styled floating shelf, picture ledge with leaning frames | wood, length |
| Wall sconce | opal globe, swing-arm, up/down cylinder | metal; it lights up with the lamps |
| Acoustic panel | fabric (any cover and colour) or wood slats on felt | size; counts towards the acoustics score |

- Wall pieces hang flat on the wall, facing the room, and on the face of the slats where a wall has them. Their centre height is in **Size** (57″ is gallery eye level: the **57″ eye** button).
- **Drag it** (or hold and drag on a touch screen) to slide it along the wall and up or down, or across to another wall. In the Edit sheet, **Up / Down** move it 2″ and **Slide** moves it 4″ along the wall; arrow keys do the same on a keyboard.
- They stay inside the wall, under the ceiling or bulkhead, and step aside so they never cover the fireplace, the windows above it or the TV.
- Art is drawn by the planner (no images to download), so it works offline once loaded.

## Furniture style study (phase two)

The **Style** tab dresses the whole room in one of six curated furniture sets and helps you pick the best one:

| Set | Character |
| --- | --- |
| Warm Modern | Walnut, soft taupe and ivory bouclé: the original plan |
| Mid-century Modern | Walnut on tapered legs, rust tweed, mustard and teal |
| Japandi | Low modular seating, oatmeal linen, white oak, jute and paper light |
| Industrial Loft | Cognac leather, black steel, reclaimed timber, vintage rug |
| Luxe Lounge | Forest velvet, travertine and brass |
| Performance Theatre | Graphite performance fabric, power-reclining seats, matte black |

- **Real geometry, not just colour**: six sectional styles (track arm, low modular, tufted on tapered legs, slope-arm leather, channel-tufted velvet, power-reclining with headrests), five lounge chairs, five coffee tables, three ottomans, three poufs, six rugs, six media consoles, four side tables, five floor lamps and three plants, in leather, velvet, bouclé, tweed, linen, knit, walnut, oak, travertine, marble and brass.
- **Scores out of 100** on eight criteria: movie comfort, screen contrast, acoustics, durability and care, hangout flexibility, budget, lead time and fit with the room. They are computed from the pieces actually in your layout (cover performance, surface tone and sheen facing the screen, absorption by area, prices, lead times) and weighted by **your priorities** (sliders, or the Balanced / Cinema first / Hangout first / Budget first presets).
- **Compare all six**: a full-screen view with each set rendered from the same camera (fireplace lounge, sofa to screen, sectional or whole room), score bars, indicative budget, longest lead time, strengths and watch-outs, plus your own star rating, notes, a shortlist and a final pick. A scorecard table puts every criterion side by side.
- **Mix and match**: select any piece to change its style, cover, colour, wood, metal or stone on its own; the Style tab then shows "Your mix" with its own score and budget, and *Reset to set* puts it back.
- **Spec sheet**: a furniture schedule (FF&E) for the current layout or any set, with tags, specifications, cover performance, sizes, quantities, indicative CAD prices and lead times; copy it as CSV or print it.

Ratings, notes, the shortlist and your pick are saved in the browser and travel with the layout code; Undo never erases them. Prices are indicative 2026 CAD mid-market ranges, and scores are a planning aid, not lab measurements.

## Design review No. 02 (PDF)

[`presentation/review/`](presentation/review/) holds a 50-page, 17 × 11 in design review of the furniture, finishes and light, rendered from this planner: all seven collections (the six sets plus the recommended **Warm Modern · Cinema Edit**) from the same cameras in five lighting scenes, the fireplace wall with slats across the windows **with and without a stone slab surround**, walnut slats behind the TV, scorecards, budgets, an FF&E schedule, a trade-quote scope and a timeline. A screen edition, a print edition, the recommended scheme as a layout code, and the pipeline that regenerates it (`presentation/review/tools/make-review.sh`).

## Design options

The design review in [`presentation/`](presentation/) is built into the planner:

- **Furnish › Design option**: switch between the **Original plan** and the **Recommended** version (Undo goes back).
- **Finishes › Fireplace wall looks**: five one-click fixes for the "robot face": *Glow band + bench*, *Black frame + ledge*, *Hidden windows + stone*, *Black band + art* and *Linen shade + shelves*.
- **Finishes › Windows above the fireplace**: *As built*, *Slats across + glow band*, *One black frame* (a steel surround and mullion that make the pair read as one window), *Hidden behind slats* (slats and felt close over both), *Black band, wall to wall* or *One linen shade*. The window openings themselves never move; they are already cut.
- **Finishes › Around the fireplace**: a mantel ledge, a full-width floating walnut bench, a picture ledge with art, a stone slab surround, or open shelves either side.
- **TV details**: a 100–120″ drop-down screen in the alcove bulkhead with a ceiling projector; the viewing report switches to the screen when it is down and warns if it is too wide for the alcove.
- **Lighting**: a *Game night* scene, a 6500K bias light behind the TV, stair step lights, and a switch for the two pot lights over the TV.
- **Room › Overlays › Speaker pre-wire plan (5.1.2)**: where to run speaker wire while the ceiling is open, placed from the prime seat.
- New catalogue pieces: pouf and bar cart; the Recommended layout puts a reading lamp in the lounge's south-west corner, out of the path.

## Editing the code

The page is built from small source files:

```
src/styles.css        UI styles
src/body.html         UI markup
src/js/00-core.js     units, default design, room geometry, history
src/js/10-materials.js procedural textures (wood, bouclé, rugs, reeded glass) and finishes
src/js/20-room.js     floor, walls with openings, ceiling, bulkheads, pilaster
src/js/25-fixtures.js stairs, slat walls, fireplace with animated flames, transoms, TV
src/js/30-lights.js   pot lights, LED channels, lighting scenes
src/js/40-furniture.js furniture catalogue and factories (every style variant)
src/js/43-pretty.js    Must Société Pretty sectional (curved modular L)
src/js/44-aether.js    Povison Aether TV stand with integrated LED; soundbar heights for every TV stand
src/js/44-series468.js Tanguay Series 468 TV console (published size, proportions from the photos)
src/js/42-decor.js     wall décor: frames, gallery wall, mirrors, shelves, sconces, acoustic panels, procedural art
src/js/45-styles.js    style sets, upholstery library, prices, lead times, scoring, spec sheet rows
src/js/46-decor-styles.js wall décor variants, prices and default finishes
src/js/46-laundry-*.js   wall datums, hookups and front-loading pair
src/js/47-extra.js    other rooms, furniture and layouts
src/js/47-laundry.js  solid walls, niche, door, finishes and exposed plumbing
src/js/47-laundry-*.js  finishes, worktop, board, hanging rails, clothing, basin, storage and mirror
src/js/47-wet.js      shared partition, bathroom and glass shower
src/js/48-house.js    house shell, door controls and sectionals
src/js/50-view.js     renderer, cameras, presets, walk mode, plan dimensions, viewing maths
src/js/51-quick.js    shared forward lighting and materials
src/js/51-resolve.js  contact shadows, glow, edge smoothing and reflections
src/js/52-render.js   live resolution, shadow cache and still captures
src/js/55-edit.js     picking, dragging, measuring, keyboard
src/js/56-direct.js   direct editing: floating toolbar, turning ring, live wall distances and snap, undo snackbar
src/js/57-collide.js  footprints, walls and obstacles: keeps furniture on the floor and wall pieces on walls
src/js/58-hold.js     press and hold gestures, the Edit sheet, Add here
src/js/59-export.js   download a piece as a .glb 3D file
src/js/60-ui.js       design panel tabs
src/js/62-style-ui.js  Style tab, per-piece style controls, compare view, spec sheet
src/js/63-acoustics.js  acoustics: room grid, wave-equation modes (Lanczos), per-mode damping, transfer functions, filters
src/js/64-bass.js       seats, subwoofer spots, layouts and optimiser, metrics, room EQ, impulse, waterfall, decay, sofa sweep
src/js/65-inspector.js details panel, layout code dialog
src/js/66-room-acoustics.js  RT60, first reflections and panel spots, speaker layouts, headroom
src/js/66-tune-model.js  the customer view: five qualities, findings in words, the cumulative plan, sizing
src/js/67-tune-*.js     the Cinema tuning studio: panel, charts, maps and overlays, Hear the difference, report
src/js/68-photo.js     photo mode: lenses, framing, straight verticals, shutter, share and scene export
src/js/69-*.js        room views and on-screen measurement sheets
src/js/70-main.js     boot and render loop
presentation/         design review: renders, slide sources and a readable README
presentation/review/  design review No. 02: PDFs and the pipeline that renders and composes them
```

The JS files are fragments of one ES module and are concatenated in name order. After editing, rebuild `index.html`:

```
npm ci
npm run build
npm test
```

For the optional browser checks, install Python Playwright and Chromium, then run `python tests/planner.py` for the phone layout and `python tests/graphics.py` for desktop settings, motion, idle rendering and 4K photos. After changing the opening view, run `python tests/planner.py --covers` followed by `npm run build` to refresh both embedded previews.

World units are inches. Plan coordinates: `x` runs from the fireplace wall toward the exterior wall, `y` from the staircase wall toward the TV wall.
