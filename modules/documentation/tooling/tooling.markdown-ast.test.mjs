import assert from "node:assert/strict";
import { test } from "node:test";
import { attributes, literal } from "./tooling.markdown-ast.mjs";

test("only static JSON-compatible MDX expressions are accepted", () => {
  assert.deepEqual(
    literal({ type: "ArrayExpression", elements: [{ type: "Literal", value: "field-text" }] }),
    ["field-text"],
  );
  for (const node of [
    { type: "CallExpression" },
    { type: "ArrowFunctionExpression" },
    { type: "Identifier", name: "globalThis" },
    { type: "TemplateLiteral" },
    { type: "ObjectExpression", properties: [{ type: "SpreadElement" }] },
  ])
    assert.throws(() => literal(node));
  assert.throws(() => attributes({ attributes: [{ type: "mdxJsxExpressionAttribute" }] }));
});
