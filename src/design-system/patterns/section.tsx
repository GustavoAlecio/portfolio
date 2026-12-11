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
    <div className={cn("mx-auto max-w-[1120px] px-6", className)}>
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
        <h2 className="m-0 text-[clamp(24px,3vw,30px)] leading-[1.2] text-balance">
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

/** Linha de terminal acima do título: o "> ls ./blog_" do protótipo. */
export function Prompt({ children }: { children: string }) {
  return (
    <p className="m-0 font-mono text-[14px] text-cyan">
      {"> "}
      {children}
      <span aria-hidden className="cursor">
        _
      </span>
    </p>
  );
}

/** Título de bloco: "//" magenta, texto em pixel e a linha até a borda. */
export function BlockTitle({ children }: { children: string }) {
  return (
    <h2 className="m-0 mb-5 flex items-center gap-[14px] text-[22px] leading-[1.2]">
      <span aria-hidden className="text-magenta">
        {"//"}
      </span>
      {children}
      <span aria-hidden className="h-[2px] flex-1 bg-line-strong" />
    </h2>
  );
}
