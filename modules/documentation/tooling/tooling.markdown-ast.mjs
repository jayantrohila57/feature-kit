// Extract only static JSON-compatible attributes; never evaluate MDX.
export function literal(node) {
  if (
    node.type === "Literal" &&
    (node.value === null || ["string", "number", "boolean"].includes(typeof node.value))
  )
    return node.value;
  if (node.type === "ArrayExpression") return node.elements.map(literal);
  if (node.type === "ObjectExpression")
    return Object.fromEntries(
      node.properties.map((property) => {
        if (
          property.type !== "Property" ||
          property.computed ||
          property.kind !== "init" ||
          property.method ||
          property.shorthand
        )
          throw new Error("Unsupported MDX object property");
        const key = property.key.type === "Identifier" ? property.key.name : literal(property.key);
        if (typeof key !== "string" || ["__proto__", "constructor", "prototype"].includes(key))
          throw new Error("Unsupported MDX object key");
        return [key, literal(property.value)];
      }),
    );
  throw new Error(`Unsupported MDX expression: ${node.type}`);
}
export function attributes(node) {
  return Object.fromEntries(
    node.attributes
      .map((attribute) => {
        if (attribute.type !== "mdxJsxAttribute")
          throw new Error("MDX spread attributes are not supported");
        const value = attribute.value;
        if (value === null) return [attribute.name, true];
        if (typeof value === "string") return [attribute.name, value];
        const body = value.data?.estree?.body;
        if (body?.length !== 1 || body[0].type !== "ExpressionStatement")
          throw new Error("Expected one static MDX expression");
        return [attribute.name, literal(body[0].expression)];
      })
      .sort(([a], [b]) => a.localeCompare(b)),
  );
}
export function walk(node, visit) {
  visit(node);
  for (const child of node.children ?? []) walk(child, visit);
}
export function cleanText(node) {
  if (node.type === "text" || node.type === "inlineCode") return node.value;
  if (node.type === "image") return node.alt ?? "";
  if (node.type === "code") return "";
  if (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") {
    const props = attributes(node);
    return [props.title, props.description, ...node.children.map(cleanText)]
      .filter((value) => typeof value === "string")
      .join(" ");
  }
  return (node.children ?? [])
    .map(cleanText)
    .join(node.type === "paragraph" || node.type === "heading" ? "" : " ");
}
export function codeSymbols(code) {
  return [
    ...new Set(
      code.match(
        /\b(?:[A-Z][A-Za-z0-9]+|[a-z][a-z0-9]+[A-Z][A-Za-z0-9]*)(?:\.[A-Za-z][A-Za-z0-9]*)?\b/g,
      ) ?? [],
    ),
  ];
}
