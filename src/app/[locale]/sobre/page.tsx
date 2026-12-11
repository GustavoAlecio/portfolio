import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Mdx } from "@/content/mdx";
import { getAbout } from "@/content/repository";
import { ButtonAnchor } from "@/design-system/components/button";
import { Pill } from "@/design-system/components/pill";
import {
  BlockTitle,
  Container,
  Prompt,
} from "@/design-system/patterns/section";
import { getPathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { siteUrl } from "@/lib/format";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const [t, about] = await Promise.all([
    getTranslations({ locale }),
    getAbout(locale),
  ]);
  if (!about) return { title: t("about.title") };
  return {
    title: { absolute: `${t("site.name")} — ${about.data.headline}` },
    description: about.data.description,
  };
}

const CHIP =
  "border border-line-strong bg-surface-2 px-[10px] py-[6px] text-[13px] font-medium text-fg-2 no-underline transition-colors duration-200 ease-ui hover:border-cyan hover:text-cyan";

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, about] = await Promise.all([getTranslations(), getAbout(locale)]);
  if (!about) notFound();

  const { data } = about;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: t("site.name"),
    jobTitle: data.headline,
    description: data.description,
    url: new URL(getPathname({ href: "/sobre", locale }), siteUrl()).toString(),
    image: new URL("/media/gustavo.jpg", siteUrl()).toString(),
    email: `mailto:${data.email}`,
    address: { "@type": "PostalAddress", addressLocality: data.location },
    sameAs: data.links.map((l) => l.href),
    knowsAbout: data.tools.flatMap((g) => g.items),
  };

  return (
    <Container className="pt-14 pb-[62px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <div className="grid items-start gap-11 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="grid gap-4 lg:sticky lg:top-[84px]">
          <div className="px-corners px-frame [--frame:var(--color-magenta)]">
            <div className="px-corners relative aspect-4/5">
              <Image
                src="/media/gustavo.jpg"
                alt={t("site.name")}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 260px"
                className="object-cover"
              />
            </div>
          </div>
          <div className="px-corners px-frame">
            <div className="px-corners grid gap-[10px] bg-surface px-[18px] py-4">
              <b className="font-[family-name:var(--font-pixel)] text-[17px] font-medium tracking-[0.03em]">
                {t("site.name")}
              </b>
              <span className="text-[13px] leading-[1.5] text-fg-2">
                {data.headline}
              </span>
              <span className="label text-fg">
                <span aria-hidden className="text-cyan">
                  ●
                </span>{" "}
                online · {data.location}
              </span>
              <div className="flex flex-wrap gap-[6px]">
                {data.links.map((l) => (
                  <a key={l.label} href={l.href} className={CHIP}>
                    {l.label}
                  </a>
                ))}
                <a href={`mailto:${data.email}`} className={CHIP}>
                  {t("about.email")}
                </a>
              </div>
            </div>
          </div>
        </aside>

        <div className="grid gap-14">
          <div className="grid gap-[14px]">
            <Prompt>whoami</Prompt>
            <h1 className="m-0 text-[42px] leading-[1.15] font-normal tracking-[0.06em] [text-shadow:0_3px_0_#000]">
              {t("about.title")}
            </h1>
            <p className="m-0 max-w-[54ch] text-[20px] leading-[1.55] font-medium text-fg">
              {data.lede}
            </p>
          </div>

          <div className="prose">
            <Mdx source={about.body} />
          </div>

          <div>
            <BlockTitle>{t("about.howIWork")}</BlockTitle>
            <div className="grid gap-4 sm:grid-cols-2 sm:[&>*:last-child:nth-child(odd)]:col-span-2">
              {data.principles.map((p, i) => (
                <div key={p.title} className="px-corners px-frame">
                  <div className="px-corners grid content-start gap-2 bg-surface px-5 py-[19px]">
                    <span className="tabular label text-magenta">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="m-0 text-base font-semibold">{p.title}</h3>
                    <p className="m-0 text-[14.5px] leading-[1.62] text-fg-2">
                      {p.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <BlockTitle>{t("about.timeline")}</BlockTitle>
            <div className="grid">
              {data.timeline.map((item, i) => (
                <div
                  key={`${item.org}-${item.when}`}
                  className={`grid gap-6 border-t border-line-strong py-[18px] lg:grid-cols-[132px_minmax(0,1fr)] ${
                    i === data.timeline.length - 1 ? "border-b" : ""
                  }`}
                >
                  <span className="tabular label text-cyan">{item.when}</span>
                  <div>
                    <h3 className="m-0 mb-[3px] text-[17.5px] font-semibold">
                      {item.org}
                    </h3>
                    <p className="m-0 mb-[9px] text-[13.5px] text-fg-3">
                      {item.role}
                    </p>
                    <p className="m-0 mb-[11px] max-w-[60ch] text-[15px] text-fg-2">
                      {item.body}
                    </p>
                    <div className="flex flex-wrap gap-[6px]">
                      {item.stack.map((s) => (
                        <Pill key={s}>{s}</Pill>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <BlockTitle>{t("about.tools")}</BlockTitle>
            {/* número ímpar de grupos deixaria a última célula vazia: o último
                cartão ocupa a linha inteira em vez de ficar órfão */}
            <div className="grid gap-4 sm:grid-cols-2 sm:[&>*:last-child:nth-child(odd)]:col-span-2">
              {data.tools.map((g) => (
                <div key={g.group} className="px-corners px-frame">
                  <div className="px-corners grid content-start gap-[10px] bg-surface px-5 py-[19px]">
                    <h3 className="m-0 text-[15px] font-semibold">{g.group}</h3>
                    {g.note ? (
                      <p className="m-0 text-[13.5px] leading-[1.55] text-fg-2">
                        {g.note}
                      </p>
                    ) : null}
                    <div className="flex flex-wrap gap-[6px]">
                      {g.items.map((item) => (
                        <Pill key={item}>{item}</Pill>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <BlockTitle>{t("about.talk")}</BlockTitle>
            <p className="m-0 mb-[18px] max-w-[60ch] text-[15.5px] text-fg-2">
              {data.contact}
            </p>
            <ButtonAnchor href={`mailto:${data.email}`} variant="primary">
              {t("about.email")}
            </ButtonAnchor>
          </div>
        </div>
      </div>
    </Container>
  );
}
