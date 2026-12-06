import { describe, expect, it } from "vitest";
import { serializeJsonLd, SITE_JSON_LD } from "./json-ld";
import { SITE_APP_NAME, SITE_DESCRIPTION, SITE_URL } from "./site";

type Node = Record<string, unknown>;
const nodes = (SITE_JSON_LD as { "@graph": Node[] })["@graph"];

describe("site JSON-LD", () => {
  it("is one graph under a single schema.org context", () => {
    expect(SITE_JSON_LD["@context"]).toBe("https://schema.org");
    expect(nodes.every((n) => !("@context" in n))).toBe(true);
  });

  it("keeps the WebApplication with its required fields", () => {
    const app = nodes.find((n) => n["@type"] === "WebApplication");
    expect(app).toMatchObject({
      name: SITE_APP_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any (web browser)",
    });
  });

  it("edge 4: the WebSite is part of badcodes.dev and the author is its Person; the app sits in the WebSite", () => {
    const site = nodes.find((n) => n["@type"] === "WebSite");
    const app = nodes.find((n) => n["@type"] === "WebApplication");
    expect(site?.["@id"]).toBe(`${SITE_URL}/#website`);
    expect(site?.isPartOf).toEqual({ "@id": "https://badcodes.dev/#website" });
    expect(site?.author).toEqual({ "@id": "https://badcodes.dev/#person" });
    expect(app?.isPartOf).toEqual({ "@id": `${SITE_URL}/#website` });
    expect(app?.author).toEqual({ "@id": "https://badcodes.dev/#person" });
  });

  it("names the app as the README does", () => {
    expect(SITE_APP_NAME).toBe("Interactive F1");
  });

  it("serialises to JSON that parses back to the same object", () => {
    expect(JSON.parse(serializeJsonLd(SITE_JSON_LD))).toEqual(SITE_JSON_LD);
  });

  it("escapes < so a value cannot close the script element", () => {
    const html = serializeJsonLd({ name: "</script><script>alert(1)</script>" });
    expect(html).not.toContain("<");
    expect(html).toContain("\\u003c/script>");
    expect(JSON.parse(html)).toEqual({ name: "</script><script>alert(1)</script>" });
  });
});
