# B · Anatomical registration

Record landmarks.json in native, unmirrored 1024 coordinates, origin upper left. L and R refer to screen sides. Measure pupil, inner and outer corner, upper and lower lid and three points on each brow independently. Trace bridge, tip, nostrils, mouth seam, corners and upper and lower lip. Measure crown, hairline, temples, jaw angles, chin and width, ear roots, lobes, tragus, helix, piercing seats, upper and lower neck, shoulder ends and clavicle. Add frame bridge, temples, brim contacts and any accessory anchors.

Label hidden anatomy as inferred. Overlay points on the full master, then inspect at equal pupil spacing. Save the mirrored comparison and calibration JSON per profile. Move a single pupil and confirm the opposite eye stays fixed. Restore defaults and check the original pixels. Repaint visible perspective changes instead of increasing transform limits.

Follow [pose before parts](POSE-FIRST.md) before commissioning a foundation or component. Use stage master only for the initial full painting. For foundation and component briefs set trainer to the directory ID and attach the master and overlay. For component also attach foundation/uncovered.png and use a category key from quality/contracts.json. The prompt builder includes native coordinates and the map digest. Recheck the overlay and replace the brief whenever the map changes.
