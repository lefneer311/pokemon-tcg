"""Run in Krita 5 Scripter on a saved studio master."""
import base64
import hashlib
import json
import re
import sys
import tempfile
from pathlib import Path


def sha(data):
    return hashlib.sha256(data).hexdigest()


def encode(node, width, height):
    from PyQt5.QtCore import QByteArray, QBuffer, QIODevice
    from PyQt5.QtGui import QImage

    raw = bytes(node.projectionPixelData(0, 0, width, height))
    if sys.byteorder != "little" or len(raw) != width * height * 4:
        raise ValueError("Expected native little-endian BGRA8")
    image = QImage(raw, width, height, width * 4, QImage.Format_ARGB32)
    data = QByteArray()
    buffer = QBuffer(data)
    if not buffer.open(QIODevice.WriteOnly) or not image.save(buffer, "PNG"):
        raise IOError("PNG encoding failed")
    return bytes(data)


def export_document(doc, destination, encoder=encode, *, original=None):
    if not doc or doc.modified() or not doc.fileName().lower().endswith(".kra"):
        raise ValueError("Save the active KRA first")
    source = Path(doc.fileName())
    destination = Path(destination)
    if destination.exists():
        raise FileExistsError(destination)
    w, h = doc.width(), doc.height()
    if not (0 < w <= 8192 and 0 < h <= 8192):
        raise ValueError("Unsupported canvas dimensions")
    doc.refreshProjection()
    doc.waitForDone()
    nodes, parts, masks = {}, {}, {}
    for node in doc.rootNode().childNodes():
        name = node.name()
        if name != "doll" and not name.startswith("studio."):
            continue
        if name in nodes:
            raise ValueError("Duplicate export " + name)
        if (node.type() not in ("paintlayer", "grouplayer") or
                node.colorModel() != "RGBA" or node.colorDepth() != "U8" or
                node.colorProfile() != "sRGB-elle-V2-srgbtrc.icc" or
                node.opacity() != 255 or node.blendingMode() != "normal"):
            raise ValueError("Use normal, full opacity RGBA8 sRGB defaults for " + name)
        nodes[name] = node
        if name == "doll":
            if not node.locked():
                raise ValueError("Lock the doll")
            continue
        match = re.fullmatch(r"studio\.(front|rear|cut|a|b)\.([a-z][a-z0-9_-]{0,63})", name)
        if not match:
            raise ValueError("Invalid export name " + name)
        role, key = match.groups()
        if role in ("front", "rear"):
            if key in parts:
                raise ValueError("Duplicate part " + key)
            parts[key] = (role, name)
        else:
            masks.setdefault(key, {})[role] = name
    if "doll" not in nodes or not parts or masks.keys() - parts.keys():
        raise ValueError("Need one doll, components and no orphan masks")

    with tempfile.TemporaryDirectory(dir=destination.parent) as tmp:
        folder = Path(tmp)
        manifest = {"kra": source.name, "sha256": sha(source.read_bytes()), "files": {}}

        def raster(name):
            if name == "doll" and original is not None:
                from PyQt5.QtGui import QImage
                data = Path(original).read_bytes()
                image = QImage.fromData(data, "PNG")
                if image.width() != w or image.height() != h or sys.byteorder != "little":
                    raise ValueError("Expected original canvas and little-endian BGRA8")
                image = image.convertToFormat(QImage.Format_ARGB32)
                pixels = image.constBits().asstring(image.byteCount())
                if pixels != bytes(nodes[name].projectionPixelData(0, 0, w, h)):
                    raise ValueError("Doll projection differs from original PNG")
            else:
                data = encoder(nodes[name], w, h)
            filename = name + ".png"
            (folder / filename).write_bytes(data)
            manifest["files"][filename] = sha(data)
            return dict(name=filename, width=w, height=h,
                        src="data:image/png;base64," + base64.b64encode(data).decode())

        project = dict(version=2, doll=raster("doll"), points=[], layers=[])
        for key, (role, name) in parts.items():
            layer = raster(name)
            layer.update(x=w/2, y=h/2, px=w/2, py=h/2, angle=0, sx=1, sy=1,
                         contacts=[], masks=[None]*3, visible=nodes[name].visible(),
                         locked=False, opacity=1, behind=role == "rear")
            for index, channel in enumerate(("cut", "a", "b")):
                if channel in masks.get(key, {}):
                    mask = raster(masks[key][channel])
                    mask.update(enabled=index == 0, invert=False)
                    if index:
                        mask["color"] = "#888888"
                    layer["masks"][index] = mask
            project["layers"].append(layer)
        (folder / "project.json").write_text(json.dumps(project))
        (folder / "manifest.json").write_text(json.dumps(manifest, indent=2))
        folder.rename(destination)


def run():
    from krita import Krita
    from PyQt5.QtWidgets import QFileDialog
    path = QFileDialog.getExistingDirectory(None, "Parent for a new portrait-studio-export folder")
    if path:
        original, _ = QFileDialog.getOpenFileName(None, "Select original doll PNG", "", "PNG (*.png)")
        if original:
            export_document(Krita.instance().activeDocument(), Path(path) / "portrait-studio-export",
                            original=original)


if __name__ == "__main__":
    run()
