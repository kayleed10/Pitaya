import htmlTemplates from "@/templates/components/lia-illustration.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import portrait from "@/assets/lia-black-hair.asset.json";
import { useKare } from "./kare-provider";
const renderHtml = createHtmlViews(htmlTemplates);
export function LiaIllustration({ className = "w-full", small = false }) {
  const { t } = useKare();
  return renderHtml("LiaIllustration", {
    className: `object-contain ${className}`,
    src: portrait.url,
    width: 1173,
    height: 1341,
    t: t,
    fetchPriority: small ? "auto" : "high",
  });
}
