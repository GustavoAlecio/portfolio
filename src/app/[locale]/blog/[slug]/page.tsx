import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { formatDate } from "@/lib/format";
import { extractHeadings, Mdx } from "@/content/mdx";
import {
  getAvailableLocales,
  getPost,
  getPostSlugs,
  getRelatedPosts,
} from "@/content/repository";
import { CategoryTag } from "@/design-system/components/pill";
import { PixelCover } from "@/design-system/components/pixel-cover";
import { PostCard } from "@/design-system/patterns/post-card";
import { BlockTitle, Container } from "@/design-system/patterns/section";
import { htmlLang, locales, routing, type Locale } from "@/i18n/routing";

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  return locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getPost(locale, slug);
  if (!post) return {};

  // hreflang só para os locales em que a tradução existe de fato
  const available = await getAvailableLocales("posts", slug);
  return {
    title: post.data.title,
    description: post.data.summary,
    alternates: {
      languages: Object.fromEntries(
        available.map((l) => [
          htmlLang[l],
          l === routing.defaultLocale ? `/blog/${slug}` : `/${l}/blog/${slug}`,
        ]),
      ),
    },
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const [post, t] = await Promise.all([
    getPost(locale, slug),
    getTranslations(),
  ]);
  if (!post) notFound();

  const headings = extractHeadings(post.body);
  const related = await getRelatedPosts(locale, slug, post.data.category);

  return (
    <>
      <div className="reading-progress" aria-hidden />
      <Container className="pt-6 pb-[62px]">
        <div className="px-corners px-frame mb-10">
          <div className="px-corners aspect-160/48">
            <PixelCover slug={slug} category={post.data.category} />
          </div>
        </div>
        <div className="grid items-start gap-11 lg:grid-cols-[minmax(0,1fr)_216px]">
          <article className="min-w-0">
            <header className="mb-[30px] border-b border-line-strong pb-[30px]">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <CategoryTag category={post.data.category}>
                  {t(`blog.categories.${post.data.category}`)}
                </CategoryTag>
                <span className="label">
                  {formatDate(post.data.publishedAt, locale)}
                  {" · "}
                  {t("blog.readingTime", { minutes: post.readingMinutes })}
                </span>
              </div>

              <h1 className="m-0 mb-[18px] max-w-[30ch] font-sans text-[clamp(28px,3.6vw,40px)] leading-[1.2] font-semibold tracking-[-0.02em] text-balance">
                {post.data.title}
              </h1>

              <p className="m-0 max-w-[60ch] text-[18px] leading-[1.6] text-fg-2">
                {post.data.summary}
              </p>

              {post.isFallback ? (
                <div className="mt-5 flex items-start gap-3 border border-yellow-line bg-yellow-wash px-4 py-[13px] text-[14.5px] text-fg-2">
                  <b className="pt-[3px] text-[13px] font-semibold whitespace-nowrap text-yellow">
                    {t("blog.fallbackLabel")}
                  </b>
                  <span>{t("blog.fallbackNotice")}</span>
                </div>
              ) : null}
            </header>

            <div className="prose">
              <Mdx source={post.body} />
            </div>

            {related.length > 0 ? (
              <section className="mt-[62px]">
                <BlockTitle>{t("blog.related")}</BlockTitle>
                <div className="grid gap-5 sm:grid-cols-2">
                  {related.map((item) => (
                    <PostCard key={item.slug} post={item} />
                  ))}
                </div>
              </section>
            ) : null}
          </article>

          {headings.length > 1 ? (
            <aside className="grid gap-[11px] lg:sticky lg:top-[84px]">
              <span className="kicker">
                <span className="text-magenta">{"// "}</span>
                {t("blog.onThisPage")}
              </span>
              <ol className="m-0 grid list-none gap-[2px] border-l-2 border-line-strong p-0">
                {headings.map((h) => (
                  <li key={h.id}>
                    <a
                      href={`#${h.id}`}
                      className="-ml-[2px] block border-l-2 border-transparent py-[6px] pl-[14px] text-sm text-fg-2 no-underline transition-[color,border-color] duration-200 ease-ui hover:border-cyan hover:text-fg"
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ol>
            </aside>
          ) : null}
        </div>
      </Container>
    </>
  );
}
