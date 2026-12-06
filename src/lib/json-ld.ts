import { graph, siteNode, webApplication } from "./seo-kit";
import { SITE_APP_NAME, SITE_DESCRIPTION, SITE_URL } from "./site";

/**
 * The site's schema.org graph, rendered once by the root layout: the f1.badcodes.dev WebSite (part of
 * badcodes.dev, authored by its Person; both ids are defined on badcodes.dev) and the app in it.
 */
export const SITE_JSON_LD = graph(
  siteNode({ url: SITE_URL, name: SITE_APP_NAME, description: SITE_DESCRIPTION }),
  webApplication({
    url: SITE_URL,
    name: SITE_APP_NAME,
    description: SITE_DESCRIPTION,
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any (web browser)",
  }),
);

/**
 * JSON for a `<script type="application/ld+json">` body. Every `<` is written as its JSON unicode
 * escape (a backslash, then u003c), which JSON reads back as the same character, so no value can
 * close the script element early.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
