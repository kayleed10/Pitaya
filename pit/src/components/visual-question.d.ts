import type { KareQuestion } from "@/lib/kare-types";
export declare function VisualQuestion({
  question,
  selected,
  onSelect,
  disabled,
}: {
  question: KareQuestion;
  selected?: string;
  onSelect: (option: string) => void;
  disabled?: boolean;
}): import("react").JSX.Element;
