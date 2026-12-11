import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPosts } from "@/content/repository";
import { PostCard } from "@/design-system/patterns/post-card";
import { Prompt, Section } from "@/design-system/patterns/section";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "blog" });
  return { title: t("title"), description: t("lede") };
}

export default async function BlogPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const posts = await getPosts(locale);

  return (
    <Section className="pt-14 pb-[88px]">
      <div className="mb-9 grid gap-[14px]">
        <Prompt>ls ./blog</Prompt>
        <h1 className="m-0 text-[42px] leading-[1.15] font-normal tracking-[0.06em] [text-shadow:0_3px_0_#000]">
          {t("blog.title")}
        </h1>
        <p className="m-0 max-w-[58ch] text-[16.5px] text-fg-2">
          {t("blog.lede")}
        </p>
      </div>
      {posts.length ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      ) : (
        <p className="text-fg-2">{t("blog.empty")}</p>
      )}
    </Section>
  );
}
