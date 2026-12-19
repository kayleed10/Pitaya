import htmlTemplates from "@/templates/routes/recursos.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink, Globe2, MapPin } from "lucide-react";
import { Logo } from "@/components/kare-brand";
import { useKare } from "@/components/kare-provider";

const renderHtml = createHtmlViews(htmlTemplates);

const resources = [
  {
    name: "Escola do Trabalhador 4.0",
    pt: "Cursos gratuitos oferecidos pelo Governo do Estado de São Paulo. Consulte disponibilidade e regras no site oficial.",
    en: "Free courses offered by the São Paulo State Government. Check availability and rules on the official website.",
    url: "https://escoladotrabalhador40.com.br/",
  },
  {
    name: "Fundação Bradesco — Escola Virtual",
    pt: "Cursos on-line gratuitos de tecnologia e desenvolvimento profissional.",
    en: "Free online courses in technology and professional development.",
    url: "https://www.ev.org.br/",
  },
  {
    name: "CATE",
    pt: "Centro de Apoio ao Trabalho e Empreendedorismo da Prefeitura de São Paulo. Consulte unidades e serviços atualizados.",
    en: "The São Paulo City Government’s Work and Entrepreneurship Support Center. Check current locations and services.",
    url: "https://prefeitura.sp.gov.br/web/trabalho_emprego/w/cate",
  },
  {
    name: "CEU Perus",
    pt: "Equipamento público da região de Perus. Consulte diretamente a programação e a disponibilidade de atividades digitais.",
    en: "A public facility in the Perus area. Check its program and digital activity availability directly.",
    url: "https://prefeitura.sp.gov.br/web/cultura/w/ceu/279452",
  },
];
export const Route = createFileRoute("/recursos")({
  component: ResourcesPage,
  head: () => ({
    meta: [
      { title: "Recursos na comunidade | Pitaya" },
      {
        name: "description",
        content: "Recursos públicos de aprendizagem digital e emprego em São Paulo.",
      },
      { property: "og:title", content: "Recursos na comunidade | Pitaya" },
      {
        property: "og:description",
        content: "Recursos públicos de aprendizagem digital e emprego em São Paulo.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
function ResourcesPage() {
  const { t, language, setLanguage } = useKare();
  return renderHtml("ResourcesPage", {
    Link: Link,
    Logo: Logo,
    onClick: () => setLanguage(language === "pt" ? "en" : "pt"),
    t: t,
    Globe2: Globe2,
    conditional: language === "pt" ? "EN" : "PT",
    Link2: Link,
    ArrowLeft: ArrowLeft,
    items: resources.map((resource) =>
      renderHtml("ResourcesPage-2", {
        key: resource.name,
        MapPin: MapPin,
        name: resource.name,
        content: t(resource.pt, resource.en),
        href: resource.url,
        t: t,
        ExternalLink: ExternalLink,
      }),
    ),
  });
}
