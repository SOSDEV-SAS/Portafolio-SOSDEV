import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";
import MotionExperience from "../components/MotionExperience";
import { uiContent } from "../content";
import {
  getWhatsappUrl,
  isLocale,
  locales,
  siteUrl,
  type Locale,
} from "../site-config";
import "../globals.css";

const sans = IBM_Plex_Sans({
  variable: "--font-sosdev-sans",
  subsets: ["latin"],
  weight: "variable",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  variable: "--font-sosdev-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const themeScript = `
  (function () {
    try {
      var saved = localStorage.getItem("sosdev-theme");
      var theme = saved === "dark" || saved === "light" ? saved : "dark";
      document.documentElement.dataset.theme = theme;
      document.documentElement.style.colorScheme = theme;
    } catch (_) {
      document.documentElement.dataset.theme = "dark";
      document.documentElement.style.colorScheme = "dark";
    }
  })();
`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "SOSDEV",
  authors: [{ name: "SOSDEV", url: siteUrl }],
  creator: "SOSDEV",
  publisher: "SOSDEV",
  formatDetection: { email: false, address: false, telephone: false },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml", sizes: "any" }],
    shortcut: [{ url: "/favicon.svg", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#101310",
  colorScheme: "dark light",
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const dynamicParams = false;

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale: value } = await params;
  if (!isLocale(value)) notFound();
  const locale: Locale = value;
  const copy = uiContent[locale];

  return (
    <html
      className={`${sans.variable} ${mono.variable}`}
      lang={locale}
      data-scroll-behavior="smooth"
      data-theme="dark"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body id="top">
        <MotionExperience />
        <a className="skip-link" href="#main-content">{copy.skip}</a>
        <SiteHeader locale={locale} />
        <main id="main-content">{children}</main>
        <SiteFooter locale={locale} />
        <a
          className="whatsapp-float"
          href={getWhatsappUrl(locale)}
          target="_blank"
          rel="noreferrer"
          aria-label={locale === "es" ? "Conversar con SOSDEV por WhatsApp" : "Chat with SOSDEV on WhatsApp"}
          data-analytics="whatsapp_click"
        >
          <span aria-hidden="true">W</span>
          <strong>WhatsApp</strong>
        </a>
      </body>
    </html>
  );
}
