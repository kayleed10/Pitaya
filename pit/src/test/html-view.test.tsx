import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createHtmlViews } from "@/lib/html-view";

afterEach(cleanup);

describe("editable HTML templates", () => {
  const renderHtml = createHtmlViews(`
    <template id="Example">
      <section class="card-botanical">
        <h1><pitaya-text data-en="Hello">Olá</pitaya-text></h1>
        <p><pitaya-literal>Name: </pitaya-literal><pitaya-slot name="name"></pitaya-slot></p>
        <button type="button" aria-label="Abrir" data-pitaya-en-aria-label="Open"
          data-pitaya-translate="aria-label" data-pitaya-bind="onClick:onOpen">
          <pitaya-text data-en="Open">Abrir</pitaya-text>
        </button>
        <svg viewBox="0 0 24 24"><path stroke-width="2" d="M0 0"></path></svg>
      </section>
    </template>
  `);

  it("keeps classes, markup, exact spacing, and SVG attributes", () => {
    const { container } = render(
      renderHtml("Example", { t: (pt: string) => pt, name: "Marlene", onOpen: vi.fn() }),
    );
    expect(screen.getByRole("heading")).toHaveTextContent("Olá");
    expect(container.querySelector("section")).toHaveClass("card-botanical");
    expect(container.querySelector("p")?.textContent).toBe("Name: Marlene");
    expect(container.querySelector("path")).toHaveAttribute("stroke-width", "2");
  });

  it("translates editable text and attributes and binds real event handlers", () => {
    const onOpen = vi.fn();
    render(renderHtml("Example", { t: (_pt: string, en: string) => en, name: "Marlene", onOpen }));
    expect(screen.getByRole("heading")).toHaveTextContent("Hello");
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    expect(onOpen).toHaveBeenCalledOnce();
  });

  it("renders dynamic values as text, not injected HTML", () => {
    const { container } = render(
      renderHtml("Example", {
        t: (pt: string) => pt,
        name: "<img src=x>",
        onOpen: vi.fn(),
      }),
    );
    expect(container.querySelector("p")?.textContent).toBe("Name: <img src=x>");
    expect(container.querySelector("img")).toBeNull();
  });
});
