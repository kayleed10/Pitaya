import htmlTemplates from "@/templates/components/workplace-assignment.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { expenseSheet, spreadsheetAssignments } from "@/lib/workplace-lessons";
import { useKare } from "./kare-provider";
const renderHtml = createHtmlViews(htmlTemplates);
export function WorkplaceAssignment({ competencyId }) {
  const { t, language } = useKare();
  const assignment = spreadsheetAssignments[competencyId];
  if (!assignment) return null;
  return renderHtml("WorkplaceAssignment", {
    t: t,
    content: assignment.title[language],
    content2: assignment.brief[language],
    content3: assignment.deliverable[language],
    tabIndex: 0,
    items: [
      t("Linha", "Row"),
      "A · ID",
      t("B · Área", "B · Department"),
      t("C · Status", "C · Status"),
      t("D · Valor (R$)", "D · Amount (R$)"),
      t("E · Data", "E · Date"),
      t("F · Comprovante", "F · Receipt"),
    ].map((header) => renderHtml("WorkplaceAssignment-2", { key: header, header: header })),
    items2: expenseSheet.map((row) =>
      renderHtml("WorkplaceAssignment-3", {
        key: row.row,
        row: row.row,
        id: row.id,
        conditional:
          row.department === "Finance" ? t("Financeiro", "Finance") : t("Operações", "Operations"),
        conditional2:
          row.status === "Approved" ? t("Aprovada", "Approved") : t("Pendente", "Pending"),
        content: row.amount.toLocaleString(language === "pt" ? "pt-BR" : "en-US", {
          minimumFractionDigits: 2,
        }),
        date: row.date,
        conditional3: row.receipt === "Yes" ? t("Sim", "Yes") : t("Não", "No"),
      }),
    ),
    items3: assignment.background.map((item) =>
      renderHtml("WorkplaceAssignment-4", { key: item.en, content: item[language] }),
    ),
  });
}
