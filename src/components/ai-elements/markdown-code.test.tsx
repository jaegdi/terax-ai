import { describe, expect, it } from "vitest";

import { markdownCodeText } from "./markdown-code";

describe("markdownCodeText", () => {
  it("preserves text nested inside React children for HTML-wrapped code blocks", async () => {
    const React = await import("react");

    const text = markdownCodeText([
      "\n",
      React.createElement("span", { key: "a" }, 'const client = createClient("");'),
      "\n",
      React.createElement("span", { key: "b" }, 'await client.send({ id: "example" });'),
      "\n",
    ]);

    expect(text).toBe(
      '\nconst client = createClient("");\nawait client.send({ id: "example" });\n',
    );
  });
});

describe("MarkdownCode mermaid routing", () => {
  it("renders ```mermaid fences through the diagram block instead of plain code", async () => {
    const React = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { MarkdownCode } = await import("./markdown-code");

    const html = renderToStaticMarkup(
      React.createElement(MarkdownCode, {
        className: "language-mermaid",
        children: "graph TD\n  A-->B\n",
      }),
    );

    // SSR has no effect run, so the diagram is still loading.
    expect(html).toContain("Rendering diagram");
    expect(html).toContain("A--&gt;B");
  });
});
