# ParaBox · Design, print and assembly

Open the website or double-click `index.html` offline. Choose your language in the header. The browser remembers it when local storage is available. Save your design as JSON before closing the tab.

**Reset** opens the case with a **200 × 150 mm** interior, **60 mm** in the base and **20 mm** in the lid. The closed interior is **80 mm** high. The default set has 22 pieces, including two latches, two hinges built into the shells, a front handle, eight pins and eight R-clips. **Original case without accessories** recalls the earlier 120 × 70 mm design.

**Finger clearance** adds **18 mm** to the length set by the mounts and arms. With the default handle extended at 0°, the opening is **85 mm** wide. At the centre, the gap from the wall to the inside of the grip is **57.8 mm**.

![Internal dimensions of the default case in millimetres](ParaBox-200x150.svg)

With the front handle extended at 0°, the complete assembly measures 208.52 × 235.46 × 84.8 mm. Each part prints separately.

## Dimensions and gasket

- Length runs along the latches. Width runs from the latches to the hinges. Each height is measured from its inner flat surface to the closing plane. Allow for corner radii and the chamfer at the bottom.
- External inputs include latches and hinges. **Overall size** includes the handle at its chosen angle and the generated pins and retainers. Allow separately for purchased hardware.
- Set latch and hinge counts independently. Brackets, ramps and retainers may reduce the available count. Invalid dimensions leave the last valid preview visible and block export until corrected.
- The continuous gasket follows the perimeter. Its section is 1.8 × 1.4 mm. The lid lip overlaps the free gasket by a nominal 0.3 mm for compression. Use flexible material and test the seal.

## Navigate the preview

Drag left to rotate, drag right to pan and roll the wheel to zoom. Pressing the wheel has no effect. Double-click or use Fit to recenter. On touchscreens rotate with one finger, pan or pinch with two. Click a coloured group to hide or show it. Shift-click isolates a group. Hiding the last group restores all.

## Folding handle

**Front.** Latches shift towards the corners. The brackets print as part of the base. Place the arms outside them with pin heads facing out and retainers inside. Set the handle to 0° to release the latches. Positive angles lower it. Check for projection below the base before putting the case down.

**Left or right.** Mount the same way between the ribs. Positive angles lift the handle towards the lid.

**Lid.** The arch pivots at the sides. Use two screws suitable for plastic and washers. The blind pilot holes are 5.25 mm deep. Allow for the arm and washer thickness, avoid bottoming out and leave the pivot free. The lid and latches now carry the load.

Under **Brackets, holes and section**, zero selects automatic spacing or axis height. Adjust the arm, grip, thickness, side clearance and bores. The actual opening can grow to fit the mounts. Lid width determines arm spacing for a top handle.

## Pins and quantities

**Generate printable pins** makes the shell bores 3.4 mm through holes with 45° roofs reversed on the lid to suit printing. Disable it to keep the original screw holes. The latch passage is 3.2 mm. The default clearance is 0.25 mm on diameter.

| Pin | Copies | Shaft Ø | Total length |
| --- | ---: | ---: | ---: |
| Hinge | 2 | 3.15 mm | 35.32 mm |
| Latch | 4 | 2.95 mm | 35.32 mm |
| Handle | 2 | 3.15 mm | 21.72 mm |

The standard head measures Ø5.4 × 2 mm. The flattened tip has a 1 mm cross hole. Head size, axial play and hole diameter are adjustable. The handle pin head can grow with the shaft.

## Print orientation

1. Print the base upright, the lid outer face down and the flexible gasket flat.
2. Lay latches on their sides with the bore vertical. Lay the handle on its broad face. The brackets and handle use 45° slopes.
3. Stand pins on their heads. Consider a brim. Vertical pins can split between layers near the eye.
4. Print one R-clip flat without supports in a tough material such as PETG. The default leg is 0.50 × 0.60 mm. Try three 0.20 mm layers including the first. Check the slicer for a continuous leg and avoid excessive first-layer squish.

**Print** shows every copy in STL orientation. Red marks overhangs beyond 45°. Check bridging, cooling, adhesion and bed dimensions in the slicer.

## Assemble and retain the pins

1. Test one pin and clip. Check sliding fit, the cross hole and spring engagement before printing the batch.
2. Align base and lid. Insert hinge pins from the outer ends where possible. Check the insertion path if several hinges or brackets share a side.
3. Put each latch's closed hole on its upper pin. The tab points down and catches the lower pin. Fit the handle and seat the gasket evenly.
4. Under **Pins and retainers**, enable **Print R-clips**. **Inspect a joint** isolates one pair. **Download one R-clip STL** saves a single copy. All pins take the same clip. The base handle adds two to the six used by two hinges and two latches.
5. Feed the straight leg through the hole with the spring beside the free tip. Press until the tooth clears the opposite face. Tug gently. To remove, ease the spring out and pull the loop.
6. Point hinge loops down towards the base. On latches point the upper loop up and the lower loop down. Open slowly and check that rotating pins do not drag retainers into the lid.

If tight, clear the hole and slightly increase clearance. If loose, check the tooth. Spring width, catch projection and loop height are adjustable. Alternatively use a metal cotter or bend thinner wire after insertion. For a 1 mm hole try 0.6–0.8 mm wire. Keep ends clear of moving parts. For heavy loads prefer metal hardware and test the complete assembly. Strength and sealing are unrated.

## Export and reopen

**Export → STL → All parts** produces a ZIP with one file per shape. A suffix such as `_x8` gives the copy count. Read `assembly.txt` and keep `settings.json`. You can also export one part. STEP stores separate solids in the closed position at the chosen handle angle, without feature history. Hidden parts and preview mode do not affect exports. **Save settings** and **Load settings** preserve editable values. Earlier JSON versions 1 and 2 are accepted.

## Source and credits

Edit `src/` and the guides in `docs/`. Run `node src/test.cjs` and `node src/build.cjs`. Publish the rebuilt `index.html` from the root of the main branch on GitHub Pages.

ParaBox adapts [Rugged Box (Parametric) by Whity](https://www.printables.com/model/258431-rugged-box-parametric), based on Yanev’s work. Credit the authors, identify changes and share adapted geometry under the same non-commercial [CC BY-NC-SA 4.0 license](https://creativecommons.org/licenses/by-nc-sa/4.0/).
