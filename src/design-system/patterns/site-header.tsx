import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { getPosts } from "@/content/repository";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { LangSwitcher } from "./lang-switcher";

const navItem =
  "block rounded-full px-[13px] py-[8px] no-underline text-[14px] font-medium text-fg-2 " +
  "transition-colors duration-200 ease-ui " +
  "hover:bg-surface-2 hover:text-fg aria-[current=page]:bg-teal-wash aria-[current=page]:text-teal";

export async function SiteHeader() {
  const [t, locale] = await Promise.all([getTranslations(), getLocale()]);

  // índice vazio no nav passa impressão de obra inacabada; o item liga sozinho
  // quando existir conteúdo publicado
  const posts = await getPosts(locale as Locale);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-[8px]">
      <div className="mx-auto flex max-w-[1080px] flex-wrap items-center justify-between gap-4 px-[26px] py-[10px]">
        <Link
          href="/"
          className="flex items-center gap-[10px] text-fg no-underline"
        >
          <Image
            src="/media/gustavo.jpg"
            alt=""
            width={34}
            height={34}
            className="size-[34px] rounded-full object-cover"
          />
          <b className="text-[15px] font-semibold tracking-[-0.01em]">
            {t("site.name")}
          </b>
        </Link>

        <div className="flex flex-wrap items-center gap-[14px]">
          <nav>
            <ul className="flex list-none gap-1 p-0">
              {posts.length ? (
                <li>
                  <Link href="/blog" className={navItem}>
                    {t("nav.blog")}
                  </Link>
                </li>
              ) : null}
              <li>
                <Link href="/sobre" className={navItem}>
                  {t("nav.about")}
                </Link>
              </li>
            </ul>
          </nav>
          <LangSwitcher label={t("nav.language")} />
        </div>
      </div>
    </header>
  );
}
