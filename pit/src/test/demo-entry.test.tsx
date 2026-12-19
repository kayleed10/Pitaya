import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DemoExperience } from "@/components/demo-experience";

vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a> }));
vi.mock("@/components/kare-provider", () => ({ useKare: () => ({ language: "en", t: (_pt: string, en: string) => en, setLanguage: vi.fn(), updatePreferences: vi.fn(), fontScale: 1 }) }));
vi.mock("@/components/companion-panel", () => ({ CompanionPanel: () => null }));
afterEach(() => { cleanup(); localStorage.clear(); });

describe("Marlene demo entry", () => {
  it("requires the instruction screen before showing step-two questions", () => {
    render(<DemoExperience />);
    fireEvent.click(screen.getByRole("button", { name: /^Enter$/ }));
    fireEvent.click(screen.getByRole("button", { name: "Continue to diagnostic" }));
    expect(screen.getByRole("dialog", { name: "Before you begin" })).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Answer options" })).not.toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "I understand, start quiz" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Answer options" })).toBeInTheDocument();
  });
  it("enters at step one with a preloaded profile and no credential entry", () => {
    render(<DemoExperience />);
    expect(screen.getByLabelText("Profile name")).toHaveValue("Marlene");
    fireEvent.click(screen.getByRole("button", { name: /^Enter$/ }));
    expect(screen.getByText("Step 1 · Discover")).toBeInTheDocument();
    expect(screen.getByText(/Administration and office work · Finance and accounting/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Continue to diagnostic" })).toBeEnabled();
  });
  it("does not skip step one when a previous demo profile is stored", () => {
    localStorage.setItem("kare-demo-state", JSON.stringify({ profileId: "finance", completed: ["lesson-xls-sum"] }));
    render(<DemoExperience />);
    fireEvent.click(screen.getByRole("button", { name: /^Enter$/ }));
    expect(screen.getByText("Step 1 · Discover")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("kare-demo-state") ?? "{}").completed).toEqual([]);
  });
});