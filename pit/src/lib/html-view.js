import { parseDocument } from "htmlparser2";
import { createElement, Fragment } from "react";

// HTML is trusted, local application source; dynamic values stay ordinary React
// values (never interpreted as HTML). The same parser runs in SSR and browser.
const names = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  autocomplete: "autoComplete",
  autofocus: "autoFocus",
  maxlength: "maxLength",
  minlength: "minLength",
  fetchpriority: "fetchPriority",
  readonly: "readOnly",
  crossorigin: "crossOrigin",
  "stroke-width": "strokeWidth",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
  "stroke-dasharray": "strokeDasharray",
  "fill-rule": "fillRule",
  "clip-rule": "clipRule",
  "stop-color": "stopColor",
  "stop-opacity": "stopOpacity",
  "fill-opacity": "fillOpacity",
  "stroke-opacity": "strokeOpacity",
  colspan: "colSpan",
  rowspan: "rowSpan",
};
const propName = (name) => names[name] || name;
const tokens = (value = "") => value.trim().split(/\s+/).filter(Boolean);
const isTag = (node) => node.type === "tag" || node.type === "script" || node.type === "style";
const meaningful = (node) => isTag(node) || (node.type === "text" && node.data.trim() !== "");
const textContent = (node) =>
  node.type === "text" ? node.data : (node.children || []).map(textContent).join("");

function renderNode(node, bindings) {
  if (node.type === "text") return node.data.trim();
  const attrs = node.attribs || {};
  const name = node.name;

  // These three helpers do not create wrapper elements in the rendered DOM.
  if (name === "pitaya-slot") return bindings[attrs.name];
  if (name === "pitaya-literal") return textContent(node);
  if (name === "pitaya-text") return bindings.t(textContent(node), attrs["data-en"]);

  const props = {};
  const booleanNames = new Set(tokens(attrs["data-pitaya-true"]));
  const translatedNames = new Set(tokens(attrs["data-pitaya-translate"]));

  for (const [attribute, value] of Object.entries(attrs)) {
    if (attribute.startsWith("data-pitaya-")) continue;
    if (booleanNames.has(attribute)) props[propName(attribute)] = true;
    else if (translatedNames.has(attribute))
      props[propName(attribute)] = bindings.t(value, attrs["data-pitaya-en-" + attribute]);
    else props[propName(attribute)] = value;
  }
  for (const pair of tokens(attrs["data-pitaya-bind"])) {
    const colon = pair.indexOf(":");
    props[propName(pair.slice(0, colon))] = bindings[pair.slice(colon + 1)];
  }

  const type =
    name === "pitaya-fragment"
      ? Fragment
      : attrs["data-pitaya-component"]
        ? bindings[attrs["data-pitaya-component"]]
        : name;
  if (!type) throw new Error("Missing component binding: " + attrs["data-pitaya-component"]);

  const children = (node.children || [])
    .filter(meaningful)
    .map((child) => renderNode(child, bindings));
  return createElement(type, props, ...children);
}

/**
 * Parse editable local HTML once per module. Each template is selected by ID
 * and receives current state, translated text, callbacks and React components.
 */
export function createHtmlViews(html) {
  // XML mode keeps exact SVG & attribute casing and preserves the author’s
  // element structure without inserting implicit table/body elements.
  const document = parseDocument(html, { xmlMode: true, decodeEntities: true });
  const templates = new Map();
  for (const node of document.children) {
    if (node.name !== "template") continue;
    const id = node.attribs.id;
    if (!id || templates.has(id)) throw new Error("Missing or duplicate HTML template ID: " + id);
    const roots = node.children.filter(meaningful);
    if (roots.length !== 1) throw new Error("HTML template must have one root: " + id);
    templates.set(id, roots[0]);
  }
  return (id, bindings = {}) => {
    const root = templates.get(id);
    if (!root) throw new Error("Unknown HTML template: " + id);
    return renderNode(root, bindings);
  };
}
