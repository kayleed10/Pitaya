import { describe, expect, it } from "vitest";
import { gardenAreas, gardenAreaProgress } from "@/lib/garden-areas";

describe("hard-skill garden progress", () => {
  it("groups spreadsheet practice under Microsoft tools and data analysis only", () => {
    expect(gardenAreas.map((area) => gardenAreaProgress(area, [], [], ["XLS-03"]).stage)).toEqual([3, 3, 1, 1]);
  });
  it("groups digital safety evidence without implying Microsoft or AI experience", () => {
    expect(gardenAreas.map((area) => gardenAreaProgress(area, [{ competencyId: "SEC-01", status: "demonstrated" }], [], []).stage)).toEqual([1, 1, 3, 1]);
  });
  it("shows credential fruit only in relevant categories", () => {
    expect(gardenAreas.map((area) => gardenAreaProgress(area, [], [{ competencyId: "DOC-05" }], []).stage)).toEqual([4, 1, 1, 1]);
  });
  it("shows practice evidence as growth rather than a credential", () => {
    expect(gardenAreas.map((area) => gardenAreaProgress(area, [{ competencyId: "CLD-04", status: "developing" }], [], []).stage)).toEqual([1, 1, 2, 1]);
  });
});