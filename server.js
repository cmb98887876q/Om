const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const IMG_DIR = path.join(ROOT, "images");
const EXT_MAP = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg"
};

function isImage(name) {
  return Object.prototype.hasOwnProperty.call(EXT_MAP, path.extname(name).toLowerCase());
}

function naturalSort(a, b) {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
}

http.createServer((req, res) => {
  if (req.url === "/api/images") {
    const files = fs.existsSync(IMG_DIR)
      ? fs.readdirSync(IMG_DIR).filter(isImage).sort(naturalSort)
      : [];
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify(files));
  }

  if (req.url.startsWith("/images/")) {
    const safeName = path.basename(decodeURIComponent(req.url.slice(8)));
    const ext = path.extname(safeName).toLowerCase();
    if (!EXT_MAP[ext]) {
      res.writeHead(404);
      return res.end("Not found");
    }
    const filePath = path.join(IMG_DIR, safeName);
    if (fs.existsSync(filePath)) {
      res.writeHead(200, { "Content-Type": EXT_MAP[ext] });
      return fs.createReadStream(filePath).pipe(res);
    }
  }

  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  fs.createReadStream(path.join(ROOT, "index.html")).pipe(res);
}).listen(3000, () => console.log("http://localhost:3000"));
