# Building ParaBox

Use a current Node.js LTS release. The build and geometry checks have no package dependencies.

```sh
node src/test.cjs
node src/pin-test.cjs
node src/seal-test.cjs
node src/fit-test.cjs
node src/shape-test.cjs
node src/bed-test.cjs
node src/build.cjs
# Optional offline copy that opens the 250 mm layout on first use
node src/build.cjs --start-angles ../ParaBox-Angoli.html
node src/build.cjs --start-50 ../ParaBox-50.html
node src/build.cjs --start-250 ../ParaBox-250.html
node src/build.cjs --check
```

Edit the sources and commit the regenerated `index.html`. The build validates translation keys and placeholders and embeds the six Markdown guides from `docs/`. Keep each guide in sync with its language dictionary. Use `node src/build.cjs --offline` to also write a local copy named `ParaBox.html`.

| Files | Purpose |
| --- | --- |
| `src/page.html`, `src/app.js`, `src/view.js` | Layout, controls, exports and 3D interaction |
| `src/locales/*.json`, `src/i18n.js` | Six dictionaries, formatting and language selection |
| `src/template.js`, `src/model.js` | Original surface data and parametric shell construction |
| `src/shell.js`, `src/shell-controls.js` | Wall thickness, side ribs and percentage placement |
| `src/bed.js`, `src/bed-controls.js` | Print envelopes, rotations and plate layout |
| `src/handle.js`, `src/pins.js` | Handle, brackets, pins and retainers |
| `src/modular.js`, `src/controls.js`, `src/controls.css` | Dividers, stacking, display controls and session state |
| `src/flat.js` | Smooth lid, raised hinge bearings, gasket and external ribs |
| `src/dock.js`, `src/mounts.js`, `src/dock-export.js` | Hinged slide lock, companion cases and fit sample |
| `src/organizer.js`, `src/planner.js` | Indexed trays and interactive floor plan |
| `src/mesh.js`, `src/step.js` | Triangulation, print orientation and CAD export |

Optional browser regression tests use Playwright. They serve the release at a simulated project URL and open it directly from disk. They check mouse controls, page height, small screens, language persistence, validation and downloads.

```sh
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node src/seal-browser-test.cjs
node src/pin-browser-test.cjs
node src/browser-test.cjs
node src/modular-browser-test.cjs
node src/dock-browser-test.cjs
node src/mount-browser-test.cjs
node src/layout-browser-test.cjs
node src/bed-browser-test.cjs
node src/shell-browser-test.cjs
node src/series-browser-test.cjs
node src/micro-browser-test.cjs
node src/wheel-browser-test.cjs
node src/shape-browser-test.cjs
```

Set `CHROME_PATH` to use an existing Chrome executable. WebGL 2 accelerates the preview where available. A software renderer is included.

## Publish the static build

1. Run `node src/build.cjs` and `node src/build.cjs --check` at the repository root. Open `index.html` offline and test one download.
2. Keep `index.html`, `.nojekyll`, the README, the changelog and the model notice at the root of the publishing branch. Preserve the paths and filename case under `docs/`, `examples/`, `src/` and `tools/`. If starting with an archive, extract its contents directly into the repository.
3. For branch publishing, select the intended branch and its root folder in Pages settings. Review and commit the files together. Publishing changes the public configurator.
4. After deployment open [the project URL](https://zeroainz.github.io/ParaBox/) in a new tab. Also check [the gasket example](https://zeroainz.github.io/ParaBox/?demo=seal), a language switch, help, JSON and an STL. A cached page can show older controls.

The runtime is a single static file. All documentation images live outside it. Opening a demo starts that design in the current tab. Save a JSON copy first.

## Reproduce the gallery

The optional renderer reads the same surfaces used by the configurator. It needs Node, the sharp package and a C++17 compiler with thread support. From the project root on a POSIX shell, run the following commands. On Windows supply the executable path ending in .exe.

```sh
npm install --no-save --no-package-lock sharp
mkdir -p .work
c++ -std=c++17 -O3 -pthread tools/gallery/studio.cpp -o .work/studio
node tools/gallery/scenes.cjs .work/gallery
node tools/gallery/render.cjs .work/studio .work/gallery docs/gallery 56 1.35
```

The last two numbers control sampling and image scale. Use 5 and 0.3 for a draft. Append a scene name such as `family` to render only that image. Exploded offsets and colours are for illustration. Screenshots come from the running app. The gasket diagram shows nominal cross sections at the rim, with the surrounding shells cropped.

[Back to ParaBox](../README.md)
