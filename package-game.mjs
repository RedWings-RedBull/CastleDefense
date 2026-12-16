// Offline build with native ES modules. No bundler or runtime server required.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const root = dirname(fileURLToPath(import.meta.url));
const read = (file) => readFileSync(resolve(root, file), "utf8");
const data = (mime, bytes) =>
  "data:" + mime + ";base64," + bytes.toString("base64");
const asset = (path) =>
  data(
    path.endsWith("woff2") ? "font/woff2" : "image/png",
    readFileSync(resolve(root, path)),
  );
const imports = {},
  textures = {};
function include(name) {
  if (imports["gh-" + name]) return;
  const module = read(name)
    .replace(/from\s*['"]\.\/([\w.\/-]+)['"]/g, (_, file) => {
      include(file);
      return `from "gh-${file}"`;
    })
    .replace(/['"](assets\/[\w-]+\.png)['"]/g, (_, file) => {
      textures[file] = asset(file);
      return `document.getElementById("embedded-${file}").src`;
    });
  imports["gh-" + name] = data("text/javascript", Buffer.from(module));
}
include("main.mjs");
const css = read("game.css").replace(
  /url\(["']?(assets\/[^"')]+)["']?\)/g,
  (_, path) => `url("${asset(path)}")`,
);
const licenses = [
  "vendor/THREE-LICENSE.txt",
  "assets/Cinzel-LICENSE.txt",
  "assets/Source-Sans-LICENSE.txt",
]
  .map(read)
  .join("\n");
const html = read("index.html")
  .replace(/<link\s+rel="preload"[^>]*>\s*/g, "")
  .replace(/<link\s+rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`)
  .replace(
    /<script\s+type="module"[^>]*><\/script>/,
    () => `<script type="importmap">${JSON.stringify({ imports })}</script>
<script type="module">import "gh-main.mjs";</script>`,
  )
  .replace(
    "</body>",
    () =>
      Object.entries(textures)
        .map(
          ([name, uri]) =>
            `<img hidden id="embedded-${name}" alt="" src="${uri}">`,
        )
        .join("") + `<!--\n${licenses}\n--></body>`,
  );
writeFileSync(resolve(root, "Greyhaven.html"), html);
console.log(
  "Packaged",
  Object.keys(imports).length,
  "modules in Greyhaven.html,",
  Math.round(html.length / 1e5) / 10,
  "MB",
);
