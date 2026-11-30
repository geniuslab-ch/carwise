import Link from "next/link";
import { notFound } from "next/navigation";
import { MobileCta, SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { COMING_SOON, LIVE_LOCALES, LOCALES, isLocale, type Locale } from "@/lib/i18n";
import { LogoMark } from "@/components/Logo";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  if (!LIVE_LOCALES.includes(locale)) {
    const t = COMING_SOON[locale as Exclude<Locale, "fr">];
    return (
      <main className="grid min-h-dvh place-items-center px-4" lang={locale}>
        <div className="max-w-md text-center">
          <LogoMark size={56} className="mx-auto" />
          <h1 className="font-display mt-6 text-3xl font-bold">{t.title}</h1>
          <p className="mt-3 text-slate">{t.body}</p>
          <Link href="/fr" className="btn btn-primary mt-8">{t.cta}</Link>
        </div>
      </main>
    );
  }

  return (
    <>
      <SiteHeader locale={locale} />
      <main>{children}</main>
      <SiteFooter locale={locale} />
      <MobileCta locale={locale} />
    </>
  );
}
