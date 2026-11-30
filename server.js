// Minimal static server: no API key and no external package required.
const http = require("http");
const fs = require("fs");
const path = require("path");
const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const mime = {
  ".html":"text/html; charset=utf-8",
  ".css":"text/css; charset=utf-8",
  ".js":"application/javascript; charset=utf-8",
  ".json":"application/json; charset=utf-8",
  ".svg":"image/svg+xml",
  ".png":"image/png",
  ".jpg":"image/jpeg",
  ".ico":"image/x-icon"
};
http.createServer((request,response)=>{
  const requested = decodeURIComponent(request.url.split("?")[0]);
  const safePath = path.normalize(requested).replace(/^(\.\.[/\\])+/, "");
  let filePath = path.join(ROOT,safePath === "/" ? "index.html" : safePath);
  if (!filePath.startsWith(ROOT)) {
    response.writeHead(403); response.end("Forbidden"); return;
  }
  fs.readFile(filePath,(error,data)=>{
    if(error){
      response.writeHead(404,{"Content-Type":"text/plain; charset=utf-8"});
      response.end("ChargeHub Saathi: page not found"); return;
    }
    response.writeHead(200,{"Content-Type":mime[path.extname(filePath)] || "application/octet-stream","Cache-Control":"no-store"});
    response.end(data);
  });
}).listen(PORT,"0.0.0.0",()=>console.log(`ChargeHub Saathi running on port ${PORT}`));
