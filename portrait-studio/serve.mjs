// Expose only named player projects, study references and shared scenes.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const art = new Map([
  ...[6,7,8].map(i=>[`/sheet${i}.png`,`assets/ren3/sheet${i}.png`]),
  ...[3,4,5].map(i=>[`/sheet${i}.png`,`assets/ren2/sheet${i}.png`]),
  ...[0,1,2].map(i=>[`/sheet${i}.png`,`assets/atelier/sheet${i}.png`]),
  ["/ren.json","assets/ren/project.json"],
  ["/noa.json","assets/noa/project.json"],
  ["/projection.json","assets/three-quarter/lark-r3/projection.json"],
  ["/review-original.png","assets/three-quarter/lark/harbour.png"],
  ["/review-study.png","assets/three-quarter/lark-r2/harbour.png"],
  ["/expression.png","assets/three-quarter/lark-r2/face.png"],
  ["/lark.json","assets/three-quarter/lark/project.json"],
  ["/pilot.json","assets/front/relaxed/dye-r3/custom.json"],
  ["/harbour.png","assets/shared/scenes-r1/harbour.png"],
  ["/woodland.png","assets/shared/scenes-r1/woodland.png"],
]);
const files = new Map([
  ["/Trainer-Studio.html","text/html"],
  ...[0,1,2,3,4,5,6,7,8].map(i=>[`/sheet${i}.png`,"image/png"]),
  ["/atelier.html","text/html"],["/atelier.css","text/css"],
  ["/atelier.mjs","text/javascript"],["/atelier-fit.mjs","text/javascript"],
  ["/ren.json","application/json"],
  ["/noa.json","application/json"],
  ["/projection.json","application/json"],
  ["/projection.mjs","text/javascript"],
  ["/critique.html","text/html"],
  ["/critique.mjs","text/javascript"],
  ["/critique.css","text/css"],
  ["/review-original.png","image/png"],
  ["/review-study.png","image/png"],
  ["/expression.png","image/png"],
  ["/expression.mjs","text/javascript"],
  ["/finish.mjs","text/javascript"],
  ["/lark.json","application/json"],
  ["/player.html","text/html"],
  ["/player.css","text/css"],
  ["/player.mjs","text/javascript"],
  ["/layer-paint.mjs","text/javascript"],
  ["/choices.mjs","text/javascript"],
  ["/color-panel.mjs","text/javascript"],
  ["/pilot.json","application/json"],
  ["/harbour.png","image/png"],
  ["/woodland.png","image/png"],
  ["/", "text/html"],
  ["/studio.css", "text/css"],
  ["/studio.mjs", "text/javascript"],
  ["/geometry.mjs", "text/javascript"],
  ["/effects.mjs", "text/javascript"],
  ["/colors.mjs", "text/javascript"],
  ["/iris.mjs", "text/javascript"],
  ["/eyes.mjs", "text/javascript"],
  ["/profile.mjs", "text/javascript"],
  ["/production.mjs", "text/javascript"],
]);
const server = createServer(async (req, res) => {
  const type = files.get(req.url);
  if (req.method !== "GET" || !type) {
    res.writeHead(404).end();
    return;
  }
  try {
    const data = await readFile(
      new URL(
        art.get(req.url) ?? (req.url === "/" ? "index.html" : req.url.slice(1)),
        import.meta.url,
      ),
    );
    res
      .writeHead(200, {
        "Content-Type": type + "; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
      })
      .end(data);
  } catch {
    res.writeHead(500).end();
  }
});
server.listen(Number(process.argv[2] ?? 4173), "127.0.0.1", () => {
  console.log("http://127.0.0.1:" + server.address().port + "/");
});
