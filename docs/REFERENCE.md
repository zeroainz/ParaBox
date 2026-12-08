# Dimensions, hardware and assembly

[Back to ParaBox](../README.md) · [Open the configurator](https://zeroainz.github.io/ParaBox/)

## Choose a size

**Free** accepts custom dimensions. **Stackable** uses a single 50 mm grid and starts at **250 × 250 mm** without a handle. The tab remembers both modes separately.

[Print the 250 mm case with four 100 mm cases](../examples/ParaBox-250-stack.zip) · [Load the layout](../examples/ParaBox-250.json) · [View the base on the print bed](ParaBox-250-piatto.png)

Choose length and width independently. These two dimensions measure the printed base including fixed hinge and latch mounts. The loose clips, pins, feet and release tabs print separately. Check the footprint again after adding a handle.

| Setting | Range | Step | Start |
| --- | --- | --- | --- |
| Length along the latches | 50–500 mm | 50 mm | 250 mm |
| Width from front to back | 50–500 mm | 50 mm | 250 mm |
| Internal base depth | 10–200 mm | 10 mm | 60 mm |
| Internal classic lid depth | 10–200 mm | 10 mm | 20 mm |

With 2.4 mm walls the 250 × 250 mm case has a 241.48 × 227.48 mm cavity. Its classic lid also prints at 250 × 250 mm. The flat lid prints at 248.88 × 250 mm. A full-size base leaves no brim space inside a 250 mm square. Larger modules require a suitable bed.

The 50 × 50 mm base retains one standard latch and one hinge. With 2.4 mm walls its nominal cavity is 41.48 × 27.48 mm. The separate release tip projects 1 mm beyond the nominal front edge. At 10 or 20 mm base depth the floor thickens by 17 or 7 mm respectively. A 10 mm classic lid adds 10 mm to its roof. This preserves the requested internal depths and the mounting shoulders. The configurator shows the resulting thicknesses.

Open the stacking settings to select the companion footprint. The preview places cases on whole grid positions and reserves enough rows for the 100° opening shown in the stack view. Deeper lids can reduce the number of cases. When two modules fill the width exactly their ribs can touch. Allow a spare column for clearance when possible. Load the rear row first and remove the front row first. To put the large case on top, use one row of full-depth supports.

Each companion starts with a plain interior. Open its settings from the stack ZIP to customise it. Append `?demo=50` for the compact example or `?demo=250` to the configurator URL for the four-case example. Use the current matching shells, feet and tabs together. The mounting pattern and travel have changed.

## Choose a lid

![Classic lid on the left and flat ribbed lid on the right, both on 200 × 150 × 60 mm cases](parabox-lids.png)

| Feature | Classic | Flat |
| --- | --- | --- |
| Space above the rim | Adjustable, starts at 20 mm | None |
| Free case | Original hollow lid | 4 mm plate with 2.4 mm external ribs |
| Stackable case | Recessed slide sockets above the cavity | 13 mm plate with recessed slide sockets |
| Face on the print bed | Outside | Smooth inside |

The starting design uses the classic lid. Enabling the interior selects the flat lid automatically until you choose a lid yourself. You can use either lid with any interior. Switching back restores the classic depth. The plate measurements exclude hinges and latch fittings.

**Use a matching base, lid and gasket when changing lid style.** The flat version raises the rear pivot by 3.6 mm so the hinge can print on the same plane as the inside face. A narrow flexible gasket lip meets the smooth perimeter. Check compression before tightening the latches. The two versions share the stacking interface.

### TPU gasket height

The classic ring is 1.80 mm wide. The lid bead leaves 1.10 mm of free height in the 2 mm groove. Choose 1.20–1.50 mm, starting at 1.40 mm. The flat lid has no bead. Its ring tapers from 1.60 mm to 0.60 mm. Choose 2.05–2.30 mm, starting at 2.15 mm. In **Dimensions**, each lid remembers its own free height. This changes only the TPU. At the defaults, the geometric overlap is 0.30 mm or 0.15 mm respectively.

![Default gasket sections](gallery/seals.svg)

Check the sliced height. For example, changing a model by 0.05 mm may produce identical layers. Close gently and try a shorter ring if the clips need excessive force. Fit also depends on TPU hardness, extrusion and shell flatness. A distorted lid can leave a gap elsewhere.

## Micro 50 slide lock

[50 mm printable case](../examples/ParaBox-50.zip) · [Editable settings](../examples/ParaBox-50.json)

![Micro 50 stack](ParaBox-50.png)

Micro 50 uses replaceable mushroom feet in paired keyhole sockets on every 50 mm cell. The 8.4 mm heads flare at 45° from 4.8 mm necks. The base sits 5.1 mm above the mating lid. A single row uses two spaced feet. Deeper cases normally use four corner feet. A front tab stops the case from sliding back out. The thicker floor and lid preserve the internal depth. Leave the lid free of handles.

On a 50 mm deep case the two feet sit in one line. An uneven load can tip the case when it stands alone. Leave the feet off the lowest case if it normally rests on a bench. In a stack, check that the tab returns fully and both heads engage before use.

1. Print the 42 × 28 mm test plates, two identical feet and one tab. Use the supplied STL orientations. Inspect the bridges in the inverted lid. Print the tab on its side in a resilient material such as PETG.
2. Fit threaded inserts flush in the blind seats. Check the dimensions against the insert drawing. See the table below for starting values.
3. The rectangular catch marks the front of the receiver. On the carrier, the two side-by-side tab holes are towards the rear. Mount both mushroom heads and the tab tooth facing down, with the smooth tip extending past the front. Keep the screw heads recessed.
4. Lift the tab, lower the feet into the wide pockets, push 6 mm towards the hinges and release. Check each tooth. To detach, lift the tabs, slide forward and lift off. The default lateral clearance is 0.24 mm per side.
5. Use **Stack** to try the release slider and open the upper lids. Remove the upper level before opening a lower case. Unstack before carrying. The motion is illustrative. Spring life, print fit and load capacity still need physical testing.

## Lay out the interior

Open `?demo=angles` to try the same L, T and U layout with removable trays and divider walls. Switch between **Removable trays** and **Grid** to compare them.

1. Choose **Free shape** and tap or paint adjoining cells. Tap again to remove a cell. The outline must be connected along edges, without enclosed holes or diagonal pinch points.
2. Merge the selection. Each tray lifts out as one piece with a pad under every occupied cell. Divider walls follow the outline and connected corners print together as a frame. For parallel lines, the L, T, U button adds the second grid axis.
3. Return to **Rectangle** to drag divider lines. Irregular dimensions describe the bounding box. The parts list distinguishes different tray shapes even when their dimensions match.

[Print the trays](../examples/ParaBox-angled-trays.zip) · [Print the divider frame and matching case](../examples/ParaBox-angled-dividers.zip)

![Angled trays](ParaBox-angles.png)

Hover over a dimension and turn the wheel to add or subtract 0.2 mm per notch, starting from the displayed value. Type finer values directly. Counts change by one. Stackable presets and 3D zoom keep their existing controls.

Drag a rectangle or tap opposite corners to merge or split cells. When merging or emptying part of a group, the remainder stays together if it still has a single outline. Split restores individual cells. Enlarge the plan for precise edits.

- **Dividers** work in rows, columns or a grid. Drag a wall, use the arrow keys or enter a clear span. Its neighbour compensates. The regular grid uses flat plates. Insert columns with slots up, then rows with slots down. Merged layouts use only the necessary guides. Each connected set of walls drops in from above. Straight pieces print flat and T junctions print upright with chamfered ends.
- **Trays** can also leave cells empty. Automatic pitch considers square cells from 20 to 90 mm and up to 100 cells. Among grids within 2% of the best covered area it favours a pitch near 45 mm. The starting case fits 4 × 3 cells at 50 mm with 0.35 mm nominal side clearance. Switch off automatic sizing for a shared pitch across cases. Check existing groups after resizing.
- **Tray printing** uses R5 outer corners. Print trays upright on their pads. The V grooves rise 3.6 mm over 2.4 mm and close without flat bridges, including at crossings. Print the matching base with tapered keys. Earlier tray floors use a different profile. The sample with six trays uses the automatic 50 mm pitch. The two-level sample keeps a fixed 45 mm pitch.

![Inverted two-by-two tray, matching case floor and a section through the V groove](ParaBox-vaschette.png)

### Keeping small parts apart

The flat lid closes directly over trays or dividers. Start with the default 0.30 mm clearance. Adjust it in the interior settings. Increasing the clearance lowers the inserts without changing the case. Each lid remembers its own value. With the classic lid, the cavity above the rim adds to the gap.

For a 1 mm sheet of soft lining, try 1.30 mm clearance. Keep the sheet inside the gasket perimeter. Adjust for compression after a test fit. Check warping and try the smallest parts you intend to store. The compartments are not individually sealed.

## Choose holes for each base

![Mounting positions and the underside of the main case](gallery/holes.png)

Choose **Stackable** and select the main case or a numbered companion. Numbers run left to right, starting in the front row. Use **Clear base** for a flat bottom on the lowest level. Choose an action and tap a position. Tap the same position again with the same action to clear it. A filled upper dot marks the rear hole towards the hinges. A filled lower dot marks the front hole towards the latches. On tabs the dots run left to right. Each cell has separate left and right foot positions. Wider layouts show a map for each side. Green cells include a foot, orange cells include a release tab and blue cells reserve holes only. **Enlarge** opens the same editable map in a larger window. **Automatic** restores the suggested pattern. The lid keeps all receivers.

Use the bottom view to inspect the selected base without fittings. The front is at the top in this view and at the bottom in the map. The adjacent STL button exports just that base. Changes persist in the tab and in saved settings. The stack ZIP separates companions with different layouts.

Choose inserts independently for feet and tabs on each case. Editing the diameter or depth activates the custom setting. The values below are starting dimensions in mm. Match them to the actual insert, screw and print material.

| Screw | Seat Ø × depth | Through Ø | Maximum head Ø × height | Foot grip | Tab grip |
| --- | --- | --- | --- | --- | --- |
| M3×6 | 4.0 × 4.6 | 3.4 | 6.0 × 1.9 | 2.4 | 2.4 |
| M4×6 | 5.6 × 4.8 | 4.5 | 7.8 × 2.3 | 2.4 | 2.4 |

Use low button heads, measured 6 mm under the head. The 2.4 mm clamping thickness leaves 3.6 mm nominal protrusion into a flush insert. Verify usable thread, insert length and bottom clearance with your actual hardware. Each mounted part takes two screws. The sample needs six screws and six inserts.

Print feet mounting face down. Print the smooth tab on its flat side as supplied. The two teardrop holes close at 45°. Try a brim if the narrow blade lifts. The sample receiver prints pockets up like a flat lid. Check bridging separately for a classic lid printed pockets down. Custom insert holes are blind and 4–6.5 mm deep. Keep at least 1 mm of material behind each insert.

Micro 50 replaces the previous T joint. Reprint the mating lid, base, feet and tab together. Version 11 files reopen with automatic positions. Review the insert settings and drilling map before printing. For older lift-off or adapter files, keep a copy of the original configurator used to generate them.

[Classic dividers](../examples/dividers.json) · [Classic divider STLs](../examples/ParaBox-dividers.zip)

## Starting design

![Exploded classic ParaBox](gallery/assembly.jpg)

The base has **200 × 150 mm** of nominal internal space and **60 mm** of depth. The lid adds **20 mm**. With the handle extended at 0°, the assembly measures 208.52 × 235.46 × 84.8 mm overall. Parts print separately.

**Finger clearance** adds **18 mm** to the length set by the mounts and arms. With the default handle extended at 0°, the opening is **85 mm** wide. At the centre, the gap from the wall to the inside of the grip is **57.8 mm**.

[Dimensioned section](ParaBox-200x150.svg) · [Editable settings](../examples/ParaBox-200x150.json) · [STEP assembly](../examples/ParaBox-200x150.step) · [Printable STL set](../examples/ParaBox-200x150-STL.zip)

## Design your first case

1. Choose **Internal** and enter the length along the latches, the front-to-back width and the two heights. The default cavity is **200 × 150 × 80 mm**, including **60 mm** in the base and 20 mm in the lid. Allow space for rounded corners.
2. Set front latch and rear hinge counts independently. The shells, mounting points and gasket update together. Invalid dimensions disable export and leave the last valid preview visible.
3. Pick a folding handle on the front, either side or the lid, or omit it. Adjust its angle, opening, finger clearance, mounts and holes. Zero spacing or axis height selects automatic placement.
4. Choose printed pins and optional R-clips, or supply your own hardware. Inspect a joint in close-up and print a test pair before making the full set.
5. Check **Final dimensions**. The external input includes latches and hinges. The overall result also includes the handle at its selected angle and generated hardware.
6. Choose **Export**. Use **Save settings** to keep a fully editable copy.

**Reset** restores the 200 × 150 mm case with the front handle, two latches, two hinges, eight pins and eight retainers. **Original case without accessories** opens the original 120 × 70 mm design.

To start with a larger case, append `?l=220&w=180&h=80&t=20&n=2&m=2` to the app URL. This sets the two internal spans, base and lid heights, latch count and hinge count. Use JSON to exchange all other settings.

## Navigate the preview

| Action | Mouse | Touch |
| --- | --- | --- |
| Rotate | Drag with the left button | Drag one finger |
| Pan | Drag with the right button | Move two fingers together |
| Zoom | Scroll the wheel or use + and − | Pinch or use + and − |
| Recenter | Double-click or use Fit | Tap Fit |

Pressing the wheel does nothing in the viewer. Click a part group to toggle visibility. Shift-click isolates it. Hiding the last visible group restores all groups. On desktop the settings panel scrolls independently.

**Closed**, **Open** and **Exploded** illustrate assembly. **Print** shows each plate in STL orientation.

Choose the bed below the legend. The default usable area is 250 × 250 mm. The gear adjusts the margin per side. Browse plates or isolate a part. Red and yellow stripes mark excess material, solid red marks overhangs above 45° and light stripes identify companion cases in Stack. ParaBox rotates parts in XY and blocks oversized STL exports. Review the proposed resize before applying it. STEP remains available. Check height, brim, supports and excluded zones in the slicer.

## Walls, ribs and bearings

Set the side wall, floor and roof separately. The classic and flat lids remember separate roof values. The dimensions below describe the defaults. Free mode preserves the cavity. Stackable mode preserves the footprint and shows the resulting cavity and total skin thickness including the docking layers. Check the overall height after changes.

Set each side rib count independently, including zero. Positions run from left to right for front latches and rear hinges, and from front to rear for ribs. Use a slider or enter a percentage of the nominal span. The midpoint is 50%. Untouched positions adjust automatically. Changing a count resets that row. Smaller companion cases use automatic spacing.

Open [Pins and screws](https://zeroainz.github.io/ParaBox/?demo=pins) to inspect the hinge. The original round pin prints upright. The D pin and the 45° profile print horizontally. Mount the lower latch pin flat side up. For the split pin, align and glue two identical halves around the matching eye. Use one retainer per joint.

M3 and M4 change the bearing holes and latch catch together. Print the matching latch. Default through holes are 3.4 and 4.4 mm. Automatic hinge fastening uses an external nut for M3 and a 3.3 mm tap drill in the last base lug for M4. Tap the pilot before assembly. Keep hinge heads, washers and nuts within a 7 mm diameter across corners. A regular M4 nut can obstruct the lid. The export lists the grip spans before adding washers and nuts. Purchased hardware is excluded from print files. Switching off this section restores the original pilot holes.

Side walls range from 2 to 6 mm. The floor and classic roof range from 2 to 8 mm. The flat roof ranges from 3 to 7 mm. Docking adds 5.4 mm below the floor and either 4.2 mm above the classic roof or 9 mm above the flat roof. Leave at least 1 mm above insert bores. Print a test joint before committing to a full set.

## Export formats

| Format | Contents |
| --- | --- |
| STEP | Individual analytic solids or the closed assembly, with the selected handle angle. CAD feature history is unavailable. |
| STL | One part in printing orientation, in millimetres. |
| STL, all parts | ZIP with one STL per distinct shape. The suffix `_x8` means print eight copies. Includes `assembly.txt` in the selected language and `settings.json`. |
| JSON | Dimensions and options for **Load settings**. Reads settings versions 1–14 for supported case families. Files without a lid choice open with the classic lid. Files without gasket heights use the original values. The old loose cover and its ledges are discontinued. Older stack settings snap to the new grid and use automatic mounting holes. Verify the fit before reprinting. |

Hiding a part or exploding the view does not change exported geometry. File identifiers stay consistent across languages.

## Printing and assembly

- Print the base upright, the lid in its supplied STL orientation and the flexible gasket flat. Print the latches on their sides and the handle on its broad face.
- The default model has two hinges, two latches and a front handle. It needs two hinge pins, four latch pins, two handle pins and eight identical retaining clips. The lid-mounted handle uses two separate screws instead of handle pins.
- Print the round pin head down. Use the supplied horizontal orientation for the three alternatives. The default diametral clearance is 0.25 mm. Test one pin and one flat R-clip. Check that the slicer preserves the narrow leg. Adjust clearance to suit your printer and material.
- Point the hinge retainer loops towards the base. On the flat stackable case point **both latch retainer loops down** to clear the sliding tab. On other cases point the upper loop up and the lower loop down. Check that the retainers stay seated and clear the moving lid. Set a front handle to 0° before releasing the latches.
- Check pin insertion access, retention and gasket compression on the physical assembly. The preview does not simulate flex, strength or sealing. For demanding loads use suitable metal hardware and test the entire assembly. No load or ingress rating is claimed.
