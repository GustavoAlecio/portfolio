import type { CSSProperties, ReactNode } from "react";
import type { PostFrontmatter } from "@/content/schema";
import { categoryColor } from "@/design-system/components/pixel-cover";
import { cn } from "@/lib/cn";

const tones = {
  neutral: "border-line-strong bg-surface-2 text-fg-2",
  yellow: "border-yellow-line bg-yellow-wash text-yellow",
} as const;

export type PillTone = keyof typeof tones;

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
        "border px-[9px] py-[4px] text-[12.5px] leading-none font-medium",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** A cor da tag carrega categoria, não decoração: é a mesma da capa. */
export function CategoryTag({
  category,
  children,
}: {
  category: PostFrontmatter["category"];
  children: ReactNode;
}) {
  return (
    <span
      className="tag"
      style={{ "--tag": categoryColor[category] } as CSSProperties}
    >
      {children}
    </span>
  );
}
