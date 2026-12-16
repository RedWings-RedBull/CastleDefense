import http from "node:http";
import { readFile } from "node:fs/promises";
const types = {
  html: "text/html",
  js: "text/javascript",
  mjs: "text/javascript",
  woff2: "font/woff2",
  css: "text/css",
  png: "image/png",
};
const port = Number(process.env.PORT || 4181);
const root = new URL(".", import.meta.url);
http
  .createServer(async (req, res) => {
    const { pathname } = new URL(req.url, "http://localhost");
    const path = pathname === "/" ? "index.html" : pathname.slice(1);
    try {
      if (
        !/^(?:(?:vendor|assets)\/)?[a-zA-Z0-9_.-]+\.(?:html|m?js|woff2|css|png)$/.test(
          path,
        )
      )
        throw Error();
      const content = await readFile(new URL(path, root));
      res.writeHead(200, {
        "Content-Type": types[path.split(".").at(-1)],
        "Cache-Control": "no-cache",
      });
      res.end(content);
    } catch {
      res.writeHead(404);
      res.end("Not found");
    }
  })
  .listen(port, "127.0.0.1", () =>
    console.log("Greyhaven is ready at http://127.0.0.1:" + port),
  );
