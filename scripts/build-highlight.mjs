// Builds the browser bundle for highlight.js and copies the theme stylesheet
// into the WebComposer site assets. Run with `npm run build:highlight`.
import { build } from "esbuild";
import { copyFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const jsOut = path.join(root, "assets", "js", "highlight.min.js");
const cssOut = path.join(root, "assets", "css", "highlight.css");

const { version } = JSON.parse(
  await readFile(path.join(root, "node_modules", "highlight.js", "package.json"), "utf8")
);

await build({
  entryPoints: [path.join(root, "scripts", "highlight-entry.cjs")],
  bundle: true,
  minify: true,
  format: "iife",
  globalName: "hljs",
  target: ["es2018"],
  legalComments: "none",
  banner: {
    js: `/*! highlight.js v${version} (BSD-3-Clause) with the glang language definition */`
  },
  outfile: jsOut
});

await mkdir(path.dirname(cssOut), { recursive: true });
await copyFile(
  path.join(root, "node_modules", "highlight.js", "styles", "github-dark.min.css"),
  cssOut
);

console.log(`Built ${path.relative(root, jsOut)} and ${path.relative(root, cssOut)}`);
