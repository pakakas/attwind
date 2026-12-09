import { readFileSync, writeFileSync } from "fs";
import { dirname, join, relative } from "path";

const file = join(process.cwd(), "node_modules/bun-plugin-svelte/src/index.ts");
const transformModule = join(import.meta.dirname, "src", "transformSvelte.ts");

const TARGET = "const sourceText = await Bun.file(path).text();";
const PATCHED = "const sourceText = await transformSvelte(await Bun.file(path).text(), path);";

const code = readFileSync(file, "utf-8");

const specifier = relative(dirname(file), transformModule).replace(/\\/g, "/");
const importLine = `import transformSvelte from "${specifier}";\n`;
const hasCorrectImport = code.includes(importLine);

if (hasCorrectImport && code.includes(PATCHED)) {
  console.log("✓ bun-plugin-svelte sudah ter-patch");
} else {
  let next = code.replace(/^import transformSvelte from "[^"]+";\n/m, "");

  if (!next.includes(PATCHED)) {
    if (!next.includes(TARGET)) throw new Error("patch bun-plugin-svelte: baris target tidak ditemukan");
    next = next.replace(TARGET, PATCHED);
  }

  writeFileSync(file, importLine + next);
  console.log("✓ bun-plugin-svelte patched");
}
