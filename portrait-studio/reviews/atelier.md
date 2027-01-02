# Trainer Studio · painted collections

[Sol collection](sol.md) · [Sol studio portrait](../assets/sol/sun.png)

[Ren collection](ren.md) · [Ren studio preview](../assets/ren/studio.png)

[Studio preview](../assets/atelier/look.png) · [Sunrise](../assets/atelier/sunrise.png) · [Moonrise](../assets/atelier/moonrise.png) · [Dawn](../assets/atelier/dawn.png)

Download the raw [single HTML file](../Trainer-Studio.html) and open the saved file in a current browser. The GitHub source viewer cannot run it. Alternatively run `node portrait-studio/serve.mjs` and follow Trainer Studio from the fitting desk. Run `node portrait-studio/package-atelier.mjs` after changing the showcase to regenerate the offline file using the repository's esbuild dependency.

Each doll has one saved look per browser. Local file storage depends on the browser and file location. Download PNG exports the displayed portrait at 1254 square. Select Clear first for transparency. Reset restores the original outfit and components for the active doll. Undo works within the session. The original player remains available for independent material overrides.

## Art and fit

Noa's draft uses the unchanged registered Noa project from 5e5c835. The relaxed pilot and Lark use their own original catalogs. Lark is a historical study with known facial registration issues. No approval or production promotion is implied. The three new transparent sheets were painted using image generation with Noa's woodland assembly as the reference. No Krita round trip or independent review. No game changes.

- [Face](../assets/atelier/sheet0.png) includes three paired brow and eye designs, three nose shapes and three expressions. Each eye pivots at its registered pupil. The dye selection uses green iris pixels. Review the gaze and lash boundaries across tilts.
- [Hair](../assets/atelier/sheet1.png) adds two fronts and two lengths behind the doll. The three rear options include the original crop. Compare the temples, hairline and nape with the braid enabled and disabled.
- [Accessories](../assets/atelier/sheet2.png) includes two necklaces, three earring styles and three pins. The chain follows unequal neck heights to the sternum. Check drop clearance and whether pins sit convincingly across all fringes.

The native sheet rectangles, anchors, draw order and deformation are in atelier-fit.mjs and atelier.mjs. Sample exports are compared pixel for pixel in the Chromium check, alongside doll switching, saved look restoration and PNG export. These samples cover representative combinations only. New art and its fit await review.
