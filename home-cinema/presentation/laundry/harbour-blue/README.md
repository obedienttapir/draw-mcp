# Fleur · Harbour Blue

**HB-01 · 28 December 2026 · Cabinetmaker pricing set**

Open [the review page](index.html) from the project with its adjacent files. It compares the two wall readings and shows both runs open and closed. For the 3D model, open [the planner](../../../index.html#harbour-shop) and use the view buttons in **Sizes → Harbour Blue · cabinet schedule**.

| File | Purpose |
| --- | --- |
| [Drawings and specification](Fleur-Harbour-Blue-Millwork.pdf) | 30 landscape sheets. Print at actual size on 17 × 11″. Page 2 links to each sheet. Use the written dimensions. |
| [Schedules](Fleur-Schedules.xlsx) | Editable Excel workbook. Start with **Site** for measurements, then **Sorter** for the fitted sink run. Enter Canadian unit prices on **Hardware**. |
| [Layered drawings](Fleur-Joinery.dxf) | 17 figures in model space, 1 to 1, in inches. Each has its own origin. Dimensions use lines and text. |
| [Closed assembly](Fleur-Cabinets.step) | 205 solids in 18 groups. Millimetres. H increases along +X, D along −X. Y runs from D to H, Z up. Hide the reference group to isolate the joinery and fittings. |
| [Views](views/) | 27 planner captures reduced to 1920 pixels on the long side. Use the review page to compare the same camera with the cabinetry open and closed. |

## Before cutting

Measure from the finished wall and high point of the finished floor. Facing H, measure right from I. Facing D, measure right from E. Dimensions here are inches. Resolve site conflicts, approve physical finish samples under 2700 K light and obtain signed shop drawings before fabrication.

1. **Wall D and return I.** The model uses 56¼″ and 37″. The tape sketch reads 55½″ and 36½″. Keep the drain at 15¼″ from E, the 29½″ sink cabinet, and ½″ scribes at both ends of D. The sorter case uses the remaining 25¾″ or 25″. The workbook compares widths while keeping the issued schedule intact. Reissue every affected part, slide, pull, plinth, rail, tile and deck dimension together.
2. **Appliance manuals.** The 57″ wide × 39″ high opening assumes two 27″ wide, 38″ high fronts. The model allows an installed depth of 35½″. Confirm the actual cases, leveling range, vent and hoses, service gaps, plug and valve access, extraction and door swings. Never bear the folding top on the appliances.
3. **Wet fittings.** Fit the [DeerValley Perch DV-1K022](https://www.deervalleybath.com/en-ca/products/deervalley-dv-1k022-24-l-x-17-w-ceramic-white-farmhouse-kitchen-sink-single-bowl-with-undermount-reversible-front-apron) flutes out. Dry-fit the [Kingston Brass KS1270AXBS](https://www.kingstonbrass.com/products/kingston-brass-ks1270axbs-matte-black) on the 1¼″ oak. Check the four mounting points, available thread, spray hose and separate sink frame. Template the actual casting, including its shoulders. Do not cut from the CAD proxy.
4. **Operating gear.** Check the folding leaves, flap, guides, slide side spaces, stops and ironing swing with the selected products. Demonstrate a loaded basket past the folding pull. Prove liner removal past the utility drawer. Test one side of the aisle at a time. Obtain support and blocking details from the installer.
5. **Finishes.** Approve satin Harbour Blue on a routed door sample with an Amwell pull. Match the pale rift or quartered white oak on both counters and at the niche. Seal all faces, penetrations and field cuts, then allow movement at the fixings.

The cabinetmaker's proposal should identify all hardware substitutions, rated capacities, shop templates, installation and service access. The workbook's C$309 sink allowance is the sole prefilled price. Other items require quotes. See Q01–Q03 for proposed tolerances, checks and responsibilities.

## Sheet guide

| Sheets | Scope |
| --- | --- |
| A01–A02 | Shell, service points, clearances and operating envelopes |
| H01–H04 | Basket cupboard, supply tower, raised folding counter, drawers, rail and board |
| D01–D04, W01 | Wet run, supported apron, sorter pair, utility drawer and preserved recess |
| C01–C03 | Both oak blanks, removable hatch, faucet centres, sink template and construction |
| F01–F03 | Net finished fronts, handle axes and offsets, fitting counts, cases and runner positions |
| M01–M02, X01–X02 | Finish specifications, splash extents, lights, mirror and site trades |
| S01–S04 | Stock schedule. Add F01 for all 164 finished parts. Allow for saw kerfs, joint deductions, scribes, defects and grain matching. |
| Q01–Q03 | Tolerances, site record, pricing scope, commissioning and product links |

## Check or rebuild this issue

The core planner needs only its existing Node dependencies. From `home-cinema` run `npm ci`, `npm run build` and `npm test`. The following tools are separate from the app. Use Python 3.12 in a virtual environment, Node on PATH and the four regular/bold/italic fonts listed in `publication.py`. Set `NOTO_DIR` to their folder if needed.

```sh
cd presentation/laundry/harbour-blue/tools
python -m pip install -r requirements.txt
python verify.py
python audit.py
```

`model.mjs` reads the planner’s geometry and Harbour finish directly. `joinery.py` lays out the finished stock. `python schedule.py` prints the model, both width cases, materials, hardware, sources and take-off as JSON. The Excel file is a separate, editable issue document. Review and update it with the schedule when issuing a change. `audit.py` compares its saved values with the model and checks PDF links, text placement and gallery assets. It leaves the files unchanged.

To rebuild DXF, STEP, PDF and the offline bundle, run the following in the same folder. These commands replace generated files. Keep the signed or annotated files elsewhere.

```sh
python drawings.py
python solid.py
python publication.py
python audit.py
python package.py /path/to/export
```

The STEP export reopens the saved solids and checks intersections. The DXF export audits the layers and entities. The drawings include nominal profiles and reference objects. Obtain fabricator templates and engineering details separately.

For new images, use a WebGL 2 capable Chromium on PATH with Playwright. Set `HB_RENDER_DIR` to a temporary directory. Run `python capture.py` for all 27 native UHD frames and `python pictures.py` for the 1920-pixel derivatives before regenerating the PDF. The `--proof` switch on `capture.py` is for a separate low-resolution directory. Pass `--originals "$HB_RENDER_DIR"` to `package.py` to include a full-resolution web gallery and a second archive. The main ZIP remains self-contained.
