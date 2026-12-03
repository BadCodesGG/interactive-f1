import { describe, expect, it } from "vitest";
import { serializeJsonLd, SITE_JSON_LD } from "./json-ld";
import { SITE_APP_NAME, SITE_DESCRIPTION, SITE_URL } from "./site";

describe("site JSON-LD", () => {
  it("is a schema.org WebApplication with the required fields", () => {
    expect(SITE_JSON_LD).toEqual({
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: SITE_APP_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      author: { "@type": "Organization", name: "BadCodes", url: "https://badcodes.dev" },
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any (web browser)",
    });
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
