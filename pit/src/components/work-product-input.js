import htmlTemplates from "@/templates/components/work-product-input.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { useKare } from "./kare-provider";
const renderHtml = createHtmlViews(htmlTemplates);
export function WorkProductInput({ question, value, onChange, disabled }) {
  const { language, t } = useKare();
  const product = question.workProduct;
  if (!product) return null;
  return renderHtml("WorkProductInput", {
    htmlFor: `work-${question.id}`,
    content: product.label[language],
    conditional: product.unit === "money" ? "(R$)" : "",
    id: `work-hint-${question.id}`,
    t: t,
    id2: `work-${question.id}`,
    aria_describedby: `work-hint-${question.id}`,
    value: value,
    onChange: (event) => onChange(event.target.value),
    disabled: disabled,
  });
}
