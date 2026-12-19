import type { JobListing } from "./kare-types";

export interface JobSearchQuery {
  keywords: string;
  location: string;
  workMode?: string;
}

export interface JobProvider {
  searchJobs(query: JobSearchQuery): Promise<JobListing[]>;
  getJobDetails?(jobId: string): Promise<JobListing>;
  isConfigured(): boolean;
}

/** LinkedIn and Glassdoor do not offer a general public job-search API for this use.
 * These adapters intentionally stay unconfigured until documented access and credentials exist. */
export class RestrictedJobProvider implements JobProvider {
  constructor(public readonly name: string) {}
  isConfigured() { return false; }
  async searchJobs(_query: JobSearchQuery): Promise<JobListing[]> { return []; }
}

export function externalJobSearch(provider: "linkedin" | "glassdoor", query: JobSearchQuery): string {
  const term = encodeURIComponent(`${query.keywords} ${query.location}`.trim());
  return provider === "linkedin"
    ? `https://www.linkedin.com/jobs/search/?keywords=${term}`
    : `https://www.glassdoor.com.br/Vaga/index.htm?query=${term}`;
}

export class DemoJobProvider implements JobProvider {
  constructor(private readonly jobs: JobListing[]) {}
  isConfigured() { return true; }
  async searchJobs(query: JobSearchQuery): Promise<JobListing[]> {
    const term = query.keywords.toLocaleLowerCase("pt-BR");
    if (!term) return this.jobs;
    return this.jobs.filter((job) => `${job.title} ${job.requiredSkills.join(" ")}`.toLocaleLowerCase("pt-BR").includes(term));
  }
}
