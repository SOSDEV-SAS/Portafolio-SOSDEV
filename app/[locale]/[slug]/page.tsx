import { notFound } from "next/navigation";
import LocalizedPage, { buildMetadata } from "../../components/LocalizedPage";
import { getPageKey, isLocale, locales, pageKeys, routeSegments } from "../../site-config";

type PageProps = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    pageKeys.filter((page) => page !== "home").map((page) => ({
      locale,
      slug: routeSegments[page][locale],
    })),
  );
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const page = getPageKey(locale, slug);
  return page && page !== "home" ? buildMetadata(locale, page) : {};
}

export default async function ServicePage({ params }: PageProps) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const page = getPageKey(locale, slug);
  if (!page || page === "home") notFound();
  return <LocalizedPage locale={locale} page={page} />;
}
