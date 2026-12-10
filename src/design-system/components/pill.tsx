import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** A cor da pill carrega categoria, não decoração. */
const tones = {
  neutral: "bg-recess text-fg-2",
  teal: "bg-teal-wash text-teal",
  clay: "bg-clay-wash text-clay",
  amber: "bg-amber-wash text-amber",
  rose: "bg-rose-wash text-rose",
} as const;

export type PillTone = keyof typeof tones;

/** Categoria de artigo → tom. Mudar aqui muda o site inteiro. */
export const categoryTone: Record<string, PillTone> = {
  flutter: "teal",
  arquitetura: "clay",
  performance: "amber",
  seguranca: "rose",
  infra: "neutral",
};

export function Pill({
  tone = "neutral",
  children,
  className,
}: {
  tone?: PillTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "rounded-full px-[10px] py-[4px] text-[12px] leading-none font-semibold",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
