# Lark · projected facial registration · draft

Start with the [unchanged doll](../assets/three-quarter/lark/doll.png), [construction](../assets/three-quarter/lark-r3/construction.png) and [contacts](../assets/three-quarter/lark-r3/landmarks.png). Judge [laugh](../assets/three-quarter/lark-r3/face.png) and [closed smile](../assets/three-quarter/lark-r3/closed.png) without costume or hair first. Check the far lid against the temple, gaze across the nose, and the turn of the lips relative to the chin.

## Native comparisons

R2 is on the left and the projected fit on the right. Each half retains all 1254 × 1254 pixels. Only the registration and associated shading placement change. All paint comes from the existing Lark project and expression sheet.

| Expression | Side by side | With spectacles | Transparent without spectacles | Eye crops |
|---|---|---|---|---|
| Laugh | [Compare](../assets/three-quarter/lark-r3/laugh-pair.png) | [Harbour](../assets/three-quarter/lark-r3/laugh.png) | [Clear](../assets/three-quarter/lark-r3/clear.png) | [Settings](../assets/three-quarter/lark-r3/laugh-grid.png) |
| Smile | [Compare](../assets/three-quarter/lark-r3/smile-pair.png) | [Harbour](../assets/three-quarter/lark-r3/smile.png) | [Clear](../assets/three-quarter/lark-r3/quiet.png) | [Settings](../assets/three-quarter/lark-r3/smile-grid.png) |

Rows progress from small to large. Columns show lowered, original and the two raised angles in ascending order. Inspect [assembled guides](../assets/three-quarter/lark-r3/map.png) for lens and lash clearance. The far lashes approach the rim, especially at large sizes. The far iris is strongly foreshortened. Both warrant visual review.

## Construction and limits

[Blender snapshot](../assets/three-quarter/lark-r3/head.blend) · [Projection](../assets/three-quarter/lark-r3/projection.json) · [Rebuild](../AUTHORING.md#lark-projected-registration)

The hand-fitted cage has 15 elliptical sections, a nasal wedge and separate depth contacts for lids, pupils, brow, mouth and frames. XYZ rotation is −9°, −42°, +6° about a pivot projecting to (598, 340). The orthographic camera maps one Blender unit to 100 pixels. Chin (423, 679) and visible ear (762, 364) constrain the turn. A single painted view leaves depth and socket curvature uncertain.

The upper lip projects to (413, 546). The midpoint of the laugh corners is (429, 550). Their separation follows the curved surface. A rigid shift to center the entire mouth would discard that information. The first trial skewed the far iris and flattened the frames. Revising far lid depth and adding upper and lower lens anchors constrained both.

Inverse thin plate splines map output pixels to the measured source contacts. Cyan points include construction references such as philtrum and chin. Only contacts listed for each part in projection.mjs drive its resampling. Expression and eye options adjust projected controls in image space. This fit is specific to this pose. Projection replay, contact interpolation, sampled orientation and browser pixel comparisons check implementation consistency. They cannot establish anatomical accuracy or approval.
