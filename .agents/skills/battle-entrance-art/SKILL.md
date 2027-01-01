---
name: battle-entrance-art
description: Create, replace, position or review a Pokémon layer in a Story Mode gym, Elite Four or Champion battle introduction using the approved Onix and Dragonite workflow.
---

# Battle entrance artwork

Work from the repository root. Read the [Academy guide](../../../docs/PTCG-Academy-Art-Style-Guide.md) sections 3, 8, 9 and the final battle entrance section, then the [entrance catalog](../../../docs/artwork.md#league-battle-entrances).

## Identify the assignment

- Confirm the trainer, species, card ID and depth in `leagueLineups` in [entrance.js](../../../public/entrance.js). Check the actual deck. The catalog lists members by name, not depth.
- Inspect the current scene, the trainer and both approved benchmarks. Identify the latest user-selected character reference explicitly. A replacement illustration supersedes the earlier card for anatomy and pose. Exclude rejected drafts. If the specific reference is unavailable, request it before painting.
- For placement only, keep the master and bundled asset untouched. Scope CSS to the trainer and layer in [brock.css](../../../public/brock.css). For an explicit request to use supplied art unchanged, skip generation and preserve visible pixels and transparency with lossless encoding. Otherwise follow the painting steps.

## Paint and review one subject

1. Use the guide's Dragonite prompt as a template. Identify the specific pose, expression, foreshortening, markings, extremities and any cropped anatomy to complete. Pass the selected artwork to the image generator. Use benchmarks only for finish. Request one isolated transparent painting per call. Record the actual prompt, reference roles and output identifier.
2. Save the returned master before presenting it. If the tool only displays the image, disclose that limitation. If generation fails, report the actual error, leave the published layer intact and stop that replacement. Do not substitute procedural drawings, crops, traced parts or a different pose.
3. Inspect the silhouette and anatomy at full size, at equal height beside Onix and Dragonite, and at gameplay size beside the trainer. Check light and dark grounds for fringes, holes and clipped tips. Reject missing or fused limbs, misplaced joints, doubled contours, inconsistent perspective and glossy or geometric shading. Request a focused revision if needed.
4. Show the **individual painting first**. Wait for artistic approval before replacing the bundled layer. Keep the exact approved master through export. An approval of the painting alone does not approve the assembled scene.

## Integrate and verify

Follow the [integration checklist](../../../docs/artwork.md#entrance-integration-checklist). Review the real introduction with all teammates present. Show desktop, tablet and phone captures, describe any layout adjustments or remaining concerns, and distinguish test results from artistic approval. Record which version received scene approval. Commit and push only as authorized, then verify the requested branch.

## Handoff record

Include trainer / species / card ID / depth, selected source and benchmark files, generation prompt or direct import decision, master location and digest, export settings and path, individual approval, layout checks and previews, scene approval and publication status. Mark pending stages explicitly. Keep working files and rejected attempts outside the shipped art directory.
