import { describe, expect, it } from "vitest";
import { demoJobs } from "@/lib/kare-content";
import { DemoJobProvider, RestrictedJobProvider } from "@/lib/job-providers";

describe("job provider fallback", () => {
  it("returns no listings when restricted access is not configured", async () => {
    const provider = new RestrictedJobProvider("LinkedIn");
    expect(provider.isConfigured()).toBe(false);
    expect(await provider.searchJobs({ keywords: "administrativo", location: "Perus" })).toEqual([]);
  });
  it("labels every fallback listing as demonstration data", async () => {
    const provider = new DemoJobProvider(demoJobs);
    const results = await provider.searchJobs({ keywords: "financeiro", location: "Perus" });
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((job) => job.isDemo && job.source.includes("demonstração"))).toBe(true);
  });
});
