# Trainer Studio on Story Mode

Open **/studio** on the same origin as the game. The review page is available to anyone who can reach that server. It has no account write path. Save look uses the current browser and origin, with a separate selection per trainer. Download PNG exports at 1254 × 1254. Clear removes the background. An existing file-based save stays with that file.

The TrueNAS compose launcher uses `GAME_REF=feature/story-mode`. After merging, restart the game app to fetch the release. Check the startup log for a new archive and confirm `/studio/catalog.json` shows the expected artwork revision. If the launcher reports a cached fallback, the previous release may still be active. The same port, reverse proxy and storage mounts apply. The initial release adds about 46 MiB of PNGs to the source download. The browser loads shared backgrounds and the selected trainer's project and sheets. Switching trainers reuses decoded assets. Content-addressed paint can be cached indefinitely. The page, renderer and manifests revalidate.

## Updating the review collection

Keep illustration and authoring in `feature/painted-avatars`. Work on the review service in `feature/trainer-studio`. Start each update by merging the latest `origin/feature/story-mode` into the studio branch. Bring over only the intended runtime changes. Never merge the authoring branch wholesale or copy Trainer-Studio.html.

From a trusted clean artwork checkout at the intended commit, import the runtime assets from the studio branch with the following commands. The importer reads the source sheet module and records its Git revision. It preserves each original PNG byte stream, including embedded PNGs in the four projects. Identical streams share a file. It never prunes existing art.

```sh
node scripts/import-studio.mjs ../pokemon-tcg/portrait-studio
node tests/studio.mjs
npm test
node scripts/build-web.mjs --game-only
```

Check the manifest diff. New trainer IDs, changed sheet order, fitting code and controls need corresponding updates in the importer and public/studio modules. Ren and Sol share a registered wardrobe project and retain distinct painted bases and saved looks. Compare native exports with the same artwork revision before merging the studio branch into Story Mode. The optional browser check requires Chromium and Python Playwright.

```sh
python3 tests/studio_browser.py http://localhost:8787 ../pokemon-tcg/portrait-studio
```
