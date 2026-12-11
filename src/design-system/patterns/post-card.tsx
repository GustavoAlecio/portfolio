import type { CSSProperties } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Post } from "@/content/schema";
import { CategoryTag, Pill } from "@/design-system/components/pill";
import { categoryColor, PixelCover } from "@/design-system/components/pixel-cover";
import { Link } from "@/i18n/navigation";
import { formatDate } from "@/lib/format";

export function PostCard({
  post,
  summary = true,
}: {
  post: Post;
  summary?: boolean;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const { data } = post;

  return (
    <Link
      href={{ pathname: "/blog/[slug]", params: { slug: post.slug } }}
      style={{ "--cat": categoryColor[data.category] } as CSSProperties}
      className="reveal group px-corners px-frame block no-underline transition-[background] duration-200 ease-ui hover:[--frame:var(--cat)]"
    >
      <div className="px-corners flex flex-col bg-surface">
        <div className="aspect-160/64 border-b-2 border-(--cat)">
          <PixelCover seed={post.slug} category={data.category} />
        </div>
        <div className="flex flex-col gap-[10px] px-[22px] pt-5 pb-[22px]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="label">
              {formatDate(data.publishedAt, locale)}
              {" · "}
              {t("blog.readingTime", { minutes: post.readingMinutes })}
            </span>
            <span className="flex flex-wrap gap-[6px]">
              {/* o índice também avisa: senão o leitor abre esperando o próprio idioma */}
              {post.isFallback ? (
                <Pill tone="yellow">{t("blog.fallbackLabel")}</Pill>
              ) : null}
              <CategoryTag category={data.category}>
                {t(`blog.categories.${data.category}`)}
              </CategoryTag>
            </span>
          </div>
          <h3 className="m-0 text-[18px] leading-[1.32] font-semibold text-fg">
            {data.title}
          </h3>
          {summary ? (
            <p className="m-0 text-[14.5px] leading-[1.55] text-fg-2">
              {data.summary}
            </p>
          ) : null}
          <span className="inline-flex items-center gap-[7px] text-[14px] font-medium text-cyan transition-[gap] duration-200 ease-ui group-hover:gap-3">
            {t("blog.read")} →
          </span>
        </div>
      </div>
    </Link>
  );
}
