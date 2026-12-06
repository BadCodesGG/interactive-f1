import { credits } from "@/data/credits";
import { f1Copy, f1Groups } from "@/data/f1";
import { facts2026 } from "@/data/facts-2026";
import { llmsFullTxt, llmsTxt, ROOT_URL } from "@/lib/seo-kit";
import { SITE_APP_NAME, SITE_DESCRIPTION, SITE_URL } from "@/lib/site";

// One content source: these are the same modules the home page renders (`facts2026`, `credits`, the
// 2026 copy book), so the plain-text files cannot drift from the page.

/** /llms.txt: what the site is and where to read more. */
export function llmsIndex(): string {
  return llmsTxt({
    name: SITE_APP_NAME,
    summary: SITE_DESCRIPTION,
    details: credits.regulations,
    sections: [
      {
        title: "Pages",
        links: [
          { title: "The exploded car", url: `${SITE_URL}/`, description: "pull a 2026 F1 car apart, part by part, with the 2026 rule changes" },
          { title: "Wind tunnel", url: `${SITE_URL}/tunnel`, description: "swap wings and floor and watch the airflow and the lap time change" },
          { title: "Full text", url: `${SITE_URL}/llms-full.txt`, description: "the home page's copy as plain Markdown" },
        ],
      },
      {
        title: "About the author",
        links: [{ title: "badcodes.dev", url: ROOT_URL, description: "the other apps by the same author" }],
      },
    ],
  });
}

/** /llms-full.txt: the home page's copy itself. */
export function llmsFull(): string {
  return llmsFullTxt({
    name: SITE_APP_NAME,
    summary: SITE_DESCRIPTION,
    details: credits.regulations,
    sections: [
      {
        title: "2026 in numbers",
        entries: facts2026.map((f) => ({ title: f.title, url: f.source, body: f.body })),
      },
      ...Object.entries(f1Groups).map(([id, group]) => ({
        title: group.label,
        entries: [
          { title: group.label, body: group.blurb },
          ...Object.values(f1Copy)
            .filter((part) => part.group === id)
            .map((part) => ({ title: part.label, body: `${part.summary} ${part.function}` })),
        ],
      })),
    ],
  });
}
