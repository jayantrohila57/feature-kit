export type SearchHeading = { url: string; title: string; excerpt?: string };
export type SearchPage = {
  url: string;
  title: string;
  context: string;
  excerpt: string;
  headings: SearchHeading[];
};
export type SearchResponse = { query: string; items: SearchPage[] };
