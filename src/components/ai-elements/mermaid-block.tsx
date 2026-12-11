"use client";

import { useEffect, useId, useState } from "react";

import { ChatCodeBlock } from "./chat-code";

type RenderState =
  | { kind: "loading" }
  | { kind: "svg"; svg: string }
  | { kind: "error"; message: string };

/**
 * Renders a ```mermaid fence to SVG with the Streamdown Mermaid plugin.
 * The plugin is loaded on demand so the diagram engine stays out of the
 * initial bundle. Mermaid runs with `securityLevel: "strict"`, which sanitizes
 * the SVG it emits. On a syntax error the source is shown as a code block.
 */
export function MermaidBlock({ code }: { code: string }) {
  const reactId = useId();
  const [state, setState] = useState<RenderState>({ kind: "loading" });

  useEffect(() => {
    let alive = true;
    setState({ kind: "loading" });
    const id = `mermaid-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
    const dark = document.documentElement.classList.contains("dark");
    import("@streamdown/mermaid")
      .then(({ mermaid }) =>
        mermaid
          .getMermaid({ theme: dark ? "dark" : "default" })
          .render(id, code),
      )
      .then(({ svg }) => {
        if (alive) setState({ kind: "svg", svg });
      })
      .catch((error: unknown) => {
        if (alive) {
          setState({
            kind: "error",
            message: error instanceof Error ? error.message : String(error),
          });
        }
      });
    return () => {
      alive = false;
    };
  }, [code, reactId]);

  if (state.kind === "svg") {
    return (
      <div
        className="my-3 flex justify-center overflow-x-auto rounded-md border border-border/60 bg-card/40 p-4 [&_svg]:h-auto [&_svg]:max-w-full"
        data-streamdown="mermaid-block"
        // Mermaid's strict mode sanitizes this SVG before it is returned.
        dangerouslySetInnerHTML={{ __html: state.svg }}
      />
    );
  }

  return (
    <div>
      {state.kind === "error" && (
        <p role="alert" className="mb-1 text-xs text-destructive">
          Mermaid: {state.message}
        </p>
      )}
      {state.kind === "loading" && (
        <p className="mb-1 text-xs text-muted-foreground">Rendering diagram…</p>
      )}
      <ChatCodeBlock code={code} lang="mermaid" />
    </div>
  );
}
