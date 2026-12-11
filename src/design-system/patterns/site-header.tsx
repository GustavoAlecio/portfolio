import { getLocale, getTranslations } from "next-intl/server";
import { getPosts } from "@/content/repository";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { LangSwitcher } from "./lang-switcher";

const navItem =
  "block px-[12px] py-[9px] no-underline text-[14px] font-medium text-fg-2 " +
  "transition-colors duration-200 ease-ui " +
  "hover:text-fg aria-[current=page]:bg-cyan-wash aria-[current=page]:text-cyan";

export async function SiteHeader() {
  const [t, locale] = await Promise.all([getTranslations(), getLocale()]);

  // índice vazio no nav passa impressão de obra inacabada; o item liga sozinho
  // quando existir conteúdo publicado
  const posts = await getPosts(locale as Locale);

  return (
    <header className="sticky top-0 z-40 border-b border-line-strong bg-bg/90 backdrop-blur-[8px]">
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-4 px-6 py-[10px]">
        {/* a marca fica em pixel em todo idioma, inclusive no zh */}
        <Link
          href="/"
          aria-label={t("site.name")}
          className="font-[family-name:var(--font-pixelify)] text-[18px] font-medium tracking-[0.03em] text-fg no-underline"
        >
          {t("site.name")
            .toUpperCase()
            .split(" ")
            .map((part, i) => (
              <span key={part}>
                {i > 0 ? <span className="text-magenta">.</span> : null}
                {part}
              </span>
            ))}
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
