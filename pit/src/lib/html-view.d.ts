import type { ReactElement } from "react";
/** Render a local HTML template with React state, values and handlers. */
export function createHtmlViews(
  html: string,
): (id: string, bindings?: Record<string, unknown>) => ReactElement;
