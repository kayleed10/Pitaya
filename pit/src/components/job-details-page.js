import htmlTemplates from "@/templates/components/job-details-page.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink, GraduationCap, MapPin } from "lucide-react";
import { demoJobs, jobForLanguage } from "@/lib/kare-content";
import { externalJobSearch } from "@/lib/job-providers";
import { useKare } from "./kare-provider";
import { PageHeader } from "./page-header";
const renderHtml = createHtmlViews(htmlTemplates);
export function JobDetailsPage({ jobId }) {
  const { t, language } = useKare();
  const original = demoJobs.find((item) => item.id === jobId);
  if (!original) return renderHtml("JobDetailsPage", { t: t, Link: Link });
  const job = jobForLanguage(original, language);
  return renderHtml("JobDetailsPage-2", {
    Link: Link,
    ArrowLeft: ArrowLeft,
    t: t,
    PageHeader: PageHeader,
    title: job.title,
    description: job.company,
    MapPin: MapPin,
    location: job.location,
    workMode: job.workMode,
    employmentType: job.employmentType,
    description2: job.description,
    items: job.requiredSkills.map((skill) =>
      renderHtml("JobDetailsPage-3", { key: skill, skill: skill }),
    ),
    GraduationCap: GraduationCap,
    href: job.applicationUrl,
    ExternalLink: ExternalLink,
    href2: externalJobSearch("glassdoor", { keywords: original.title, location: "São Paulo" }),
    ExternalLink2: ExternalLink,
    source: job.source,
  });
}
