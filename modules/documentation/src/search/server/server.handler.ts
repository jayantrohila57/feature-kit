import { searchDocs } from "../search.rank";

export function searchDocumentation(request: Request) {
  const query = new URL(request.url).searchParams.get("query") ?? "";
  if (query.length > 200) return Response.json({ query, items: [] }, { status: 400 });
  return Response.json(searchDocs(query));
}
