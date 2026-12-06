import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { credits } from "@/data/credits";
import { facts2026 } from "@/data/facts-2026";
import { AI_CRAWLERS } from "@/lib/seo-kit";
import { SITE_URL } from "@/lib/site";
import { GET as getLlms } from "./llms.txt/route";
import { GET as getLlmsFull } from "./llms-full.txt/route";
import { GET as getKey } from "./indexnow/[key]/route";
import Page from "./page";
import robots from "./robots";
import nextConfig from "../../next.config";

/** Markup to plain text: tags dropped, the entities React writes decoded, whitespace collapsed. */
function text(markup: string): string {
  return markup
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");
}

const html = renderToStaticMarkup(createElement(Page));

describe("home page", () => {
  it("edge 1: the server HTML has exactly one <h1>", () => {
    expect((html.match(/<h1[\s>]/g) ?? []).length).toBe(1);
  });
});

describe("robots", () => {
  const r = robots();
  const rules = (Array.isArray(r.rules) ? r.rules : [r.rules]) as { userAgent: string; allow?: string; disallow?: string[] }[];

  it("edge 2: all 11 AI crawlers are allowed, each in a group of its own", () => {
    expect(AI_CRAWLERS).toHaveLength(11);
    for (const bot of AI_CRAWLERS) {
      const group = rules.find((g) => g.userAgent === bot);
      expect(group, bot).toBeDefined();
      expect(group?.allow).toBe("/");
    }
  });

  it("edge 2: the key rewrite target stays closed in every group, and the sitemap is on the production host", () => {
    for (const g of rules) expect(g.disallow, g.userAgent).toEqual(["/indexnow/"]);
    expect(r.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});

describe("llms.txt and llms-full.txt", () => {
  it("edge 3: llms-full.txt carries the home page's visible text, from the same source", async () => {
    const visible = text(html);
    const full = await (await getLlmsFull()).text();
    for (const f of facts2026) {
      expect(visible, f.title).toContain(f.body);
      expect(full, f.title).toContain(f.body);
    }
    expect(visible).toContain(credits.regulations);
    expect(full).toContain(credits.regulations);
  });

  it("llms.txt names the site and links its full text", async () => {
    const res = await getLlms();
    expect(res.status).toBe(200);
    const body = await res.text();
    expect(body).toContain(`${SITE_URL}/llms-full.txt`);
    expect(body).toContain("https://badcodes.dev");
  });
});

describe("indexnow key route", () => {
  afterEach(() => vi.unstubAllEnvs());

  const call = (key: string) => getKey(new Request(`${SITE_URL}/${key}.txt`), { params: Promise.resolve({ key }) });

  it("edge 5: 404s when INDEXNOW_KEY is unset", async () => {
    vi.stubEnv("INDEXNOW_KEY", "");
    expect((await call("abcdefgh12345678")).status).toBe(404);
  });

  it("edge 5: 404s on a wrong key, serves the right one", async () => {
    vi.stubEnv("INDEXNOW_KEY", "abcdefgh12345678");
    expect((await call("zzzzzzzz12345678")).status).toBe(404);
    const ok = await call("abcdefgh12345678");
    expect(ok.status).toBe(200);
    expect(await ok.text()).toBe("abcdefgh12345678");
  });

  it("edge 5: the rewrite targets the key route, and /llms-full.txt is a route of its own", async () => {
    const rewrites = (await nextConfig.rewrites?.()) as { source: string; destination: string }[];
    expect(rewrites).toEqual([{ source: "/:key([A-Za-z0-9-]{8,128}).txt", destination: "/indexnow/:key" }]);
    expect((await getLlmsFull()).status).toBe(200);
  });
});
