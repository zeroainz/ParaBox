# [Open the ParaBox 3D configurator →](https://zeroainz.github.io/ParaBox/)

**Design a hinged case around what you carry.** Set the dimensions, shape the compartments and check each part on your print bed. Download ready-oriented STL files or a STEP assembly. Everything runs in your browser, including the 3D model and exports.

[![Open ParaBox. A case with a removable L-shaped tray, a stacking case and a single-cell mini case](docs/gallery/family.jpg)](https://zeroainz.github.io/ParaBox/)

**Try a design**　[50 mm mini](https://zeroainz.github.io/ParaBox/?demo=50) · [Four cases on one lid](https://zeroainz.github.io/ParaBox/?demo=250) · [Shaped trays](https://zeroainz.github.io/ParaBox/?demo=angles) · [Pins and screws](https://zeroainz.github.io/ParaBox/?demo=pins) · [TPU gasket](https://zeroainz.github.io/ParaBox/?demo=seal)

**Guides**　[English](docs/guide-en.md) · [Italiano](docs/guide-it.md) · [Русский](docs/guide-ru.md) · [Deutsch](docs/guide-de.md) · [Français](docs/guide-fr.md) · [Español](docs/guide-es.md)

[What changed](CHANGELOG.md) · [Dimensions and assembly](docs/REFERENCE.md) · [Print examples](examples/) · [Build and publish](docs/DEVELOPMENT.md)

## Which case fits your project?

| Start with | What you control | A good first project |
| --- | --- | --- |
| **Free size** | Set the cavity or work from external dimensions. Adjust the wall, floor and roof separately. | A fitted case for a meter, probes and leads |
| **Stackable** | Choose each outside span independently in 50 mm steps. The lid accepts smaller cases on the same grid. | A large tool case with removable boxes for fittings |
| **Either family** | Choose a deep or flat lid, leave the base empty, add dividers or lift out whole trays. | A parts sorter with a long bay beside small pockets |

### A free-size case with a folding handle

| Ready to carry | Parts separated for assembly |
| --- | --- |
| ![Closed case with front handle and two orange latches](docs/gallery/classic.jpg) | ![Lid, clips, TPU ring, shell, pins and folding handle](docs/gallery/assembly.jpg) |

The starting case has **200 × 150 mm of internal floor space**, a **60 mm** base and another **20 mm** in the lid. The handle has an 85 mm opening and 18 mm of added finger clearance. Move it to a side, put it on a free-size lid or leave it off. Check the overall dimensions with the handle at the angle you intend to use.

Set the front latches and rear hinges independently. The ribs on the left and right can also differ. Start with even spacing, then move individual positions by percentage to make room for a grip or an attachment.

[Dimensioned drawing](docs/ParaBox-200x150.svg) · [Settings](examples/ParaBox-200x150.json) · [STEP](examples/ParaBox-200x150.step) · [Printable parts](examples/ParaBox-200x150-STL.zip)

### Stackable cases from one cell to a full plate

| [One 50 × 50 mm cell](https://zeroainz.github.io/ParaBox/?demo=50) | [Four 100 × 100 mm cases on a 250 × 250 mm base](https://zeroainz.github.io/ParaBox/?demo=250) |
| --- | --- |
| ![Open single-cell case with one hinge, one latch and a front release tab](docs/gallery/mini.jpg) | ![Four separate hinged cases on the same receiver lid, with the rear case open](docs/gallery/stack.jpg) |

The grid measures the **printed base, including its fixed hinge and latch mounts**. Loose clips, pins, feet and tabs print separately. A handle can increase the footprint. With the default 2.4 mm walls, the 50 mm case has a 41.48 × 27.48 mm cavity. The 250 mm case has 241.48 × 227.48 mm inside.

- Choose length and width from **50 to 500 mm** in 50 mm steps. Choose base depth and classic lid depth independently from **10 to 200 mm** in 10 mm steps. Shallow shells gain material around the mounts.
- Open **Stack** to inspect the upper lids and the space they need to swing. The striped cases are companions. You can also place a larger case over a row of full-depth supports.
- Leave room for your fingers and the release travel. Remove the upper cases before opening a lower lid or carrying the cases.

[Mini print set](examples/ParaBox-50.zip) · [250 mm stack print set](examples/ParaBox-250-stack.zip) · [Editable stack](examples/ParaBox-250.json)

## How the slide lock works

| Under an upper case | The joint, separated |
| --- | --- |
| ![Four teal feet and an orange spring tab lifted away from the floor to reveal their insert holes](docs/gallery/under.jpg) | ![Small test joint with mounting plate above, two mushroom feet and spring tab in the middle, receiver below](docs/gallery/lock.jpg) |

The **Micro 50** joint uses replaceable mushroom feet under the upper case. The heads slide under the narrow ends of paired sockets in the lower lid. A flexible front tab catches in a recess to stop the return slide.

1. **Print a small joint first.** The 42 × 28 mm sample uses two plates, two feet, one tab and six inserts with matching screws. Try the supplied flat orientation for the tab in a resilient material such as PETG.
2. **Engage.** Lift the tab, lower the feet into the wide openings, slide **6 mm towards the hinges** and release. Check that the tooth has seated and both heads are captured.
3. **Remove.** Lift the tab, slide towards the front and lift off. In a multi-row stack, load the back row first and remove the front row first.

[Try the mechanism](https://zeroainz.github.io/ParaBox/?demo=dock) · [M3 test parts](examples/ParaBox-slide-test.zip) · [M4 test parts](examples/ParaBox-slide-test-M4.zip) · [Insert dimensions and screw heads](docs/REFERENCE.md#choose-holes-for-each-base)

### Choose the holes in each base

![Editable mounting map alongside the underside of the selected base](docs/gallery/holes.png)

Select a case in **Stacking**. Fit a part, reserve both holes, keep a single hole or clear the position. The underside view shows the actual drilling. A bench case can have a plain bottom and still accept other cases on its lid. Choose **M3 × 6**, **M4 × 6** or custom insert dimensions for the feet and tab separately. Measure your inserts and screw heads before printing.

## Two lids and an adjustable TPU gasket

![Inside faces at the same scale. The classic lid has a deep cavity and perimeter rib. The flat lid has a smooth inner face](docs/gallery/lids.jpg)

| | Classic, left | Flat, right |
| --- | --- | --- |
| Choose it for | Tall tools, cables and objects that rise above the rim | Small parts that could slip over a divider |
| Inside | Adjustable cavity | Smooth face close to the inserts |
| Print face | Outside down | Inside down |
| TPU height | **1.40 mm** by default, adjustable from 1.20 to 1.50 | **2.15 mm** by default, adjustable from 2.05 to 2.30 |

**Changing lid style** also changes the rear pivot and gasket profile. Export the matching base, lid and ring together. **Changing only gasket height** lets you reprint just the ring.

[Adjust the gasket](https://zeroainz.github.io/ParaBox/?demo=seal) under **Dimensions → TPU gasket height**. The app remembers a separate value for each lid. Enter the full height of the loose ring. The orange area below shows how far the lid and the undeformed ring would overlap at closure.

![Cross sections showing the classic bead entering the ring by 0.30 mm and the flat lip standing 0.15 mm above the rim](docs/gallery/seals.svg)

Print the ring flat. Check the final layer in the slicer, since small height changes can round to the same layer count. If the clips need excessive force, try a lower ring. TPU hardness, extrusion and shell flatness affect contact. **No waterproof or load rating has been established.**

## The same floor plan, two ways to build it

| [Lift-out trays](https://zeroainz.github.io/ParaBox/?demo=angles) | [Drop-in dividers](https://zeroainz.github.io/ParaBox/?demo=dividers) |
| --- | --- |
| ![The yellow L tray lifts out while neighbouring bins stay seated](docs/gallery/bins.jpg) | ![Raised connected divider walls following the same L, T and U outlines](docs/gallery/grid.jpg) |
| Carry a selection of screws to the bench. Leave unused cells open. | Use the case floor directly. Set wall thickness and move boundaries to fit your parts. |

Open the [shaped layout](https://zeroainz.github.io/ParaBox/?demo=angles) and switch between **Removable trays** and **Grid** to compare the two builds above. For straight lanes, choose rows or columns and drag a boundary. For a corner, select **Free shape**, paint three cells of a two-by-two square and merge. Extend the selection to make a T, U or stepped outline. Cells must meet along edges and leave no enclosed holes.

![The floor editor beside the matching 3D interior](docs/gallery/planner.png)

### Why a large tray still fits the grid

![The underside of an L tray shows three tapered pads. The same tray on the right has one continuous interior](docs/gallery/pads.jpg)

Every occupied cell leaves a pad underneath. A three-cell tray can therefore replace three small ones on the same floor. The V grooves rise **3.6 mm over 2.4 mm** so the sides meet without a broad horizontal bridge. Print upright on the pads. Automatic spacing uses the available floor area. For trays that move between cases, use the same fixed pitch and check the clearances.

Straight divider plates print flat and slot together. Connected corners print as drop-in frames. With a flat lid, start at **0.30 mm** top clearance. For a 1 mm soft liner, try **1.30 mm** and keep the lining inside the gasket. Test with your smallest parts after printing.

[Shaped tray set](examples/ParaBox-angled-trays.zip) · [Matching divider set](examples/ParaBox-angled-dividers.zip) · [Straight dividers](examples/ParaBox-dividers.zip) · [Try six trays](https://zeroainz.github.io/ParaBox/?demo=bins)

## Printed pivots or metal screws

| Four printed profiles | Removable retainer |
| --- | --- |
| ![Round, D, bevelled and split hinge pins laid side by side](docs/gallery/profiles.jpg) | ![Close view of the orange R-clip through the transverse eye at the end of the pin](docs/gallery/keeper.jpg) |

[Inspect a joint in 3D](https://zeroainz.github.io/ParaBox/?demo=pins). The pins above are laid out for comparison. Use the orientation in the STL.

| From top to bottom | On the print bed |
| --- | --- |
| Round | Print upright on the head. This is the original profile. |
| D section | Print lengthwise on the flat side. |
| 45° bevels | Print lengthwise with sloping sides above the contact face. |
| Split, shown as two yellow parts | Print two identical halves flat, align the eye and glue them together. |

Use one R-clip per printed pivot, or fit a suitable wire retainer. Check the slot and the thin spring leg in the slicer. Test a single joint for free movement and retention.

Selecting **M3** or **M4** pivots changes the bearing holes and latch geometry. The default through holes are 3.4 and 4.4 mm. Automatic hinge retention uses a nut for M3 and a pilot to tap for M4. Use the exported grip spans to choose screw lengths. The 6 mm screws listed for the stacking feet serve a separate joint.

## From the browser to the printer

![ParaBox running in a browser with the dimensions open and the hinged case in the open position](docs/gallery/configurator.png)

1. **Open a gear** to edit a section. Its checkbox enables the parts. Turn the wheel over a dimension to change it by 0.2 mm, or type a finer value. Save JSON before opening another example.
2. **Inspect the assembly.** Drag left to orbit, drag right to pan and scroll to zoom. On touch, use one finger to orbit and two to pan or pinch. Click a legend entry to hide it, Shift-click to isolate it or right-click to change its colour.
3. **Choose the usable bed** below the legend. In Print view, inspect each plate. Stripes outside the bed flag excess material. Solid red highlights steep overhangs. A 250 mm base fills a 250 mm square and leaves no room there for a brim. Check your slicer's excluded areas and Z limit.
4. **Export.** Download a single STL, a ZIP of distinct printable parts with quantities and assembly notes, or an analytic STEP model for CAD. Save settings as JSON to edit later. The exported assembly keeps its assembled positions even when the preview is exploded.

![The 250 mm base isolated in print orientation on the usable bed](docs/gallery/bed.png)

### Work offline

Download the raw [index.html](index.html) file and open it locally, or extract a repository ZIP and double-click the same file. The model, renderer, translations and six guides are embedded. The book button opens help in your selected language. English is the initial language. The current tab remembers the last valid design. Keep a JSON copy for later sessions.

The illustrations show the generated geometry. Exploded offsets and colours help distinguish parts. Check fit, retention, hinge travel and material behaviour on a physical sample before relying on an assembly.


## Credits and reuse

The case adapts [Rugged Box (Parametric) by Whity](https://www.printables.com/model/258431-rugged-box-parametric), based on *Tool box parametric* by Yanev. The adapted model is shared under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Keep attribution, identify changes, share adaptations under the same terms and respect the non-commercial restriction.

See [MODEL-LICENSE.md](MODEL-LICENSE.md) for scope, changes and a credit you can include with exported models. No separate software license has been selected for the original application code.
