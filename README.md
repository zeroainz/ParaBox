# ParaBox

Design a hinged, 3D-printable case in your browser. Set the usable space, choose the latches and handle, then download a CAD assembly or a set of parts ready for your slicer.

![ParaBox with a 200 × 150 mm interior and a 60 mm deep base. The assembled case stands beside an exploded view of the lid, gasket, handle, latches, pins and retainers.](docs/parabox.png)

**[Run locally](#run-parabox)** · [User guides](#user-guides) · [Publish on GitHub Pages](#publish-on-github-pages) · [Model credits and license](MODEL-LICENSE.md)

## Starting design

The base has **200 × 150 mm** of nominal internal space and **60 mm** of depth. The lid adds **20 mm**. With the handle extended at 0°, the assembly measures 208.52 × 235.46 × 84.8 mm overall. Parts print separately.

**Finger clearance** adds **18 mm** to the length set by the mounts and arms. With the default handle extended at 0°, the opening is **85 mm** wide. At the centre, the gap from the wall to the inside of the grip is **57.8 mm**.

[Dimensioned section](docs/ParaBox-200x150.svg) · [Editable settings](examples/ParaBox-200x150.json) · [STEP assembly](examples/ParaBox-200x150.step) · [Printable STL set](examples/ParaBox-200x150-STL.zip)

## User guides

[English](docs/guide-en.md) · [Italiano](docs/guide-it.md) · [Русский](docs/guide-ru.md) · [Deutsch](docs/guide-de.md) · [Français](docs/guide-fr.md) · [Español](docs/guide-es.md)

Select a language in the app and open the book icon for the complete guide, even offline. Each guide covers dimensions, controls, mounting options, print orientation, fit checks and export.

## Run ParaBox

Open the project's GitHub Pages website, or save [index.html](index.html) using GitHub's **Download raw file** button and open it locally in a modern browser. You can also download the repository ZIP, extract it and double-click `index.html`.

The app runs entirely in the browser. Geometry, settings and exports stay on your device. The standalone HTML contains the model, translations and renderer. It works offline without a build, account, CAD installation or external libraries.

Choose **English**, **Italiano**, **Русский**, **Deutsch**, **Français** or **Español** in the header. English is the initial language. The browser remembers your choice when local storage is available. Save your design as JSON before closing the tab.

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

**Closed**, **Open** and **Exploded** illustrate assembly. **Print** lays out all copies in their STL orientations. Red highlights downward-facing overhangs beyond 45°. Check bridges, supports and actual bed limits in the slicer.

## Export formats

| Format | Contents |
| --- | --- |
| STEP | Individual analytic solids or the closed assembly, with the selected handle angle. CAD feature history is unavailable. |
| STL | One part in printing orientation, in millimetres. |
| STL, all parts | ZIP with one STL per distinct shape. The suffix `_x8` means print eight copies. Includes `assembly.txt` in the selected language and `settings.json`. |
| JSON | Dimensions and options for **Load settings**. Versions 1 through 3 are accepted. |

Hiding a part or exploding the view does not change exported geometry. File identifiers stay consistent across languages.

## Printing and assembly

- Print the base upright, the lid upside down and the flexible gasket flat. Print the latches on their sides and the handle on its broad face.
- The default model has two hinges, two latches and a front handle. It needs two hinge pins, four latch pins, two handle pins and eight identical retaining clips. The lid-mounted handle uses two separate screws instead of handle pins.
- Print pins head down. The default diametral clearance is 0.25 mm. Test one pin and one flat R-clip. Check that the slicer preserves the narrow leg. Adjust clearance to suit your printer and material.
- Point the hinge retainer loops towards the base. On each latch, point the upper loop up and the lower loop down. Check that the retainers stay seated and clear the moving lid. Set a front handle to 0° before releasing the latches.
- Check pin insertion access, retention and gasket compression on the physical assembly. The preview does not simulate flex, strength or sealing. For demanding loads use suitable metal hardware and test the entire assembly. No load or ingress rating is claimed.

## Publish on GitHub Pages

The release already includes the built app. A public repository named `ParaBox` is a convenient starting point.

1. Create an empty public repository on GitHub. Extract the release ZIP and upload **its contents** to the root of the `main` branch. Check that `index.html` sits beside `README.md`, `src/` and `docs/`. Keep the model credit and license.
2. Open **Settings → Pages → Build and deployment**.
3. Select **Deploy from a branch**, then **main** and **/ (root)**. Click **Save**.
4. Once deployment finishes, open **Visit site**. A project repository normally appears at `https://USERNAME.github.io/ParaBox/`. Copy the actual address into the repository's **About → Website** field so visitors can open the app directly.

No custom workflow, server, token in the source, or domain configuration is needed. Future changes go live when the rebuilt `index.html` reaches the publishing branch. See [GitHub's publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Development

Use a current Node.js LTS release. The build and geometry checks have no package dependencies.

```sh
node src/test.cjs
node src/build.cjs
node src/build.cjs --check
```

Edit the sources and commit the regenerated `index.html`. The build validates translation keys and placeholders and embeds the six Markdown guides from `docs/`. Keep each guide in sync with its language dictionary. Use `node src/build.cjs --offline` to also write a local copy named `ParaBox.html`.

| Files | Purpose |
| --- | --- |
| `src/page.html`, `src/app.js`, `src/view.js` | Layout, controls, exports and 3D interaction |
| `src/locales/*.json`, `src/i18n.js` | Six dictionaries, formatting and language selection |
| `src/template.js`, `src/model.js` | Original surface data and parametric shell construction |
| `src/handle.js`, `src/pins.js` | Handle, brackets, pins and retainers |
| `src/mesh.js`, `src/step.js` | Triangulation, print orientation and CAD export |

Optional browser regression tests use Playwright. They serve the release at a simulated project URL and open it directly from disk. They check mouse controls, page height, small screens, language persistence, validation and downloads.

```sh
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node src/browser-test.cjs
```

Set `CHROME_PATH` to use an existing Chrome executable. WebGL 2 accelerates the preview where available. A software renderer is included.

## Credits and reuse

The case adapts [Rugged Box (Parametric) by Whity](https://www.printables.com/model/258431-rugged-box-parametric), based on *Tool box parametric* by Yanev. The adapted model is shared under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Keep attribution, identify changes, share adaptations under the same terms and respect the non-commercial restriction.

See [MODEL-LICENSE.md](MODEL-LICENSE.md) for scope, changes and a credit you can include with exported models. No separate software license has been selected for the original application code.
