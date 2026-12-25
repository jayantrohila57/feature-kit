import { createFromSource } from "@packages/fumadocs/search/server";
import { source } from "../../content/index";
export const { GET: searchDocumentation } = createFromSource(source);
