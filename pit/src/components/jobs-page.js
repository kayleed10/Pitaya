import htmlTemplates from "@/templates/components/jobs-page.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Bookmark,
  BookmarkCheck,
  BriefcaseBusiness,
  ExternalLink,
  MapPin,
  Search,
} from "lucide-react";
import { demoJobs, jobForLanguage } from "@/lib/kare-content";
import { bootstrapQueryOptions } from "@/lib/kare.queries";
import { saveJob } from "@/lib/jobs.functions";
import { useKare } from "./kare-provider";
import { PageHeader } from "./page-header";
const renderHtml = createHtmlViews(htmlTemplates);
export function JobsPage({ query, mode, onSearch }) {
  const { data } = useSuspenseQuery(bootstrapQueryOptions());
  const { t, language } = useKare();
  const [term, setTerm] = useState(query);
  const [workMode, setWorkMode] = useState(mode);
  const save = useServerFn(saveJob);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: save,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["kare-bootstrap"] }),
  });
  const locale = language === "pt" ? "pt-BR" : "en-US";
  const jobs = demoJobs
    .map((original) => ({ original, job: jobForLanguage(original, language) }))
    .filter(
      ({ original, job }) =>
        (!query ||
          `${job.title} ${job.requiredSkills.join(" ")}`
            .toLocaleLowerCase(locale)
            .includes(query.toLocaleLowerCase(locale))) &&
        (!mode || original.workMode === mode),
    );
  const submit = (event) => {
    event.preventDefault();
    onSearch(term, workMode);
  };
  return renderHtml("JobsPage", {
    PageHeader: PageHeader,
    t: t,
    Link: Link,
    Bookmark: Bookmark,
    length: data.savedJobs.length,
    onSubmit: submit,
    value: term,
    onChange: (event) => setTerm(event.target.value),
    value2: workMode,
    onChange2: (event) => setWorkMode(event.target.value),
    Search: Search,
    conditional:
      jobs.length === 0
        ? renderHtml("JobsPage-2", {
            BriefcaseBusiness: BriefcaseBusiness,
            t: t,
            onClick: () => {
              setTerm("");
              setWorkMode("");
              onSearch("", "");
            },
          })
        : renderHtml("JobsPage-3", {
            items: jobs.map(({ original, job }) => {
              const saved = data.savedJobs.some((item) => item.id === job.id);
              return renderHtml("JobsPage-4", {
                key: job.id,
                t: t,
                title: job.title,
                company: job.company,
                disabled: saved || mutation.isPending,
                onClick: () => mutation.mutate({ data: { job: original } }),
                conditional: saved
                  ? renderHtml("JobsPage-5", { BookmarkCheck: BookmarkCheck })
                  : renderHtml("JobsPage-6", { Bookmark: Bookmark }),
                conditional2: saved ? t("Salva", "Saved") : t("Salvar", "Save"),
                MapPin: MapPin,
                location: job.location,
                workMode: job.workMode,
                employmentType: job.employmentType,
                content: job.matchedCompetencies.join(" · "),
                content2: job.developmentSkills.join(" · "),
                Link: Link,
                params: { jobId: job.id },
                href: job.applicationUrl,
                ExternalLink: ExternalLink,
              });
            }),
          }),
  });
}
