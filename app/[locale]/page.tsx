import { notFound } from "next/navigation";
import LocalizedPage, { buildMetadata } from "../components/LocalizedPage";
import { isLocale } from "../site-config";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  return isLocale(locale) ? buildMetadata(locale, "home") : {};
}

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <LocalizedPage locale={locale} page="home" />;
}
