"""Transient, nonfigurative bridge and batch regression checks."""
import json
import sys
import tempfile
from pathlib import Path
from unittest.mock import Mock

import cv2
import numpy as np

sys.dont_write_bytecode = True
from fit_batch import batch, check
import review_stacks as stacks
from krita_bridge import export_document


def node(name):
    layer = Mock()
    layer.name.return_value = name
    layer.colorModel.return_value = "RGBA"
    layer.colorDepth.return_value = "U8"
    layer.colorProfile.return_value = "sRGB-elle-V2-srgbtrc.icc"
    layer.opacity.return_value = 255
    layer.visible.return_value = True
    layer.locked.return_value = name == "doll"
    layer.blendingMode.return_value = "normal"
    layer.type.return_value = "grouplayer"
    return layer


def encode(layer, w, h):
    data = np.zeros((h, w, 4), dtype=np.uint8)
    if layer.name().startswith("studio.cut."):
        data[:, :4] = 255
    else:
        data[:] = [7, 41, 103, 255] if "front" in layer.name() else [10, 80, 110, 255]
    return cv2.imencode(".png", data)[1].tobytes()


def rehearse(root, project, source_dir, profile, doc):
    """Use only temporary buffers. Decisions are simulated in a disposable library."""
    import subprocess

    def command(*args, fail=False):
        result = subprocess.run(["node", Path(__file__).resolve().parents[1]/"library.mjs",
                                 root/"library", *args], capture_output=True, text=True)
        if bool(result.returncode) != fail:
            raise AssertionError((args, result.stderr))
        return json.loads(result.stdout) if result.stdout else None

    from support_fixture import add_support
    mapped = json.loads(json.dumps(project))
    mapped["paths"] = [dict(kind="polygon", name="zone", vertices=[
        dict(x=x, y=y) for x, y in [(0,0), (4,0), (4,6), (0,6)]])]
    for layer in mapped["layers"]:
        layer["rules"] = [dict(name="zone", lo=255, hi=255)]
    name = mapped["layers"][1]["name"]
    raw = root/"map.json"
    raw.write_text(json.dumps(mapped))
    command("template", "incomplete", raw, fail=True)
    add_support(mapped)
    profile = dict(profile, points=mapped["points"])
    raw.write_text(json.dumps(mapped))
    command("template", "pose1", raw)
    command("template", "pose1", raw, fail=True)
    command("template", "pose2", raw)
    bound = root/"bound.json"
    command("bind", "pose1", raw, bound)
    command("preset", "fit1", bound, name)
    plain = root/"blank.json"
    command("bind", "pose1", source_dir/"project.json", plain)
    applied = root/"applied.json"
    command("apply", "fit1", plain, name, applied)
    assert json.loads(applied.read_text())["layers"][1]["contacts"] == project["points"]
    command("bind", "pose2", bound, root/"wrong", fail=True)
    command("store", "v1", bound, name, "top", "body")
    command("compose", "pose1", root/"early", "v1", fail=True)
    evidence = root/"trial"
    report = batch(bound.read_bytes(), profile, root/"trial-fit", evidence)
    assert not report["failures"], report
    decision = ["approved", "test-only", "synthetic-rehearsal"]
    command("decide", "v1", *decision, root/"evidence/review.json", fail=True)
    command("decide", "v1", *decision, evidence/"review.json")
    command("decide", "v1", "rejected", "test", "overwrite", fail=True)
    command("store", "other", bound, mapped["layers"][0]["name"], "back", "body")
    command("decide", "other", *decision, evidence/"review.json")
    command("compose", "pose1", root/"conflict", "v1", "other", fail=True)
    command("compose", "pose2", root/"mismatch", "v1", fail=True)
    archive = root/"approved.json"
    command("compose", "pose1", archive, "v1")
    item = json.loads(archive.read_text())["layers"][0]
    assert item["locked"] and item["approval"]["revision"] == "v1"
    fork = root/"fork.json"
    command("fork", "pose1", fork, "v1")

    def changed(node, w, h):
        if node.name() in ("studio.front.f", "studio.a.f"):
            return cv2.imencode(".png", np.full((h,w,4), 123, dtype=np.uint8))[1].tobytes()
        return encode(node, w, h)

    revised = root/"revised"
    export_document(doc, revised, changed)
    command("sync", archive, revised, root/"forbidden", fail=True)
    updated = root/"updated.json"
    command("sync", fork, revised, updated)
    layer = json.loads(updated.read_text())["layers"][0]
    assert layer["src"] != item["src"] and layer["parent"] == "v1"
    for field in ("masks", "contacts", "angle", "px", "rules"):
        assert layer[field] == item[field]
    command("sync", fork, revised, root/"mask-update", "--masks")
    dye = json.loads((root/"mask-update").read_text())["layers"][0]["masks"][1]
    assert dye["src"] != item["masks"][1]["src"] and not dye["enabled"]
    command("store", "v2", updated, name, "top", "body", "v1")
    command("decide", "v2", "rejected", "test-only", "defective-buffer")
    assert [r["id"] for r in command("list", "pose1", "top", "body", "approved")] == ["v1"]
    command("compose", "pose1", root/"reject", "v2", fail=True)
    command("compose", "pose1", root/"again", "v1")
    assert archive.read_bytes() == (root/"again").read_bytes()
    (revised/name).write_bytes(b"damaged")
    command("sync", fork, revised, root/"stale", fail=True)


def run(root):
    doc = Mock()
    master = root / "buffer.kra"
    master.write_bytes(b"mock")
    doc.fileName.return_value = str(master)
    doc.modified.return_value = False
    doc.width.return_value, doc.height.return_value = 9, 6
    nodes = [node(n) for n in ("studio.rear.r", "doll", "studio.front.f",
                               "studio.cut.f", "studio.a.f", "ignored")]
    doc.rootNode().childNodes.return_value = nodes
    out = root / "sources"
    for invalid in ("studio.a.orphan", "studio.front.f", "studio.front..."):
        nodes.append(node(invalid))
        with np.testing.assert_raises(ValueError):
            export_document(doc, out, encode)
        nodes.pop()
        assert not out.exists()
    export_document(doc, out, encode)
    with np.testing.assert_raises(FileExistsError):
        export_document(doc, out, encode)
    project = json.loads((out / "project.json").read_text())
    manifest = json.loads((out / "manifest.json").read_text())
    assert len(manifest["files"]) == 5
    rear, front = project["layers"]
    assert rear["behind"] and not front["behind"]
    assert front["masks"][0]["enabled"] and not front["masks"][1]["enabled"]
    project["points"] = [dict(name="contact", x=2, y=3)]
    rules = []
    for layer in (rear, front):
        layer["contacts"] = project["points"]
        rules.append(dict(name=layer["name"], visible=True, behind=layer["behind"],
                          limits_px={"contact": 0}, regions=[[0, 0, 4, 6, 255, 255]]))
    rules[1]["regions"].append([4, 0, 5, 6, 0, 0])
    profile = dict(points=project["points"], layers=rules,
                   doll_sha256=manifest["files"]["doll.png"])
    fitted = root / "fitted"
    source = json.dumps(project).encode()
    matrix = stacks.plan({"layers": [dict(name=str(i), visible=False) for i in range(5)]})
    assert len(matrix) == 27 and (1, 2, 4) in matrix
    with np.testing.assert_raises(ValueError):
        stacks.plan(dict(profile, combinations=[dict(layers=["absent"])]))
    evidence = root / "evidence"
    report = batch(source, profile, fitted, evidence)
    assert report["restored"] and len(report["combinations"]) == 4
    for name in ("review.json", "parts-01.png", "stacks-01.png", "case-003.png"):
        assert (evidence / name).is_file()
    assert not (fitted / "review").exists()
    assert report["combinations"][1]["visible_pixels"] == {rear["name"]:0, front["name"]:24}
    stacks.sheets(evidence, report["combinations"] * 4, "pages")
    assert (evidence / "pages-02.png").is_file()
    corrupt = cv2.imread(str(evidence/"case-001.png"), -1)
    corrupt[2, 2] = 0
    stacks.write(evidence/"case-001.png", corrupt)
    changed = stacks.compare(fitted, evidence, profile, (0,1), [], 1)
    assert changed["failed_pixels"] == 1 and "Saved assembly mismatch" in changed["failures"]
    assert not report["failures"], report
    assert (fitted / "assembly.png").exists() and (fitted / "fit.json").exists()
    assert cv2.imread(str(fitted / "layer-001.png"), -1)[0, 0].tolist() == [7, 41, 103, 255]
    with np.testing.assert_raises(FileExistsError):
        batch(source, profile, fitted)
    rehearse(root, project, out, profile, doc)
    rear["contacts"] = []
    assert "contacts" in check(project, profile, fitted)["failures"][0]
    rear["contacts"] = project["points"]
    front["x"] += 1
    failed = root / "failed"
    profile["combinations"] = [dict(layers=[rear["name"],front["name"]],
        visible=[dict(layer=rear["name"],region=[0,0,1,1,255,255])])]
    bad = root / "bad"
    errors = batch(json.dumps(project).encode(), profile, failed, bad)["failures"]
    assert any("visible alpha 0" in e for e in errors), errors
    assert (bad / "errors-001.png").exists()
    marks = cv2.imread(str(bad / "layer-001.png"), -1)
    assert marks[0,0].tolist() == [255,219,0,255]
    assert marks[0,4].tolist() == [98,48,255,255]
    assert not failed.exists()
    assert any("exceeds" in e for e in errors)
    assert any("alpha 0 at (0,0)" in e for e in errors)
    assert any("alpha 255 at (4,0)" in e for e in errors)
    profile["doll_sha256"] = "changed"
    assert "registration" in check(project, profile, fitted)["failures"][0]


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as directory:
        run(Path(directory))
    print("Bridge and batch checks passed")
