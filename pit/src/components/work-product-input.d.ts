import type { KareQuestion } from "@/lib/kare-types";
export declare function WorkProductInput({
  question,
  value,
  onChange,
  disabled,
}: {
  question: KareQuestion;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
}): import("react").JSX.Element | null;
