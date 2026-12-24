const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const PNG_DIR = path.join(ROOT, "pngs");
const IS_PNG = (name) => name.toLowerCase().endsWith(".png");

function naturalSort(a, b) {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
}

http.createServer((req, res) => {
  if (req.url === "/api/pngs") {
    const files = fs.existsSync(PNG_DIR)
      ? fs.readdirSync(PNG_DIR).filter(IS_PNG).sort(naturalSort)
      : [];
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify(files));
  }

  if (req.url.startsWith("/pngs/")) {
    const safeName = path.basename(decodeURIComponent(req.url.slice(6)));
    if (!IS_PNG(safeName)) {
      res.writeHead(404);
      return res.end("Not found");
    }
    const filePath = path.join(PNG_DIR, safeName);
    if (fs.existsSync(filePath)) {
      res.writeHead(200, { "Content-Type": "image/png" });
      return fs.createReadStream(filePath).pipe(res);
    }
  }

  res.writeHead(200, { "Content-Type": "text/html" });
  fs.createReadStream(path.join(ROOT, "index.html")).pipe(res);
}).listen(3000, () => console.log("http://localhost:3000"));
