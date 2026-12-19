import { type ReactNode } from "react";
import type { Language } from "@/lib/kare-types";
export interface AccessibilityPreferences {
  fontScale: number;
  highContrast: boolean;
  reducedMotion: boolean;
  lowBandwidth: boolean;
  narrationRate: number;
}
interface KareContextValue extends AccessibilityPreferences {
  language: Language;
  setLanguage: (language: Language) => void;
  updatePreferences: (patch: Partial<AccessibilityPreferences>) => void;
  t: (pt: string, en: string) => string;
}
export declare function KareProvider({
  children,
}: {
  children: ReactNode;
}): import("react").JSX.Element;
export declare function useKare(): KareContextValue;
export {};
