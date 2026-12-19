import htmlTemplates from "@/templates/components/kare-brand.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { Sprout } from "lucide-react";
import homeIcon from "@/assets/kare-pitaya-transparent.asset.json";
const renderHtml = createHtmlViews(htmlTemplates);
export function PitayaMark({ className = "size-10" }) {
  return renderHtml("PitayaMark", { className: className });
}
export function Logo({ compact = false }) {
  return renderHtml("Logo", {
    src: homeIcon.url,
    width: 48,
    height: 48,
    conditional: !compact && renderHtml("Logo-2", {}),
  });
}
export function BotanicalCorner({ className = "" }) {
  return renderHtml("BotanicalCorner", { className: `pointer-events-none ${className}` });
}
export function EmptyGardenIcon() {
  return renderHtml("EmptyGardenIcon", { Sprout: Sprout });
}
