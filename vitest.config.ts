import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = path.dirname(fileURLToPath(import.meta.url));

/**
 * The ESM `module` build of a package that has no `exports` map, or null when it has one (then
 * Vite's own resolution already picks the right build). Found from the package's resolved main
 * file, because a package with an `exports` map may not export its package.json.
 */
function esmBuildWithoutExports(name: string): string | null {
  let dir = path.dirname(createRequire(import.meta.url).resolve(name));
  for (;;) {
    try {
      const packageJson = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8"));
      if (packageJson.name === name) return packageJson.exports || !packageJson.module ? null : path.join(dir, packageJson.module);
    } catch {
      // No package.json at this level: keep walking up.
    }
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

// @react-three/fiber has no `exports` map and Vitest resolves no `module` field, so tests got its
// CommonJS build, which calls require("three"). three r187 deprecates that with a warning, and it
// put a second three (three.cjs) beside the ESM one the tests import. Point the bare import at the
// package's own ESM `module` build and let Vite transform it (Node would read that .js as
// CommonJS), so every test sees one three, through `import`.
const r3fEsm = esmBuildWithoutExports("@react-three/fiber");

export default defineConfig({
  resolve: {
    alias: [
      { find: "@", replacement: path.join(root, "src") },
      ...(r3fEsm ? [{ find: /^@react-three\/fiber$/, replacement: r3fEsm }] : []),
    ],
  },
  test: {
    include: ["src/**/*.test.ts", "scripts/**/*.test.ts"],
    exclude: ["node_modules", ".next", ".claude/worktrees/**"],
    environment: "node",
    server: { deps: { inline: ["@react-three/fiber"] } },
  },
});
