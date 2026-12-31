"""Run only in a dedicated Krita process with the studio batch launcher."""
import os
import traceback
from pathlib import Path
from krita import Krita
from PyQt5.QtCore import QTimer


def export():
    out = Path(os.environ["PORTRAIT_JOB"])
    app = Krita.instance()
    try:
        app.setBatchmode(True)
        path = str(out / "Mira.kra")
        doc = app.createDocument(1254, 1254, "Mira", "RGBA", "U8", "", 72.0)
        root = doc.rootNode()
        for child in root.childNodes():
            root.removeChildNode(child)
        for layer in sorted(out.glob("*.bgra")):
            node = doc.createNode(layer.stem, "paintlayer")
            root.addChildNode(node, None)
            node.setPixelData(layer.read_bytes(), 0, 0, 1254, 1254)
            if layer.stem == "-2-stand" and (out / "7b-neck.bgra").exists():
                node.setVisible(False)
            node.setLocked(True)
        doc.refreshProjection()
        doc.waitForDone()
        if not doc.saveAs(path):
            raise RuntimeError("KRA save failed")
        doc.close()
        doc = app.openDocument(path)
        doc.waitForDone()
        if [n.name() for n in doc.rootNode().childNodes()] != [p.stem for p in sorted(out.glob("*.bgra"))]:
            raise RuntimeError("Layer order changed")
        for node in doc.rootNode().childNodes():
            (out / (node.name() + ".check")).write_bytes(bytes(node.pixelData(0, 0, 1254, 1254)))
        doc.close()
        (out / "done").touch()
    except Exception:
        (out / "error").write_text(traceback.format_exc())
    # Only the isolated batch process runs this plugin. All documents and
    # files are closed. Avoid interactive quit dialogs in the virtual display.
    os._exit(0 if (out / "done").exists() else 1)


if os.environ.get("PORTRAIT_JOB"):
    QTimer.singleShot(800, export)
