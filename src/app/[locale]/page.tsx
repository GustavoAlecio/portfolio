import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPosts } from "@/content/repository";
import { ButtonLink } from "@/design-system/components/button";
import { PostCard } from "@/design-system/patterns/post-card";
import {
  Container,
  Section,
  SectionHead,
} from "@/design-system/patterns/section";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const posts = await getPosts(locale);

  return (
    <>
      <Container className="pt-[56px] pb-[72px]">
        <div className="flex flex-wrap items-center gap-x-14 gap-y-10">
          <div className="grid min-w-0 flex-[999_1_520px] gap-[22px]">
            <p className="m-0 text-[16px] font-medium text-clay">
              {t("home.greeting")}
            </p>

            <h1 className="m-0 max-w-[18ch] text-[clamp(36px,5.4vw,58px)] leading-[1.05] font-bold tracking-[-0.035em] text-balance">
              {t("home.headlineStart")}{" "}
              {/* em CJK a quebra cai em qualquer caractere e partiria o termo ao meio */}
              <span className="whitespace-nowrap">
                {t("home.headlineAccent")}
              </span>
              {t("home.headlineEnd")}
            </h1>

            <p className="m-0 max-w-[54ch] text-[18px] leading-[1.6] text-fg-2">
              {t("home.lede")}
            </p>

            {/* mandar para um índice vazio é pior que não oferecer o link */}
            <div className="flex flex-wrap items-center gap-3">
              <ButtonLink href="/sobre" variant="primary">
                {t("home.ctaAbout")}
              </ButtonLink>
              {posts.length ? (
                <ButtonLink href="/blog">{t("home.ctaBlog")}</ButtonLink>
              ) : null}
              <span className="ml-[6px] inline-flex items-center gap-2 text-[14px] font-medium text-teal">
                <span
                  aria-hidden
                  className="size-2 shrink-0 rounded-full bg-teal-solid"
                />
                {t("home.available")}
              </span>
            </div>
          </div>

          <figure className="m-0 grid max-w-[340px] flex-[1_1_260px] gap-3">
            <div className="relative aspect-4/5 rotate-[1.5deg] overflow-hidden rounded-[20px] bg-recess shadow-[0_24px_48px_-24px_rgba(60,40,20,0.45)]">
              <Image
                src="/media/gustavo.jpg"
                alt={t("site.name")}
                fill
                priority
                sizes="(max-width: 900px) 80vw, 340px"
                className="object-cover"
              />
            </div>
            <figcaption className="pl-1 text-[13px] text-fg-3">
              {t("home.photoCaption")}
            </figcaption>
          </figure>
        </div>
      </Container>

      {posts.length ? (
        <Section className="pb-[88px]">
          <SectionHead
            title={t("home.latest")}
            action={
              <Link
                href="/blog"
                className="text-[14px] font-medium text-teal no-underline hover:text-teal-deep"
              >
                {t("home.allPosts")} →
              </Link>
            }
          />
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {posts.slice(0, 3).map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        </Section>
      ) : null}
    </>
  );
}
