import { notFound } from "next/navigation";
import HeroSection from "@/components/HeroSection";
import { isLocale, localeCodes, localeToLanguage } from "@/lib/locales";

export function generateStaticParams() {
  return localeCodes.map((locale) => ({ locale }));
}

export default async function LocalizedHome({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-black">
      <HeroSection language={localeToLanguage(locale)} />
    </main>
  );
}
