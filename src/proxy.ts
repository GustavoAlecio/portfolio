import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // o Next gera a URL da OG image com o segmento [locale] mesmo no pt; passando
  // pelo proxy, /pt/... levaria um redirect antes de chegar no PNG
  matcher: "/((?!api|_next|_vercel|.*opengraph-image|apple-icon|.*\\..*).*)",
};
