const http = require("http");
const fs = require("fs");
const path = require("path");
const root = process.cwd();
const port = Number(process.env.PORT || 3000);
const types = {".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".xml":"application/xml; charset=utf-8",".txt":"text/plain; charset=utf-8",".json":"application/json; charset=utf-8",".svg":"image/svg+xml"};
const server = http.createServer((req,res)=>{
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname); } catch { res.writeHead(400); return res.end("Bad request"); }
  const safe = path.resolve(root, "." + pathname);
  if (!safe.startsWith(root + path.sep) && safe !== root) { res.writeHead(403); return res.end("Forbidden"); }
  let file = safe;
  try { if (fs.statSync(file).isDirectory()) file = path.join(file, "index.html"); } catch {}
  if (!fs.existsSync(file) && !path.extname(file)) file = path.join(root, "index.html");
  if (!fs.existsSync(file)) { res.writeHead(404); return res.end("Not found"); }
  const ext = path.extname(file).toLowerCase();
  res.writeHead(200, {"Content-Type": types[ext] || "application/octet-stream", "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=31536000"});
  fs.createReadStream(file).pipe(res);
});
server.listen(port, "0.0.0.0", ()=>console.log("cold listening on " + port));