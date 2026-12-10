import type { ComponentProps, ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

const base =
  "inline-flex items-center gap-2 text-[15px] font-semibold " +
  "px-[22px] py-[12px] rounded-full border no-underline cursor-pointer " +
  "transition-[color,border-color,box-shadow,transform,background] duration-200 ease-ui";

const variants = {
  primary:
    "bg-fg border-fg text-surface hover:bg-teal-deep hover:border-teal-deep",
  outline:
    "bg-transparent border-line-strong text-fg hover:border-teal-line hover:text-teal hover:bg-surface",
} as const;

type Variant = keyof typeof variants;

export function Button({
  variant = "outline",
  className,
  children,
  ...rest
}: ComponentProps<"button"> & { variant?: Variant; children: ReactNode }) {
  return (
    <button className={cn(base, variants[variant], className)} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "outline",
  className,
  children,
  ...rest
}: ComponentProps<typeof Link> & { variant?: Variant; children: ReactNode }) {
  return (
    <Link className={cn(base, variants[variant], className)} {...rest}>
      {children}
    </Link>
  );
}

export function ButtonAnchor({
  variant = "outline",
  className,
  children,
  ...rest
}: ComponentProps<"a"> & { variant?: Variant; children: ReactNode }) {
  return (
    <a className={cn(base, variants[variant], className)} {...rest}>
      {children}
    </a>
  );
}
