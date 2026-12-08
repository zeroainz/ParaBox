# ParaBox changelog

[Open the configurator](https://zeroainz.github.io/ParaBox/) · [Illustrated overview](README.md) · [Dimensions and assembly](docs/REFERENCE.md)

## Unreleased

Prepared 8 December 2026. Changes since the original 200 × 150 × 60 mm release. The online examples require this build to be published.

### Adjustable TPU gasket

- **Dimensions → TPU gasket height** sets the printed height before compression. The classic ring starts at **1.40 mm** and accepts **1.20–1.50 mm**. The tapered flat-lid ring starts at **2.15 mm** and accepts **2.05–2.30 mm**.
- Each lid remembers its own value. The preview, dimensional summary, STEP, STL and assembly notes use the chosen height. Changing this setting leaves both rigid shells and the groove unchanged.
- The panel shows the nominal overlap at closure. Check layer rounding in the slicer and try the latches gently. Actual compression and sealing depend on the printed parts.
- Older projects without these fields retain their original ring heights. A custom height uses settings format 14. Save a JSON copy for later editing.

![Default TPU profiles and contact at closure](docs/gallery/seals.svg)

### Cases and interiors

- Free sizing preserves the requested cavity when wall thickness changes. Stackable sizing preserves the printed footprint. Side walls, floor and roofs have separate controls.
- Choose a classic hollow lid or a flat inner face. The flat design has matching raised hinges and a tapered gasket. Each lid remembers its interior clearance.
- Position left and right ribs, front latches and rear hinges independently. Even spacing is automatic, with optional percentage positions.
- Add straight or crossing divider plates, connected drop-in frames or removable trays. Paint and merge cells into L, T, U and stepped shapes. Adjust clear spans by dragging or entering dimensions.
- Automatic tray spacing reduces unused edge space. Matching tapered keys and V grooves locate larger trays across multiple cells.

### Micro 50 stacking

- Choose each printed span from 50 to 500 mm in 50 mm steps. Base and classic lid depths use 10 mm steps from 10 to 200 mm. The starting stackable footprint is 250 × 250 mm including fixed mounts. Check handle projections separately.
- Model several smaller cases on one lid, or a larger case over a supporting row. Inspect opening and release travel in Stack view.
- Replaceable mushroom feet engage with 6 mm of travel. A front spring tab retains the case. Choose installed parts or individual blind insert seats on each base. M3 × 6, M4 × 6 and custom seats are available.
- Try the small [M3](examples/ParaBox-slide-test.zip) or [M4](examples/ParaBox-slide-test-M4.zip) fit sample before printing a full stack.

### Pivots, printing and controls

- Keep the original upright pin or choose a horizontal D section, bevelled pin or glued pair of halves. Matching retainers print separately. Teardrop profiles help horizontal bores print in the supplied part orientations.
- M3 and M4 pivot options adapt the bearing holes and latch geometry. Assembly notes include grip spans and retention details.
- Inspect oriented parts on a selectable print bed. The default usable area is 250 × 250 mm. Hatching marks material outside the bed. Oversize STL exports are blocked until the part fits. STEP remains available.
- Fold settings away with the gears. Change colours from the legend, restore the latest valid design in the tab and save JSON. The wheel changes editable lengths by 0.2 mm within limits. Type finer values directly.
- The illustrated README links to live examples. The app includes updated English, Italian, Russian, German, French and Spanish guides.

### Before reusing earlier prints

- Keep the base, lid and gasket from the same lid style. If you only adjust TPU height, reprint just the ring.
- Micro 50 replaces the earlier experimental interfaces. Rebuild both mating shells, feet and tab as a set. Review converted dimensions and drilling maps. Retired lift-off and adapter layouts require their original revision.
- Pair the new tray pads with their matching floor. Export a matching latch when changing to screw pivots.
- The preview checks geometry. Physical fits, spring life, retention, sealing and load capacity still need testing.

## Original free-size release

The starting case has a 200 × 150 × 60 mm cavity, a 20 mm classic lid and a front folding handle with 18 mm of added finger clearance. It includes configurable hinges and latches, printed pins and retainers, a browser preview, six languages and offline STEP, STL and JSON export. This remains the starting free-size design.
