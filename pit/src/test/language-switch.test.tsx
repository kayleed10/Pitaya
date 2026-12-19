import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KareProvider, useKare } from "@/components/kare-provider";

vi.mock("@tanstack/react-router", () => ({ useLocation: () => "/" }));

function LanguageControl() {
  const { language, setLanguage, t } = useKare();
  return <>
    <button onClick={() => setLanguage(language === "pt" ? "en" : "pt")}>{language === "pt" ? "EN" : "PT"}</button>
    <p>{t("Olá", "Hello")}</p>
  </>;
}

afterEach(() => { cleanup(); localStorage.clear(); });

describe("restored language preferences", () => {
  it.each(["pt", "en"])("allows repeated switches after restoring %s", (language) => {
    localStorage.setItem("kare-ui-preferences", JSON.stringify({ language, fontScale: 1.125 }));
    render(<KareProvider><LanguageControl /></KareProvider>);
    for (let index = 0; index < 4; index++) {
      const current = index % 2 === 0 ? language : language === "pt" ? "en" : "pt";
      fireEvent.click(screen.getByRole("button", { name: current === "pt" ? "EN" : "PT" }));
      expect(screen.getByText(current === "pt" ? "Hello" : "Olá")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: current === "pt" ? "PT" : "EN" })).toBeInTheDocument();
      expect(JSON.parse(localStorage.getItem("kare-ui-preferences") ?? "{}")).toMatchObject({ language: current === "pt" ? "en" : "pt", fontScale: 1.125 });
    }
  });
});