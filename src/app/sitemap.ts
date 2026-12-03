import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** Every page route. `seo-routes.test.ts` walks `src/app` and fails if one is missing here. */
const SITEMAP_PATHS = ["/", "/tunnel"];

export default function sitemap(): MetadataRoute.Sitemap {
  return SITEMAP_PATHS.map((path) => ({ url: new URL(path, SITE_URL).href }));
}
