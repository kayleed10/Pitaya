import htmlTemplates from "@/templates/components/saved-jobs-page.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { Link } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { BookmarkX, ExternalLink } from "lucide-react";
import { bootstrapQueryOptions } from "@/lib/kare.queries";
import { removeSavedJob } from "@/lib/jobs.functions";
import { jobForLanguage } from "@/lib/kare-content";
import { useKare } from "./kare-provider";
import { PageHeader } from "./page-header";
const renderHtml = createHtmlViews(htmlTemplates);
export function SavedJobsPage() {
  const { data } = useSuspenseQuery(bootstrapQueryOptions());
  const { t, language } = useKare();
  const remove = useServerFn(removeSavedJob);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: remove,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["kare-bootstrap"] }),
  });
  return renderHtml("SavedJobsPage", {
    PageHeader: PageHeader,
    t: t,
    conditional:
      data.savedJobs.length === 0
        ? renderHtml("SavedJobsPage-2", { t: t, Link: Link })
        : renderHtml("SavedJobsPage-3", {
            items: data.savedJobs.map((savedJob) => {
              const job = jobForLanguage(savedJob, language);
              return renderHtml("SavedJobsPage-4", {
                key: job.id,
                t: t,
                title: job.title,
                company: job.company,
                location: job.location,
                href: job.applicationUrl,
                ExternalLink: ExternalLink,
                onClick: () => mutation.mutate({ data: { jobId: job.id } }),
                BookmarkX: BookmarkX,
              });
            }),
          }),
  });
}
