# Painted avatar production and review

Read [the art direction](https://github.com/lefneer311/pokemon-tcg/blob/feature/story-mode/docs/PTCG-Academy-Art-Style-Guide.md), [the component painting guide](PAINTING.md) and [the full fitting checklist](FIT-CHECKS.md) before drawing or revising any layer. Review existing approved examples first. Keep art and the offline renderer on artwork/avatars until the user approves deployment.

Edit studio.template.html and the manifest or source layers. Build with node build.mjs, run node check.mjs and regenerate the fixed sheet with node review.mjs. Inspect the actual renders and report which tests ran, which combinations were inspected and any limitations. Update the checklist and add a regression test when a new defect is found.
