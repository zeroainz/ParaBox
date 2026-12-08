# ParaBox · Design, print and assembly

Hover over a dimension and turn the wheel to change it by 0.2 mm per notch. Type finer values directly. Counts change by one and modular sizes keep their presets.

## Printed base · 50 mm pitch

Choose length and width independently from 50 to 500 mm in 50 mm steps. The starting footprint is 250 × 250 mm. It includes the fixed hinge and latch mounts. Loose clips, pins and feet print separately. A handle can increase the footprint.

Base and classic lid depths are independent internal dimensions from 10 to 200 mm in 10 mm steps. The flat lid has no cavity. For shallow cases the floor or roof gets thicker to retain the hinge and latch geometry. Check the actual thickness below the controls.

| Length × Width | Interior (2.4 mm) |
| --- | --- |
| 50 × 50 mm | 41.48 × 27.48 mm |
| 100 × 100 mm | 91.48 × 77.48 mm |
| 150 × 200 mm | 141.48 × 177.48 mm |
| 250 × 250 mm | 241.48 × 227.48 mm |
| 300 × 250 mm | 291.48 × 227.48 mm |

## Walls and spacing

Set the side wall, floor and roof separately. The classic and flat lids remember separate roof values. The dimensions below describe the defaults. Free mode preserves the cavity. Stackable mode preserves the footprint and shows the resulting cavity and total skin thickness including the docking layers. Check the overall height after changes.

Set each side rib count independently, including zero. Positions run from left to right for front latches and rear hinges, and from front to rear for ribs. Use a slider or enter a percentage of the nominal span. The midpoint is 50%. Untouched positions adjust automatically. Changing a count resets that row. Smaller companion cases use automatic spacing.

## Lid

**Classic**

The classic lid adds adjustable space above the rim. Print it outside down. In stackable mode choose a preset depth. Enabling the interior selects the flat lid until you choose a lid manually.

**Flat**

The smooth inner face closes at the rim. The free version has a 4 mm deck with outer ribs. The stackable deck is 13 mm thick. The hinge axis is 3.6 mm higher and the flexible seal has a taller lip. Print the matching set.

Print the flat lid with its smooth inner face on the bed.

Clearance lowers both dividers and trays. Start at 0.30 mm. For a 1 mm liner, try 1.30 mm and check closure, flex and the smallest parts. Keep the liner clear of the gasket. Each lid remembers its own setting.

## Hinged · slide lock

Four 100 × 100 mm cases fit on a 250 × 250 mm lid. Deeper lids may need more space between rows. The stack preview allows 100° of opening and adjusts the number of cases. Adjacent modules can touch at the ribs when there is no spare column. For a large case on top use full-depth supports.

Attach rear cases first. Remove front cases first.

For the sample print two copies of the foot and one tab. The rectangular catch marks the front of the lid. Point the mushrooms and tooth down, with the smooth tip towards the latches. Use six screws and six inserts.

Lift the front tab, lower the feet into the wide openings, slide 6 mm towards the hinges and release. Check that each tab seats. To detach, lift the tabs, slide forward and lift the case.

Detach the upper cases before opening a lower lid.

The map looks down through the base. Choose left and right feet independently. Filled dots mark holes. Tab holes sit side by side. Select again to clear.

Choose holes separately for each base. The stack ZIP includes the matching parts and quantities.

Use M3×6 or M4×6 low button heads, 6 mm under the head. The 2.4 mm clamping thickness leaves 3.6 mm for a flush insert. Check the bore, usable thread and depth against your short insert.

Print the foot mounting face down, mushroom up. Print the tab on its flat side with the teardrop holes as oriented in the STL.

On each supporting lid use two spaced feet for one row or four corner feet for multiple rows. Fit at least one accessible tab.

Prototype. Check the lid bridges, screw grip and spring return on the sample. Unstack before carrying or opening a lower lid. No load rating.

## Interior layout

Automatic pitch fits square cells to the bevelled floor. Among layouts within 2% of the largest covered area it prefers a pitch near 45 mm. Turn it off for a fixed pitch. Drag over cells or tap opposite corners to merge or split. Regular grids use flat panels. Merged layouts use lift-out frames where walls meet.

Print each connected frame in the supplied orientation. Lower it into its wall guides.

## Removable trays

For an L, select three cells of a 2 × 2 square. Free shape also supports T, U and stepped outlines. Merge the cells into one lift-out tray or one compartment with angled dividers. From a single direction, the L, T, U grid button adds the second axis. Switch back to Rectangle to move walls. Dimensions of irregular shapes give the overall bounds.

Print trays upright on their pads. The V grooves rise 3.6 mm over 2.4 mm and close without flat bridges, including at crossings. Print the matching base with tapered keys. Earlier tray floors use a different profile.

Drag a coloured line or enter a clear span in mm. The adjacent cell compensates. Y1 is at the front.

## Dividers and stacking

Use the gear to expand settings. Checkboxes enable parts. This tab remembers the last valid design and colours. **Show or hide parts** · Right-click, hold or press F2 to recolour.

**Dividers**

Choose columns, rows or a grid. Counts refer to compartments. Thickness is subtracted before the remaining space is divided. The measured height starts at the inner floor. Use Interior to inspect the guides. Leave blank for equal spans. For three cells, 1 2 1 doubles the middle span. Use spaces and decimal points.

Print panels flat. Slide column panels down first, slots up. Lower row panels with slots down. Keep the bevels at the floor.

## ParaBox · Dimensions

Open the website or double-click `index.html` offline. Choose your language in the header. The browser remembers it when local storage is available. Save your design as JSON before closing the tab.

**Reset** opens the case with a **200 × 150 mm** interior, **60 mm** in the base and **20 mm** in the lid. The closed interior is **80 mm** high. The default set has 22 pieces, including two latches, two hinges built into the shells, a front handle, eight pins and eight R-clips. **Original case without accessories** recalls the earlier 120 × 70 mm design.

**Finger clearance** adds **18 mm** to the length set by the mounts and arms. With the default handle extended at 0°, the opening is **85 mm** wide. At the centre, the gap from the wall to the inside of the grip is **57.8 mm**.

![Internal dimensions of the default case in millimetres](ParaBox-200x150.svg)

With the front handle extended at 0°, the complete assembly measures 208.52 × 235.46 × 84.8 mm. Each part prints separately.

## Dimensions and gasket

- Length runs along the latches. Width runs from the latches to the hinges. Each height is measured from its inner flat surface to the closing plane. Allow for corner radii and the chamfer at the bottom.
- External inputs include latches and hinges. **Overall size** includes the handle at its chosen angle and the generated pins and retainers. Allow separately for purchased hardware.
- Set latch and hinge counts independently. Brackets, ramps and retainers may reduce the available count. Invalid dimensions leave the last valid preview visible and block export until corrected.

## TPU gasket

Under **Dimensions → TPU gasket height**, set the total height before compression. Each lid remembers its own value. The groove stays 2 mm deep. Print the ring flat in TPU and check the actual height in the slicer. Try closing gently. The nominal overlap is a geometric allowance. Material hardness and layer height affect the fit. Test before relying on the seal.

- **Classic** · Choose 1.20–1.50 mm. The lid rib enters the groove by 0.90 mm. The default 1.40 mm ring is 1.80 mm wide and gives 0.30 mm nominal overlap.
- **Flat** · Choose 2.05–2.30 mm. Only the tapered lip changes height. At the default 2.15 mm it projects 0.15 mm above the rim.

## Navigate the preview

Drag left to rotate, drag right to pan and roll the wheel to zoom. Pressing the wheel has no effect. Double-click or use Fit to recenter. On touchscreens rotate with one finger, pan or pinch with two. Click a coloured group to hide or show it. Shift-click isolates a group. Hiding the last group restores all.

## Folding handle

**Front.** Latches shift towards the corners. The brackets print as part of the base. Place the arms outside them with pin heads facing out and retainers inside. Set the handle to 0° to release the latches. Positive angles lower it. Check for projection below the base before putting the case down.

**Left or right.** Mount the same way between the ribs. Positive angles lift the handle towards the lid.

**Lid.** The arch pivots at the sides. Use two screws suitable for plastic and washers. The blind pilot holes are 5.25 mm deep. Allow for the arm and washer thickness, avoid bottoming out and leave the pivot free. The lid and latches now carry the load.

Under **Brackets, holes and section**, zero selects automatic spacing or axis height. Adjust the arm, grip, thickness, side clearance and bores. The actual opening can grow to fit the mounts. Lid width determines arm spacing for a top handle.

## Pins and quantities

**Pins and screws**

One choice applies to the hinges, latches and base handle. The round pin is the default. The D and 45° pins print horizontally with the eye facing up. The split design needs two identical halves and one retainer per joint. Align the holes before gluing. The quantities below describe the original pins.

For M3 or M4, print the matching latch. The default through holes are 3.4 or 4.4 mm. In automatic mode M3 uses a nut at the hinge. M4 uses a 3.3 mm pilot in the last base lug. Tap it before assembly. A 30 mm screw spans the hinge. When using a nut, add length for the nut and washers. Keep hinge hardware within 7 mm across the corners. A standard 7 mm across-flats nut can obstruct opening. The lid handle uses blind pilots. Check free movement before loading.

**Round pin · vertical** · Pin bores and retainer eyes have a teardrop profile. Horizontal holes have a 45° roof pointing up in the supplied print orientation. Print the latch on its side with its 3.2 mm passage vertical. Disabling printed pins restores screw pilot diameters and keeps the profile. Default diametral clearance is 0.25 mm.

| Pin | Copies | Shaft Ø | Total length |
| --- | ---: | ---: | ---: |
| Hinge | 2 | 3.15 mm | 35.32 mm |
| Latch | 4 | 2.95 mm | 35.32 mm |
| Handle | 2 | 3.15 mm | 21.72 mm |

The standard head measures Ø5.4 × 2 mm. The flattened tip has a 1 mm cross hole. Head size, axial play and hole diameter are adjustable. The handle pin head can grow with the shaft.

## Print orientation

1. Print the base upright and the flexible seal flat. Follow the supplied STL orientation for the selected lid.
2. Lay latches on their sides with the bore vertical. Lay the handle on its broad face. The brackets and handle use 45° slopes.
3. Stand the original round pins on their heads. Consider a brim. Vertical pins can split between layers near the eye.
4. Print one R-clip flat without supports in a tough material such as PETG. The default leg is 0.50 × 0.60 mm. Try three 0.20 mm layers including the first. Check the slicer for a continuous leg and avoid excessive first-layer squish.

Choose the bed below the legend. The default usable area is 250 × 250 mm. The gear adjusts the margin per side. Browse plates or isolate a part. Red and yellow stripes mark excess material, solid red marks overhangs above 45° and light stripes identify companion cases in Stack. ParaBox rotates parts in XY and blocks oversized STL exports. Review the proposed resize before applying it. STEP remains available. Check height, brim, supports and excluded zones in the slicer.

## Assemble and retain the pins

1. Test one pin and clip. Check sliding fit, the cross hole and spring engagement before printing the batch.
2. Align base and lid. Insert hinge pins from the outer ends where possible. Check the insertion path if several hinges or brackets share a side.
3. Put each latch's closed hole on its upper pin. The tab points down and catches the lower pin. Fit the handle and seat the gasket evenly.
4. Under **Retainers**, enable **Print R-clips**. **Inspect a joint** isolates one pair. **Download one R-clip STL** saves a single copy. All pins take the same clip. The base handle adds two to the six used by two hinges and two latches.
5. Feed the straight leg through the hole with the spring beside the free tip. Press until the tooth clears the opposite face. Tug gently. To remove, ease the spring out and pull the loop.
6. On a flat stackable case, point both latch retainer loops down to clear the slide tab. Otherwise point the upper loop up and the lower loop down. Always point hinge loops down. Check movement before use.

If tight, clear the hole and slightly increase clearance. If loose, check the tooth. Spring width, catch projection and loop height are adjustable. Alternatively use a metal cotter or bend thinner wire after insertion. For a 1 mm hole try 0.6–0.8 mm wire. Keep ends clear of moving parts. For heavy loads prefer metal hardware and test the complete assembly. Strength and sealing are unrated.

## Export and reopen

**Export → STL → All parts** produces a ZIP with one file per shape. A suffix such as `_x8` gives the copy count. Read `assembly.txt` and keep `settings.json`. You can also export one part. STEP stores separate solids in the closed position at the chosen handle angle, without feature history. Hidden parts and preview mode do not affect exports. **Save settings** and **Load settings** preserve editable values. Earlier JSON versions 1 and 2 are accepted.

## Source and credits

Edit `src/` and the guides in `docs/`. Run `node src/test.cjs` and `node src/build.cjs`. Publish the rebuilt `index.html` from the root of the main branch on GitHub Pages.

ParaBox adapts [Rugged Box (Parametric) by Whity](https://www.printables.com/model/258431-rugged-box-parametric), based on Yanev’s work. Credit the authors, identify changes and share adapted geometry under the same non-commercial [CC BY-NC-SA 4.0 license](https://creativecommons.org/licenses/by-nc-sa/4.0/).
