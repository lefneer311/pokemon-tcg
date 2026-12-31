# Woodland · Core artwork review

[Download the workshop](../../previews/woodland-18.html) using Download raw file, then open the saved HTML offline. [Compare with the original design](../../trainers/woodland/validation/npc.png) and [the laboratory portrait](../../trainers/woodland/validation/versus.png).

**Trail** is the candidate for master approval. **Original** switches between the source and the current assembly. **Underpainting** reveals the bald foundation and uncovered clothing. **Bald** restores the original facial features without the hair. Compare the forehead, ear and vest pocket. **Restore** returns to the original settings. Save PNG exports the current view.

![Workshop captures](proof.png)

Rows show the native portrait and foundation, extreme pigments and Autumn, experimental curls, beanie and frames, then the alternate outfit, shortened hair and crop. The reference comparison and the artistic decision concern the first row. Alternate styles remain fitting trials.

## Source and checks

On 2026-12-31 the image generation tool produced the transparent [underpainting](source.png) from the project Woodland master. Output ID exec-c5bfed14-7f05-41fe-bfe3-f7a8cd72c8e6. Model version and seed were unavailable. The five-image input limit allowed the first five paths in base.json. The last two diagnostic images were reviewed locally. The submitted text was base.prompt.txt with the sentence pair about the sixth and last diagnostic images removed. The result supplies concealed surfaces. Existing project art supplies visible original layers and the experimental accessory and expression studies.

From the branch root, run the following with Node, ImageMagick, @napi-rs/canvas, Playwright and Chromium installed.

```sh
node studies/18/plates.cjs
node studies/18/build.cjs
node studies/18/test.cjs
node production/validate.mjs woodland --review
```

The last command audits the complete production catalog. It will still report missing master approval and alternate artwork. Do not infer approval from a matching image. The offline workshop is independent of Story Mode.
