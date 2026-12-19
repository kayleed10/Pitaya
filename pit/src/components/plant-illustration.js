import htmlTemplates from "@/templates/components/plant-illustration.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { useKare } from "./kare-provider";
const renderHtml = createHtmlViews(htmlTemplates);
export function PlantIllustration({ stage = 2, className = "w-32", label }) {
  const { t } = useKare();
  const safeStage = Math.max(0, Math.min(5, stage));
  return renderHtml("PlantIllustration", {
    className: className,
    aria_label: label ?? t("Planta de pitaya em crescimento", "Growing pitaya plant"),
    conditional:
      safeStage === 0
        ? renderHtml("PlantIllustration-2", {})
        : renderHtml("PlantIllustration-3", {
            conditional: safeStage >= 2 && renderHtml("PlantIllustration-4", {}),
            conditional2: safeStage === 2 && renderHtml("PlantIllustration-5", {}),
            conditional3:
              safeStage >= 3 &&
              renderHtml("PlantIllustration-6", {
                conditional:
                  safeStage === 3
                    ? renderHtml("PlantIllustration-7", {})
                    : renderHtml("PlantIllustration-8", {}),
                conditional2: safeStage === 3 && renderHtml("PlantIllustration-9", {}),
              }),
          }),
  });
}
