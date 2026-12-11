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
import type { PostFrontmatter } from "@/content/schema";
import type { Locale } from "@/i18n/routing";

/** Uma vaga por frente forte; vaga sem artigo some. */
const HOME_SLOTS: PostFrontmatter["category"][] = ["arquitetura", "flutter", "ia"];

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const posts = await getPosts(locale);
  const latestByCategory = HOME_SLOTS.map((category) =>
    posts.find((p) => p.data.category === category),
  ).filter((p) => p !== undefined);

  return (
    <>
      <Container className="pt-6">
        <section className="px-corners px-frame [--frame:var(--color-cyan)]">
          <div className="px-corners relative overflow-hidden">
            {/* SVG estático com a própria animação: fica no cache e fora do HTML */}
            <Image
              src="/media/skyline-neon.svg"
              alt=""
              fill
              priority
              unoptimized
              className="object-cover object-bottom"
            />
            <div className="relative flex flex-wrap items-start gap-10 px-6 pt-10 pb-[200px] sm:px-14 sm:pt-14 sm:pb-[240px]">
              <div className="flex min-w-0 flex-[999_1_460px] flex-col gap-[18px]">
                <p className="m-0 font-[family-name:var(--font-terminal)] text-[24px] leading-none text-cyan">
                  {"> "}
                  {t("home.greeting")}
                  <span aria-hidden className="cursor">
                    _
                  </span>
                </p>

                <h1 className="m-0 max-w-[17ch] text-[clamp(34px,5vw,50px)] leading-[1.2] [word-spacing:0.12em] text-[#f4f2ff] [text-shadow:0_3px_0_#07060f,0_0_2px_#07060f]">
                  {t("home.headline")}
                </h1>

                <p className="m-0 max-w-[48ch] text-[17px] leading-[1.6] text-fg-prose">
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
                </div>
              </div>

              <figure className="m-0 flex w-[220px] flex-none flex-col gap-[6px]">
                <div className="px-corners px-frame [--frame:var(--color-magenta)]">
                  <div className="px-corners relative h-[250px]">
                    <Image
                      src="/media/gustavo.jpg"
                      alt={t("site.name")}
                      fill
                      priority
                      sizes="212px"
                      className="object-cover"
                    />
                  </div>
                </div>
                <figcaption className="bg-bg px-[10px] py-1 font-[family-name:var(--font-terminal)] text-[19px] text-fg">
                  <span aria-hidden className="text-cyan">
                    ●
                  </span>{" "}
                  {t("home.photoCaption")}
                </figcaption>
              </figure>
            </div>
          </div>
        </section>
      </Container>

      {posts.length ? (
        <Section className="pt-16 pb-[88px]">
          <SectionHead
            title={t("home.latest")}
            action={
              <Link
                href="/blog"
                className="text-[14px] font-medium text-cyan no-underline hover:text-cyan-soft"
              >
                {t("home.allPosts")} →
              </Link>
            }
          />
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {latestByCategory.map((post) => (
              <PostCard key={post.slug} post={post} summary={false} />
            ))}
          </div>
        </Section>
      ) : null}
    </>
  );
}
