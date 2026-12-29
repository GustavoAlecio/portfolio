import { cache } from "react";
import type { PostFrontmatter } from "@/content/schema";
import { drawCover } from "@/design-system/components/cover-scenes";
import { cn } from "@/lib/cn";

/**
 * Capa desenhada em código, em cover-scenes.ts: cada artigo tem a sua cena, e o
 * que ainda não tem usa a da categoria. Vai embutida no HTML como PNG de ~2 KB.
 */

type Category = PostFrontmatter["category"];

export const categoryColor: Record<Category, string> = {
  flutter: "var(--color-cyan)",
  arquitetura: "var(--color-magenta)",
  seguranca: "var(--color-rose)",
  infra: "var(--color-yellow)",
  performance: "var(--color-violet)",
  ia: "var(--color-lime)",
};

const coverUrl = cache(
  (slug: string, category: Category) =>
    `data:image/png;base64,${drawCover(slug, category).toPng().toString("base64")}`,
);

export function PixelCover({
  slug,
  category,
  className,
}: {
  slug: string;
  category: Category;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      style={{ backgroundImage: `url(${coverUrl(slug, category)})` }}
      className={cn("h-full w-full bg-cover bg-center [image-rendering:pixelated]", className)}
    />
  );
}
