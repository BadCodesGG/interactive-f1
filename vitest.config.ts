import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = path.dirname(fileURLToPath(import.meta.url));

// @react-three/fiber has no `exports` map and Vitest resolves no `module` field, so tests got its
// CommonJS build, which calls require("three"). three r187 deprecates that with a warning, and it
// put a second three (three.cjs) beside the ESM one the tests import. Point the bare import at the
// package's own ESM `module` build and let Vite transform it (Node would read that .js as
// CommonJS), so every test sees one three, through `import`.
const r3fPackage = createRequire(import.meta.url).resolve("@react-three/fiber/package.json");
const r3fEsm = path.join(path.dirname(r3fPackage), JSON.parse(readFileSync(r3fPackage, "utf8")).module);

export default defineConfig({
  resolve: {
    alias: [
      { find: "@", replacement: path.join(root, "src") },
      { find: /^@react-three\/fiber$/, replacement: r3fEsm },
    ],
  },
  test: {
    include: ["src/**/*.test.ts", "scripts/**/*.test.ts"],
    exclude: ["node_modules", ".next", ".claude/worktrees/**"],
    environment: "node",
    server: { deps: { inline: ["@react-three/fiber"] } },
  },
});
