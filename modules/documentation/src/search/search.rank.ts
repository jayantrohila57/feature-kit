import index from "./search.generated.json" with { type: "json" };
import type { SearchPage, SearchResponse } from "./search.types.ts";

type Document = (typeof index)[number];

// Public site pages can be searched without changing the authored MDX entries.
const publicPages: Document[] = [
  {
    url: "/pricing",
    title: "Pricing",
    context: "Project",
    description:
      "Feature Kit is free forever. Install, customize and use open-source kits without a Feature Kit subscription or license fee.",
    symbols: [],
    sections: [
      {
        title: "What’s included",
        anchor: "pricing-included",
        paragraphs: [
          "All published kits, components and plugins; editable source; single-app and monorepo installation.",
        ],
      },
      {
        title: "Open-source license",
        anchor: "pricing-license",
        paragraphs: [
          "MIT license. Free to use, modify and distribute, including commercial projects; third-party terms and costs still apply.",
        ],
      },
      {
        title: "Optional support",
        anchor: "pricing-funding",
        paragraphs: [
          "Voluntary GitHub sponsorship; every published capability is available to all.",
        ],
      },
    ],
  },
];
const installationAliases = ["install", "setup", "registry", "project setup", "getting started"];
const namedAliases: Record<string, string[]> = {
  "/docs/blocks/sign-in": ["login", "log in", "signin"],
  "/docs/blocks/sign-up": ["signup", "register account", "registration"],
  "/docs/installation": installationAliases,
  "/plugins/checkbox": ["checkbox", "form kit checkbox", "form checkbox", "checkbox binding"],
  "/docs/blocks": ["blocks", "block integration"],
  "/plugins": ["fields", "field plugins", "all plugins", "field catalog"],
  "/pricing": ["price", "cost", "free", "free forever", "pricing", "sponsorship"],
};

function normalize(value: string) {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}
function plain(value: string) {
  return value
    .replace(/<\/?([A-Za-z][\w.]*)[^>]*>/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}
function shorten(value: string) {
  const text = plain(value);
  if (text.length <= 160) return text;
  const boundary = text.lastIndexOf(" ", 157);
  return `${text.slice(0, boundary > 80 ? boundary : 157)}…`;
}
function aliases(document: Document) {
  const title = normalize(document.title);
  const context = document.context;
  const owner = context.startsWith("Field Kit")
    ? "field"
    : context.startsWith("Form Kit")
      ? "form"
      : context === "Components"
        ? "component"
        : "";
  return [
    ...(namedAliases[document.url] ?? []),
    ...(context === "Plugins" && document.url !== "/plugins"
      ? [
          `${title} plugin`,
          `${title} field`,
          `${title} binding`,
          `form kit ${title}`,
          `field kit ${title}`,
        ]
      : []),
    ...(owner ? [`${owner} ${title}`, `${title} ${owner}`] : []),
    ...(owner === "field" ? [`field kit ${title}`, `${title} plugin`, `${title} field`] : []),
    ...(owner === "form" ? [`form kit ${title}`, `${title} binding`, `form ${title} field`] : []),
    ...(owner === "component" ? [`${title} primitive`, `${title} ui`] : []),
  ];
}
function ownerOrder(document: Document) {
  if (document.context === "Components") return 0;
  if (document.context === "Plugins" || document.context.startsWith("Field Kit")) return 1;
  if (document.context.startsWith("Form Kit")) return 2;
  return 3;
}
function includesWords(value: string, words: string[]) {
  const tokens = normalize(value).split(" ");
  return words.every((word) =>
    tokens.some((token) => token === word || (word.length >= 4 && token.startsWith(word))),
  );
}
function rank(document: Document, query: string, words: string[], raw: string) {
  const title = normalize(document.title);
  if (title === query) return 1000;
  if (aliases(document).includes(query)) return 950;
  const code = document.symbols.some((symbol) => symbol.toLowerCase() === raw.toLowerCase());
  if (code && (/[A-Z.]/.test(raw.slice(1)) || /field$/i.test(raw))) {
    const base = normalize(raw.replace(/Field$/i, ""));
    if (title === base && document.context === "Plugins") return 900;
    if (title === base && document.context.startsWith("Field Kit")) return 900;
    if (title === base && document.context.startsWith("Form Kit")) return 875;
    return 850;
  }
  if (title.startsWith(query)) return 800;
  if (includesWords(title, words)) return 750;
  if (includesWords(`${document.title} ${document.context}`, words)) return 700;
  if (document.sections.some((section) => section.title && normalize(section.title) === query))
    return 650;
  if (document.sections.some((section) => section.title && includesWords(section.title, words)))
    return 600;
  if (code) return 550;
  if (includesWords(document.description, words)) return 450;
  if (
    document.sections.some((section) =>
      section.paragraphs.some((paragraph) => includesWords(paragraph, words)),
    )
  )
    return 250;
  return 0;
}
export function searchDocs(raw: string): SearchResponse {
  const query = normalize(raw);
  if (!query) return { query: raw, items: [] };
  const words = query.split(" ");
  const items: SearchPage[] = [...index, ...publicPages]
    .map((document) => ({ document, score: rank(document, query, words, raw.trim()) }))
    .filter(({ score }) => score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        ownerOrder(a.document) - ownerOrder(b.document) ||
        a.document.url.localeCompare(b.document.url),
    )
    .slice(0, 12)
    .map(({ document, score }) => {
      const matching = document.sections
        .filter(
          (section) =>
            section.anchor &&
            (includesWords(section.title, words) ||
              section.paragraphs.some((paragraph) => includesWords(paragraph, words))),
        )
        .sort(
          (a, b) => Number(includesWords(b.title, words)) - Number(includesWords(a.title, words)),
        );
      const excerpt =
        score >= 700
          ? document.description
          : (matching
              .flatMap((section) => section.paragraphs)
              .find((paragraph) => normalize(paragraph).includes(query)) ??
            matching[0]?.paragraphs[0] ??
            document.description);
      return {
        url: document.url,
        title: document.title,
        context:
          normalize(document.context) === normalize(document.title) ? "Kits" : document.context,
        excerpt: shorten(excerpt),
        headings:
          score >= 700
            ? []
            : matching.slice(0, 2).map((section) => ({
                url: `${document.url}#${section.anchor}`,
                title: plain(section.title),
                ...(section.paragraphs.length
                  ? {
                      excerpt: shorten(
                        section.paragraphs.find((paragraph) => includesWords(paragraph, words)) ??
                          section.paragraphs[0] ??
                          "",
                      ),
                    }
                  : {}),
              })),
      };
    });
  return { query: raw, items };
}
