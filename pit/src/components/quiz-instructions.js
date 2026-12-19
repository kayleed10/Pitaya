import htmlTemplates from "@/templates/components/quiz-instructions.html?raw";
import { createHtmlViews } from "@/lib/html-view";
import { useRef } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight } from "lucide-react";
import { useKare } from "./kare-provider";
const renderHtml = createHtmlViews(htmlTemplates);
export function QuizInstructions({ onStart, continueLabel }) {
  const { t, language, setLanguage } = useKare();
  const heading = useRef(null);
  const steps = [
    t(
      "Leia a pergunta e observe a imagem, quando houver. Você pode usar o botão de áudio para ouvir a pergunta e as respostas.",
      "Read the question and look at the picture, if there is one. You can use the audio button to hear the question and answers.",
    ),
    t(
      "Toque ou clique em uma resposta. Sua escolha ficará destacada. Você pode mudar de ideia antes de continuar.",
      "Tap or click one answer. Your choice will be highlighted. You can change your mind before continuing.",
    ),
    t(
      `Pressione “${continueLabel}” para ir à próxima pergunta. Se não souber, escolha “Ainda não sei”.`,
      `Press “${continueLabel}” to move to the next question. If you are unsure, choose “I don’t know yet”.`,
    ),
  ];
  return renderHtml("QuizInstructions", {
    Dialog_Root: Dialog.Root,
    Dialog_Portal: Dialog.Portal,
    Dialog_Overlay: Dialog.Overlay,
    Dialog_Content: Dialog.Content,
    onOpenAutoFocus: (event) => {
      event.preventDefault();
      heading.current?.focus();
    },
    onEscapeKeyDown: (event) => event.preventDefault(),
    onPointerDownOutside: (event) => event.preventDefault(),
    t: t,
    onClick: () => setLanguage(language === "pt" ? "en" : "pt"),
    conditional: language === "pt" ? "EN" : "PT",
    Dialog_Title: Dialog.Title,
    ref: heading,
    tabIndex: -1,
    Dialog_Description: Dialog.Description,
    items: steps.map((step, index) =>
      renderHtml("QuizInstructions-2", { key: index, conditional: index + 1, step: step }),
    ),
    onClick2: onStart,
    ArrowRight: ArrowRight,
  });
}
