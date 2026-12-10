import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Espaçamento sempre no eixo, nunca shorthand: `padding: 62px 0` numa classe
 * que também carrega o recuo horizontal zera o eixo errado na cascata.
 */
export function Container({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto max-w-[1080px] px-[26px]", className)}>
      {children}
    </div>
  );
}

export function Section({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  // só padding inferior: o espaço superior vem do bloco anterior, senão as
  // seções empilham 62 + 62 e abrem um vão de 124 px entre elas
  return (
    <section className={cn("pb-[62px]", className)}>
      <Container>{children}</Container>
    </section>
  );
}

export function SectionHead({
  title,
  lede,
  action,
}: {
  title: string;
  lede?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-7 grid gap-[11px]">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h2 className="m-0 text-[clamp(24px,3.2vw,34px)] leading-[1.14] font-bold tracking-[-0.03em] text-balance">
          {title}
        </h2>
        {action}
      </div>
      {lede ? (
        <p className="m-0 max-w-[58ch] text-[16.5px] text-fg-2">{lede}</p>
      ) : null}
    </div>
  );
}
