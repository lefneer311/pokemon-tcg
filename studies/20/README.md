# Woodland 20 · fitting review
[Offline workshop](../../previews/woodland-20.html) · [Full-size proof](proof.png)

Columns show Original, Focus and Gentle. Rows show bare eyes without brows,
Crop with Soft brows, and Brass with Arched brows. The renderer clips each
eye in source coordinates and registers it by pupil. Crop uses a backing
behind the ear. Brass has separate frame and temple transforms so the arm can
land on the ear without changing lens alignment. Shared source files remain unchanged.

Run from the repository root with ImageMagick, Playwright and Chromium installed.
Set CHROMIUM if the browser is outside /usr/bin/chromium.

    MAGICK_THREAD_LIMIT=1 node studies/20/build.cjs && node studies/20/check.cjs

The check compares the default with the painting, samples both brow regions and
pupils, checks opacity behind the ear, tests hinge and ear contact, checks for
an arm crossing the far eye and samples the mirrored temple. Only a passing
run writes the proof. Use a separate output path for other candidates.

    node studies/20/check.cjs previews/woodland-19.html /tmp/control.png

Revision 19 must fail for both alternate eyes, the ear gap and frames.
These are Woodland-specific checks. Review the full composition before approval.
