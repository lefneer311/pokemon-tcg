# Painted player avatars

[Preview gallery](previews/) · [Installable library](avatars/) · [Art direction](https://github.com/lefneer311/pokemon-tcg/blob/feature/story-mode/docs/PTCG-Academy-Art-Style-Guide.md)

**Status** — Library layout ready. No painted layers released yet. The first milestone is a forward-facing composite and a fit check of interchangeable parts.

## Where artwork goes

- `previews/` holds rendered examples and comparison sheets for review. These flattened images stay out of the game.
- `avatars/` holds approved layers, backgrounds, textures and the future manifest. Empty folders have .gitkeep markers.
- Pose layers share a 1024 × 1024 transparent canvas. Preserve the canvas bounds when exporting so the layers align. Keep front and rear hair separate.

## TrueNAS

Keep GAME_REF set to feature/story-mode. This independent branch contains no game server. The game reads the existing assets mount as read-only.

Once a compatible renderer and a library release are available, copy only the avatars folder into `/mnt/vApps/ptcg-academy/assets/`. The manifest should land at `/mnt/vApps/ptcg-academy/assets/avatars/manifest.json`. Do not copy the surrounding GitHub archive folder.

For incremental updates, keep a single-branch checkout on a workstation and run the following from the parent directory of that checkout. Substitute your local mount of the TrueNAS assets share for /path/to/assets.

```sh
git clone --single-branch --branch artwork/avatars --depth 1 https://github.com/lefneer311/pokemon-tcg.git ptcg-art
# On subsequent updates, skip the clone.
git -C ptcg-art pull --ff-only
rsync -rtc --exclude=.gitkeep ptcg-art/avatars/ /path/to/assets/avatars/
```

The sync copies new and changed files and leaves unrelated files in place.
