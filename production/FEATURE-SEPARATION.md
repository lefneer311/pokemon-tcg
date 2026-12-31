# D · Feature separation

Isolate the original brushwork from the frozen master. Keep both eyes and brows independent. Preserve tapered lines, lashes, tooth edges and the uneven smile. Separate hair behind the neck, the braid over the shoulder, front wisps and wrap. Split any part crossing multiple depth planes. Preserve partial alpha along contours. Store transparent 1024 PNGs in layers/ and register their order in stack.json from back to front. Include both foundation plates in that order.

# E · Reassembly

Composite at identity with all original layers visible, without the scene. Compare decoded RGBA with the master at every pixel. Require zero differences. Toggle each layer separately and inspect the uncovered surface. A flattened substitute or hidden copy of the master invalidates this check. Save the actual workshop render and test against the master again after calibration reset.
