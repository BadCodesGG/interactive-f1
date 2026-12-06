import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SITE_URL } from "@/lib/site";
import robots from "./robots";
import sitemap from "./sitemap";

const appDir = path.join(process.cwd(), "src", "app");

/** Every page route under src/app, from its folder path: route groups dropped, `page.tsx` at the root is "/". */
function pageRoutes(rel = ""): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(path.join(appDir, rel), { withFileTypes: true })) {
    if (entry.isDirectory()) out.push(...pageRoutes(rel ? `${rel}/${entry.name}` : entry.name));
    else if (entry.name === "page.tsx") {
      const segments = rel.split("/").filter((s) => s && !/^\(.*\)$/.test(s));
      out.push(`/${segments.join("/")}`);
    }
  }
  return out.sort();
}

describe("sitemap", () => {
  const urls = sitemap().map((e) => e.url);

  it("lists every page route, once", () => {
    const routes = pageRoutes();
    expect(routes).toEqual(["/", "/tunnel"]);
    expect(urls).toHaveLength(routes.length);
    expect(urls.map((u) => new URL(u).pathname).sort()).toEqual(routes);
  });

  it("every url is absolute on the site's own origin", () => {
    for (const url of urls) {
      expect(url.startsWith(`${SITE_URL}/`)).toBe(true);
      expect(new URL(url).origin).toBe(SITE_URL);
    }
  });

  it("names no dynamic or private segment", () => {
    for (const url of urls) expect(url).not.toMatch(/\[|\]|\(|\)|\/api\//);
  });
});

describe("robots", () => {
  it("allows every crawler everywhere but the key rewrite target, and points at the sitemap", () => {
    const r = robots();
    expect(r.rules).toContainEqual({ userAgent: "*", allow: "/", disallow: ["/indexnow/"] });
    expect(r.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});
