"use client";

import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight, ShieldCheck, Cpu, Zap, Landmark, Router,
  MapPin, Mail, Phone,
  Activity, Menu, X, Home, Layers, Globe, LayoutDashboard
} from "lucide-react";
import {
  contactFormCopy,
  heroStats,
  languages,
  Language,
  translations,
} from "@/dictionaries/translations";

// Projendeki mevcut arka plan ve ışık efekt bileşenleri
import PhotoMotionBackground from "@/components/PhotoMotionBackground";
import { SCENE } from "@/components/sceneSombrero";
import ProductShowcase from "@/components/ProductShowcase";
import ThreatPipeline from "@/components/ThreatPipeline";
// Yeni eklediğimiz 3D Küre bileşeni
import { GlobeCdn } from "./ui/cobe-globe-cdn";

const ruleSignatures = [
  { title: "Exploit Attempt — Web RCE Pattern", description: "Attempted Administrator Privilege Gain" },
  { title: "Malware Payload Pattern Detected", description: "A Network Trojan was detected" },
  { title: "Possible Command and Control Beacon", description: "Potential Corporate Privacy Violation" },
  { title: "Suspicious PowerShell Download", description: "Potentially Bad Traffic" },
  { title: "SSH Brute Force Attempt", description: "Repeated Authentication Attempts" },
] as const;
const liveLogs = Array.from({ length: 15 }, (_, index) => {
  const blocked = index % 4 === 0;

  return {
    time: `10:4${index % 9}:${String((index * 7) % 59).padStart(2, "0")}`,
    source: `192.168.1.${20 + index * 11}`,
    dest: `10.0.${index % 5}.${40 + index * 7}`,
    rule: ruleSignatures[index % ruleSignatures.length],
    status: blocked ? "BLOCKED" : "ALLOWED",
  };
});

const logLabels: Record<Language, { time: string; source: string; destination: string; rule: string; status: string }> = {
  TR: { time: "Saat", source: "Kaynak IP", destination: "Hedef IP", rule: "İmza", status: "Durum" },
  EN: { time: "Time", source: "Source IP", destination: "Target IP", rule: "Signature", status: "Status" },
  DE: { time: "Zeit", source: "Quell-IP", destination: "Ziel-IP", rule: "Signatur", status: "Status" },
  RU: { time: "Время", source: "IP источ.", destination: "IP цели", rule: "Сигнатура", status: "Статус" },
  AR: { time: "الوقت", source: "IP المصدر", destination: "IP الوجهة", rule: "التوقيع", status: "الحالة" },
};

const contactInputClassName =
  "w-full rounded-sm border border-white/15 bg-black/40 px-4 py-3 lg:[@media(max-height:860px)]:py-2 text-sm text-white outline-none transition placeholder:text-slate-600 hover:border-white/30 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/15";

const contactStatusCopy: Record<Language, { sending: string; success: string; error: string }> = {
  TR: { sending: "Gönderiliyor...", success: "Mesajınız başarıyla gönderildi.", error: "Mesaj gönderilemedi. Lütfen tekrar deneyin." },
  EN: { sending: "Sending...", success: "Your message has been sent successfully.", error: "The message could not be sent. Please try again." },
  DE: { sending: "Wird gesendet...", success: "Ihre Nachricht wurde erfolgreich gesendet.", error: "Die Nachricht konnte nicht gesendet werden. Bitte versuchen Sie es erneut." },
  RU: { sending: "Отправка...", success: "Ваше сообщение успешно отправлено.", error: "Не удалось отправить сообщение. Попробуйте еще раз." },
  AR: { sending: "جارٍ الإرسال...", success: "تم إرسال رسالتك بنجاح.", error: "تعذر إرسال الرسالة. يرجى المحاولة مرة أخرى." },
};

export default function HeroSection({ language }: { language: Language }) {
  const { scrollY } = useScroll();
  const router = useRouter();
  const pathname = usePathname();
  const currentLang = language;

  const [dims, setDims] = useState({ w: 1920, h: 1080 });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // Üst menü sayfanın en başında gizli; kaydırma başlayınca gelir
  const [headerVisible, setHeaderVisible] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => setHeaderVisible(v > 8));
  useEffect(() => {
    setHeaderVisible(window.scrollY > 8);
  }, []);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [contactStatus, setContactStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  useEffect(() => {
    const previousLang = document.documentElement.lang;
    document.documentElement.lang = language.toLowerCase();
    return () => {
      document.documentElement.lang = previousLang;
    };
  }, [language]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const t = translations[currentLang]; // Aktif dil metinleri
  const [centerAddressStreet, centerAddressUnit = ""] = t.contact.centerAddress.split(" No:");
  const [centerAddressNumber, ...centerAddressCity] = centerAddressUnit.trimStart().split(" ");
  const formCopy = contactFormCopy[currentLang];

  const handleContactSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    setContactStatus("sending");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(formData.entries())),
      });

      if (!response.ok) throw new Error("Contact request failed");

      form.reset();
      setContactStatus("success");
    } catch {
      setContactStatus("error");
    }
  };

  useEffect(() => {
    let resizeFrame = 0;
    const updateDimensions = () => {
      resizeFrame = 0;
      setDims({ w: window.innerWidth, h: window.innerHeight });
    };
    const handleResize = () => {
      if (resizeFrame) cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(updateDimensions);
    };
    updateDimensions();
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      if (resizeFrame) cancelAnimationFrame(resizeFrame);
    };
  }, []);

  const isMobile = dims.w < 768;
  const endSize = dims.w < 640 ? 56 : 68;
  const startSize = Math.max(endSize, Math.min(isMobile ? dims.w * 0.7 : 450, dims.h * 0.5));
  // Sol kenardan hiza almak yerine padding hizanla eşlemek için:
  const endLeft = dims.w < 640 ? 16 : 48;
  const endTop = 5;
  const startLeft = dims.w / 2;
  const startTop = dims.h / 2;

  // Geçiş ilk ekranın içinde tamamlanır ve scroll konumunu gecikmesiz takip eder.
  // Böylece hızlı kaydırmada logo içerik metinlerinin üzerinden geçmez.
  const logoTravel = Math.max(dims.h * 0.55, 160);
  const logoProgress = useTransform(scrollY, [0, logoTravel], [0, 1]);

  const top = useTransform(logoProgress, (v) => `${startTop + (endTop - startTop) * v}px`);
  const left = useTransform(logoProgress, (v) => `${startLeft + (endLeft - startLeft) * v}px`);
  const width = useTransform(logoProgress, (v) => `${startSize + (endSize - startSize) * v}px`);
  const transform = useTransform(logoProgress, (v) => {
    const t = -50 * (1 - v);
    return `translate(${t}%, ${t}%)`;
  });
  const filter = useTransform(logoProgress, (v) =>
    v > 0.9
      ? "drop-shadow(0 0 8px rgba(0,163,255,0.5))"
      : "drop-shadow(0 0 50px rgba(255,255,255,0.12))"
  );
  const introLogoOpacity = useTransform(logoProgress, [0, 0.78, 1], [1, 1, 0]);
  const headerLogoOpacity = useTransform(logoProgress, [0.72, 1], [0, 1]);

  return (
    <div className="relative w-full bg-[#030308] text-white overflow-x-clip min-h-screen">

      {/* =================================================================== */}
      {/* IONWATCHER.NET ARKA PLAN KATMANLARI (Tam Entegrasyon)              */}
      {/* =================================================================== */}
      {/* ARKA PLAN KATMANLARI (Glow Kesilmelerini Önleyen Katman Düzeni) */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <PhotoMotionBackground scene={SCENE} />
      </div>

      {/* HEADER */}
      <header className={`fixed inset-x-0 top-0 z-40 transition-[translate,opacity] duration-500 ease-out ${headerVisible || mobileMenuOpen ? "translate-none opacity-100" : "pointer-events-none -translate-y-full opacity-0"} grid h-20 grid-cols-[1fr_auto_1fr] items-center border-b border-cyan-300/25 bg-[#050609]/45 px-4 shadow-[0_1px_12px_rgba(52,220,255,0.08)] backdrop-blur-md sm:h-24 sm:px-12`}>
        {/* MOBİL MENÜ OVERLAY */}
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            role="dialog"
            aria-modal="true"
            aria-label="Mobil menü"
            className="absolute left-0 top-full z-[60] flex h-[calc(100svh-5rem)] w-full flex-col justify-between overflow-y-auto bg-[#030308] p-5 xl:hidden sm:h-[calc(100svh-6rem)] sm:p-8"
          >
            {/* Mobil Menü Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-6">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-6 h-6 text-cyan-400" />
                <span className="font-bold text-lg tracking-wider text-white">ION WATCHER</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-11 min-w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-400 transition-all hover:text-white active:scale-95"
                aria-label="Menüyü Kapat"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Navigasyon Linkleri */}
            <nav className="my-auto flex flex-col gap-2 py-6 sm:gap-4">
              <a
                href="#hero"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-14 items-center gap-4 rounded-2xl border border-white/5 bg-white/[0.02] p-3 text-lg font-medium text-slate-200 transition-all hover:text-cyan-400 active:bg-cyan-500/10 sm:text-xl"
              >
                <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                  <Home className="w-5 h-5" />
                </div>
                <span>{t.nav.home}</span>
              </a>

              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-14 items-center gap-4 rounded-2xl border border-white/5 bg-white/[0.02] p-3 text-lg font-medium text-slate-200 transition-all hover:text-cyan-400 active:bg-cyan-500/10 sm:text-xl"
              >
                <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                  <Layers className="w-5 h-5" />
                </div>
                <span>{t.nav.features}</span>
              </a>

              <a
                href="#product-showcase"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-14 items-center gap-4 rounded-2xl border border-white/5 bg-white/[0.02] p-3 text-lg font-medium text-slate-200 transition-all hover:text-cyan-400 active:bg-cyan-500/10 sm:text-xl"
              >
                <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                  <LayoutDashboard className="w-5 h-5" />
                </div>
                <span>{t.nav.command}</span>
              </a>

              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-14 items-center gap-4 rounded-2xl border border-white/5 bg-white/[0.02] p-3 text-lg font-medium text-slate-200 transition-all hover:text-cyan-400 active:bg-cyan-500/10 sm:text-xl"
              >
                <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                  <Mail className="w-5 h-5" />
                </div>
                <span>{t.nav.contact}</span>
              </a>

              <a
                href="https://ion.net.tr"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-14 items-center justify-between border-y border-white/10 px-3 text-lg font-semibold tracking-wide text-slate-200 transition-colors hover:border-cyan-300/40 hover:text-cyan-300 sm:text-xl"
              >
                <span>ION.NET.TR</span>
              </a>
            </nav>

            {/* Alt Buton */}
            <div className="pt-6 border-t border-white/10">
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#00beff] to-[#0171c2] text-white font-bold text-center block shadow-[0_0_25px_rgba(52,220,255,0.25)] active:scale-95 transition-all"
              >
                {t.nav.demo}
              </a>
            </div>
          </motion.div>
        )}
        {/* Scroll geçişi tamamlandığında header içinde devralan sabit logo */}
        <motion.div
          className="relative col-start-1 aspect-[45/56] w-[56px] justify-self-start sm:w-[68px]"
          style={{ opacity: headerLogoOpacity }}
        >
          <Image
            src="/watcher-logo.png"
            alt="ION Watcher"
            fill
            priority
            sizes="(max-width: 639px) 56px, 68px"
            className="object-contain drop-shadow-[0_0_14px_rgba(52,220,255,0.65)]"
          />
        </motion.div>

        {/* Navigasyon Linkleri (İkonlu & Smooth Scroll) */}
        <nav className="col-start-2 hidden items-center gap-6 text-sm font-semibold text-slate-100 xl:flex">
          <a href="#hero" className="flex items-center gap-2 hover:text-cyan-400 transition-colors">
            <Home className="w-4 h-4 text-cyan-400" />
            <span>{t.nav.home}</span>
          </a>
          <a href="#features" className="flex items-center gap-2 hover:text-cyan-400 transition-colors">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>{t.nav.features}</span>
          </a>
          <a href="#product-showcase" className="flex items-center gap-2 hover:text-cyan-400 transition-colors">
            <LayoutDashboard className="w-4 h-4 text-cyan-400" />
            <span>{t.nav.command}</span>
          </a>
          <a href="#contact" className="flex items-center gap-2 hover:text-cyan-400 transition-colors">
            <Mail className="w-4 h-4 text-cyan-400" />
            <span>{t.nav.contact}</span>
          </a>
        </nav>

        {/* Sağ Butonlar & Dil Seçici */}
        <div className="col-start-3 flex items-center gap-3 justify-self-end sm:gap-4">

          <a
            href="https://ion.net.tr"
            aria-label="ION ana sitesine git"
            className="group hidden min-h-11 items-center px-1 text-xs font-bold tracking-[0.12em] text-slate-300 transition-colors hover:text-[#00beff] xl:inline-flex"
          >
            <span className="border-b border-transparent pb-0.5 transition-colors group-hover:border-[#00beff]">ION.NET.TR</span>
          </a>

          {/* DİL SEÇİM DROPDOWN */}
          <div className="relative">
            <button
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              aria-expanded={langDropdownOpen}
              aria-haspopup="listbox"
              aria-label="Dil seçin"
              className="grid min-h-11 min-w-[112px] grid-cols-[20px_1fr_24px] items-center gap-3 rounded-md border border-white/15 bg-transparent px-3 py-2 text-sm text-slate-300 transition-colors hover:border-cyan-300/50 hover:text-white"
            >
              <Globe className="w-4 h-4 text-cyan-400" />
              <span className="text-center font-semibold tracking-wider">{currentLang}</span>
              <Image src={`/flags/${currentLang.toLowerCase()}.svg`} alt="" width={24} height={16} className="h-4 w-6 rounded-[2px] object-cover" />
            </button>

            {langDropdownOpen && (
              <div className="absolute right-0 z-50 mt-2 w-[112px] overflow-hidden rounded-md border border-white/15 bg-[#080a0e] py-1 shadow-2xl">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      const pathWithoutLocale = pathname.replace(/^\/(?:tr|en|de|ru|ar)(?=\/|$)/i, "") || "/";
                      const nextPath = pathWithoutLocale === "/" ? "" : pathWithoutLocale;
                      router.push(`/${lang.code.toLowerCase()}${nextPath}${window.location.search}${window.location.hash}`, { scroll: false });
                      setLangDropdownOpen(false);
                    }}
                    className={`grid w-full grid-cols-[1fr_24px] items-center gap-3 px-4 py-3 text-sm transition-all ${currentLang === lang.code
                        ? "bg-cyan-500/20 text-cyan-300 font-bold"
                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                      }`}
                  >
                    <span className="font-semibold tracking-wider">{lang.code}</span>
                    <Image src={`/flags/${lang.code.toLowerCase()}.svg`} alt="" width={24} height={16} className="h-4 w-6 rounded-[2px] object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <a
            href="#contact"
            className="hidden rounded-md border border-cyan-300 bg-cyan-300 px-5 py-2.5 text-xs font-bold text-slate-950 transition-colors hover:bg-white sm:inline-flex sm:text-sm whitespace-nowrap"
          >
            {t.nav.demo}
          </a>

          <button
            onClick={() => setMobileMenuOpen(true)}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 transition-all hover:text-white active:scale-95 xl:hidden"
            aria-label="Menüyü Aç"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Yalnızca intro geçişinde görünen büyük logo */}
      <motion.div
        className="pointer-events-none fixed z-30"
        aria-hidden="true"
        style={{ top, left, width, opacity: introLogoOpacity, aspectRatio: "45 / 56", transform, filter, willChange: "top, left, width, transform, opacity" }}
      >
        <Image
          src="/watcher-logo.png"
          alt=""
          fill
          priority
          sizes="(max-width: 767px) 280px, 450px"
          className="object-contain"
        />
      </motion.div>

      {/* 1. BÖLÜM: SADECE LOGOYA ÖZEL İNTRO ALANI (100vh) */}
      <section className="relative z-10 flex h-[82svh] w-full items-center justify-center sm:h-screen" />

      {/* ANA İÇERİK KONTEYNERİ */}
      <main className="relative z-20 mx-auto max-w-7xl px-5 pb-16 sm:px-12 sm:pb-24 lg:pb-6">

        {/* === BÖLÜM 2: HERO (SİBER GÜVENLİK ODAKLI YENİ METİNLER) === */}
        <section id="hero" className="relative flex scroll-mt-20 flex-col items-center justify-between gap-6 pb-16 pt-16 sm:min-h-[70vh] sm:scroll-mt-24 sm:gap-8 sm:pb-24 sm:pt-24 lg:flex-row lg:gap-12 lg:pt-16">
          {/* SOL TARAF: Metinler */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={{
              visible: { transition: { staggerChildren: 0.2 } },
              hidden: {}
            }}
            className="w-full lg:w-6/12 space-y-8 z-10 text-left"
          >
            <motion.h1
              variants={{
                hidden: { opacity: 0, y: 35 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
              }}
              className="text-4xl min-[380px]:text-5xl sm:text-6xl font-extrabold tracking-tight leading-[1.08] drop-shadow-lg"
            >
              {t.hero.title1} <br />
              <span className="text-cyan-300">
                {t.hero.title2}
              </span> <br />
              {t.hero.title3}
            </motion.h1>

            <motion.p
              variants={{
                hidden: { opacity: 0, y: 25 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
              }}
              className="text-slate-200 text-lg max-w-lg leading-relaxed drop-shadow-md font-medium"
            >
              {t.hero.desc}
            </motion.p>

            <motion.div
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } }
              }}
              className="flex flex-wrap gap-4 pt-2"
            >
              <motion.a
                href="#features"
                whileHover={{ scale: 1.05, boxShadow: "0px 0px 35px rgba(34,211,238,0.4)" }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center justify-center gap-2 rounded-md border border-cyan-300 bg-cyan-300 px-7 py-3.5 font-bold text-slate-950 transition-colors hover:bg-white"
              >
                {t.hero.btnExplore} <ArrowRight className="w-4 h-4" />
              </motion.a>

              <motion.a
                href="#contact"
                whileHover={{ scale: 1.05, backgroundColor: "rgba(30, 41, 59, 0.9)", borderColor: "rgba(34,211,238,0.4)" }}
                whileTap={{ scale: 0.95 }}
                className="rounded-md border border-white/20 bg-transparent px-7 py-3.5 font-bold transition-colors hover:border-white/50"
              >
                {t.hero.btnContact}
              </motion.a>
            </motion.div>

            <motion.dl
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
              }}
              className="grid grid-cols-2 overflow-hidden border-y border-white/15 bg-transparent"
            >
              {heroStats[currentLang].slice(0, 2).map((stat) => (
                <div
                  key={stat.label}
                  className="relative px-3 py-4 sm:px-5 sm:py-5 [&:not(:last-child)]:after:absolute [&:not(:last-child)]:after:right-0 [&:not(:last-child)]:after:top-1/4 [&:not(:last-child)]:after:h-1/2 [&:not(:last-child)]:after:w-px [&:not(:last-child)]:after:bg-white/10"
                >
                  <dt className="text-[0.65rem] leading-tight text-slate-400 sm:text-xs">
                    {stat.label}
                  </dt>
                  <dd className="mt-1 text-sm font-bold tracking-tight text-white sm:text-xl">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </motion.dl>
          </motion.div>

          {/* SAĞ TARAF: Cobe Globe CDN Bileşeni */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
            viewport={{ once: true, amount: 0.3 }}
            className="relative z-10 flex min-h-[300px] w-full items-center justify-center sm:min-h-[400px] lg:w-6/12"
          >
            <div className="relative w-full max-w-[500px]">
              <GlobeCdn />
            </div>
          </motion.div>
        </section>

        {/* === BÖLÜM 3: ÖZELLİKLER (MARJİNAL & ASİMETRİK TASARIM - DÜZELTİLDİ) === */}
        <section id="features" className="relative flex w-full scroll-mt-20 flex-col justify-center pb-16 pt-16 sm:scroll-mt-24 sm:pb-20 sm:pt-16">

          {/* Arka Planda Kalan Devasa Transparan Yazı */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[16vw] sm:text-[13vw] font-black text-white/[0.02] tracking-tighter pointer-events-none select-none z-0 whitespace-nowrap max-w-full overflow-hidden">
            IONWATCHER
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-16 items-stretch">

            {/* SAĞ TARAF: Sola hizalı tipografi alanı */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="flex flex-col items-start justify-center pb-8 text-left lg:order-2 lg:col-span-4"
            >
              <div className="space-y-4 relative">
                {/* Siber Dekoratif Çizgi */}
                <div className="w-16 h-1 bg-cyan-500 mb-8" />

                <h2 className="text-5xl sm:text-6xl font-extrabold tracking-tighter leading-[1.0] text-white uppercase">
                  {t.features.title1} <br />
                  <span className="text-cyan-300">
                    {t.features.title2}
                  </span>
                </h2>
                <p className="text-slate-400 text-lg leading-relaxed mt-6 max-w-sm font-light">
                  {t.features.desc}
                </p>
              </div>
            </motion.div>

            {/* SOL TARAF: Asimetrik ve Keskin Hatlı Kartlar */}
            <div className="relative grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:order-1 lg:col-span-8 lg:gap-8">

              {/* KART 1: Sol Üst (DPI) */}
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
                className="group relative overflow-hidden rounded-bl-md rounded-br-[3rem] rounded-tl-[3rem] rounded-tr-md border border-cyan-500/20 bg-[#07070a] p-6 transition-colors duration-500 hover:border-cyan-400 sm:rounded-br-[4rem] sm:rounded-tl-[4rem] sm:p-10"
              >
                <div className="absolute inset-0 bg-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl" />
                <div className="relative z-10">
                  <Cpu className="mb-6 h-10 w-10 text-white transition-all duration-500 group-hover:scale-110 group-hover:text-cyan-300" />
                  <h3 className="text-2xl font-bold text-white mb-4 uppercase tracking-wide">
                    {t.features.card1Title}
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    {t.features.card1Desc}
                  </p>
                </div>
              </motion.div>

              {/* KART 2: Sağ Taraf Dikey Uzun Kart (Otonom Müdahale) */}
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
                className="group relative flex flex-col justify-between overflow-hidden rounded-bl-[3rem] rounded-br-md rounded-tl-md rounded-tr-[3rem] border border-[#01a0e7]/20 bg-gradient-to-b from-[#0171c2]/20 to-black p-6 transition-all duration-500 hover:border-[#34dcff] sm:row-span-2 sm:rounded-bl-[5rem] sm:rounded-tr-[5rem] sm:p-10"
              >
                <div className="relative z-10">
                  <Router className="mb-8 h-12 w-12 text-white transition-all duration-500 group-hover:scale-110 group-hover:text-cyan-300" />
                  <h3 className="text-3xl font-extrabold text-white mb-4 uppercase tracking-wide">
                    {t.features.card2Title}
                  </h3>
                  <p className="text-slate-300 text-sm leading-relaxed mb-8">
                    {t.features.card2Desc}
                  </p>
                </div>

                <div className="relative z-10 mt-6 flex h-32 w-full items-center justify-center overflow-hidden rounded-2xl border border-[#01a0e7]/30 bg-[#0171c2]/20">
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#01a0e722_1px,transparent_1px),linear-gradient(to_bottom,#01a0e722_1px,transparent_1px)] bg-[size:16px_16px]" />
                  <motion.div
                    aria-hidden="true"
                    className="absolute h-8 w-8 rounded-full border border-[#34dcff]/45"
                    animate={{ scale: [0.65, 3], opacity: [0.8, 0] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }}
                  />
                  <motion.div
                    aria-hidden="true"
                    className="absolute h-8 w-8 rounded-full border border-[#34dcff]/35"
                    animate={{ scale: [0.65, 3], opacity: [0.7, 0] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut", delay: 1.2 }}
                  />
                  <div aria-hidden="true" className="absolute h-24 w-24 rounded-full border border-[#00beff]/20" />
                  <div aria-hidden="true" className="absolute h-16 w-16 rounded-full border border-[#00beff]/25" />
                  <div aria-hidden="true" className="absolute h-8 w-8 rounded-full border border-[#00beff]/30" />
                  <motion.div
                    aria-hidden="true"
                    className="absolute h-24 w-24 rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,transparent_285deg,rgba(1,160,231,0.08)_310deg,rgba(52,220,255,0.6)_359deg,transparent_360deg)] [mask-image:radial-gradient(circle,transparent_0_7%,black_8%)]"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: "linear" }}
                  />
                  <motion.div
                    aria-hidden="true"
                    className="absolute h-24 w-24"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: "linear" }}
                  >
                    <span className="absolute left-1/2 top-0 h-1/2 w-px bg-gradient-to-b from-[#34dcff] to-[#01a0e7]/20 shadow-[0_0_8px_#34dcff]" />
                  </motion.div>
                  <div aria-hidden="true" className="absolute h-2 w-2 rounded-full bg-[#34dcff] shadow-[0_0_12px_#00beff]" />
                  <motion.div
                    aria-hidden="true"
                    className="absolute right-[28%] top-[34%] h-2 w-2 rounded-full bg-[#34dcff] shadow-[0_0_12px_3px_#01a0e7]"
                    animate={{ scale: [0.65, 1.35, 0.65], opacity: [0.45, 1, 0.45] }}
                    transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
                  />
                </div>
              </motion.div>

              {/* KART 3: Sol Alt (Sıfır Gün) */}
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, delay: 0.6, ease: "easeOut" }}
                className="group relative mt-0 overflow-hidden rounded-bl-[3rem] rounded-br-md rounded-tl-md rounded-tr-[3rem] border border-[#0171c2]/25 bg-[#07070a] p-6 transition-colors duration-500 hover:border-[#34dcff] sm:-mt-8 sm:rounded-bl-[4rem] sm:rounded-tr-[4rem] sm:p-10"
              >
                <div className="absolute -bottom-10 -right-10 h-32 w-32 bg-[#0171c2]/10 blur-2xl transition-colors duration-500 group-hover:bg-[#01a0e7]/30" />
                <div className="relative z-10">
                  <Zap className="mb-6 h-10 w-10 text-white transition-all duration-500 group-hover:scale-110 group-hover:text-cyan-300" />
                  <h3 className="text-2xl font-bold text-white mb-4 uppercase tracking-wide">
                    {t.features.card3Title}
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    {t.features.card3Desc}
                  </p>
                </div>
              </motion.div>

            </div>
          </div>

        </section>

        <ThreatPipeline language={currentLang} />

        <ProductShowcase language={currentLang} />

        {/* === BÖLÜM 4: KOMUTA MERKEZİ (3D DASHBOARD & CANLI LOG SİMÜLASYONU) === */}
        <section id="command-center" className="relative flex w-full scroll-mt-20 flex-col items-center justify-center overflow-hidden py-20 perspective-[2000px] sm:min-h-screen sm:scroll-mt-24 sm:py-32">

          {/* Bölüm Başlığı */}
          <div className="w-full max-w-4xl mx-auto text-center mb-16 relative z-20">
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1]"
            >
              {t.command.title1} <br />
              <span className="text-cyan-300">
                {t.command.title2}
              </span>
            </motion.h2>
          </div>

          {/* 3D Dashboard Arayüzü */}
          <motion.div
            initial={{ opacity: 0, rotateX: 25, y: 100, scale: 0.9 }}
            whileInView={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 1, type: "spring", bounce: 0.2 }}
            className="w-full max-w-7xl relative z-10 bg-[#0a0a0f]/80 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-[0_30px_100px_rgba(0,0,0,0.8),0_0_40px_rgba(1,160,231,0.15)] overflow-hidden flex flex-col"
          >
            {/* Dashboard İçeriği */}
            <div className="grid grid-cols-1 lg:grid-cols-12 h-full">

              {/* Sol Panel: Canlı Log Akışı */}
              <div className="lg:col-span-8 border-b lg:border-b-0 lg:border-r border-white/10 bg-black/40 p-4 sm:p-6 flex flex-col relative overflow-hidden">
                <div className="overflow-x-auto lg:overflow-hidden">
                  <div className="min-w-[600px] lg:min-w-0 lg:w-full">
                    {/* Sütun başlıkları akışın dışında sabit kalır. */}
                    <div lang={currentLang.toLowerCase()} className="grid grid-cols-[56px_90px_14px_90px_minmax(0,1fr)_65px] gap-x-[10px] rounded-lg border border-white/10 border-b-cyan-300/25 bg-gradient-to-br from-[#1b2430] via-[#122636] to-[#0c3446] px-2 py-3.5 font-sans text-[11px] font-semibold uppercase tracking-[0.02em] text-slate-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_8px_22px_rgba(0,0,0,0.2)]">
                      <span>{logLabels[currentLang].time}</span>
                      <span>{logLabels[currentLang].source}</span>
                      <span aria-hidden="true" />
                      <span>{logLabels[currentLang].destination}</span>
                      <span className="-translate-x-[28px] text-center">{logLabels[currentLang].rule}</span>
                      <span className="pl-3 text-cyan-200">{logLabels[currentLang].status}</span>
                    </div>
                    {/* Akan Log Maskesi */}
                    <div className="relative h-[280px] overflow-hidden mask-linear-fade">
                      <motion.div
                        className="absolute inset-x-0 top-0"
                        animate={{ y: ["0%", "-50%"] }}
                        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                        style={{ willChange: "transform" }}
                      >
                        {[0, 1].map((copyIndex) => (
                          <div key={copyIndex} aria-hidden={copyIndex === 1} className="font-mono text-[0.65rem] sm:text-[0.7rem]">
                            {liveLogs.map((log, logIndex) => (
                              <div
                                key={`${copyIndex}-${logIndex}`}
                                className="grid grid-cols-[56px_90px_14px_90px_minmax(0,1fr)_65px] items-center gap-x-[10px] border-b border-white/10 px-2 py-3 text-slate-400"
                              >
                                <span className="whitespace-nowrap text-slate-500">{log.time}</span>
                                <span className="whitespace-nowrap text-[#34dcff]">{log.source}</span>
                                <span className="-translate-x-3 text-center text-slate-500" aria-hidden="true">→</span>
                                <span className="whitespace-nowrap text-[#01a0e7]">{log.dest}</span>
                                <span className="-translate-x-3 min-w-0">
                                  <span className="block truncate text-[11px] font-semibold text-slate-100 sm:text-xs" title={log.rule.title}>{log.rule.title}</span>
                                  <span className="mt-1 block truncate text-[10px] text-slate-500" title={log.rule.description}>{log.rule.description}</span>
                                </span>
                                <span className={log.status === "BLOCKED" ? "pl-3 font-semibold text-red-400" : "pl-3 font-semibold text-emerald-400"}>
                                  {log.status}
                                </span>
                              </div>
                            ))}
                          </div>
                        ))}
                      </motion.div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Orta Panel: Analiz & İstatistikler */}
              <div className="relative flex flex-col justify-center gap-8 bg-[radial-gradient(ellipse_at_center,rgba(1,160,231,0.05),transparent)] p-5 sm:p-8 lg:col-span-4">

                <div>
                  <h3 className="text-2xl font-bold text-white mb-2">{t.command.sysStatus}</h3>
                  <p className="text-sm text-slate-400">{t.command.sysStatusDesc}</p>
                </div>

                {/* Dinamik Skor Çubukları */}
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between text-xs font-mono text-slate-400 mb-2">
                      <span>{t.command.dpiCap}</span>
                      <span className="text-[#34dcff]">84%</span>
                    </div>
                    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: "84%" }}
                        transition={{ duration: 1.5, delay: 0.5, ease: "easeOut" }}
                        className="h-full bg-gradient-to-r from-[#0171c2] to-[#34dcff] relative"
                      >
                        <div className="absolute top-0 right-0 bottom-0 w-20 bg-gradient-to-r from-transparent to-white/30 animate-[shimmer_2s_infinite]" />
                      </motion.div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-mono text-slate-400 mb-2">
                      <span>{t.command.anomaly}</span>
                      <span className="text-[#01a0e7]">{t.command.anomalyDesc}</span>
                    </div>
                    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: "32%" }}
                        transition={{ duration: 1.5, delay: 0.7, ease: "easeOut" }}
                        className="h-full bg-gradient-to-r from-[#0171c2] to-[#00beff]"
                      />
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </motion.div>

          {/* Özel Animasyon CSS'leri */}
          <style dangerouslySetInnerHTML={{
            __html: `
            .mask-linear-fade {
              mask-image: linear-gradient(to bottom, transparent, black 10%, black 90%, transparent);
              -webkit-mask-image: linear-gradient(to bottom, transparent, black 10%, black 90%, transparent);
            }
            @keyframes shimmer {
              0% { transform: translateX(-100%); }
              100% { transform: translateX(400%); }
            }
          `}} />
        </section>

        {/* ================================================================
=================== BÖLÜM 5 - THREAT INTELLIGENCE ==================
================================================================ */}

        {false && (
        <section className="hidden">

          {/* GRID */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:42px_42px] opacity-20" />

          {/* Glow */}
          <div className="absolute left-1/2 top-1/2 w-[900px] h-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/10 blur-[180px]" />

          {/* Floating IPs */}
          {[
            "192.168.0.15",
            "10.0.4.22",
            "172.16.8.3",
            "185.44.21.8",
            "34.211.54.91",
            "52.92.10.5",
            "8.8.8.8",
            "1.1.1.1"
          ].map((ip, index) => (
            <motion.div
              key={index}
              initial={{ y: 120, opacity: 0 }}
              animate={{
                y: -850,
                opacity: [0, 0.15, 0.15, 0],
              }}
              transition={{
                duration: 18 + index * 2,
                repeat: Infinity,
                ease: "linear",
                delay: index * 2
              }}
              className="absolute font-mono text-xs text-cyan-400/20 select-none"
              style={{
                left: `${8 + index * 11}%`
              }}
            >
              {ip}
            </motion.div>
          ))}

          <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-14 px-5 sm:px-12 lg:grid-cols-2 lg:gap-20">

            {/* ================= LEFT ================= */}

            <motion.div
              initial={{ opacity: 0, x: -80 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
            >

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 text-sm font-medium backdrop-blur-xl">

                <Activity className="w-4 h-4" />

                Threat Intelligence Engine

              </div>

              <h2 className="mt-6 sm:mt-8 text-4xl sm:text-5xl lg:text-6xl leading-[1.1] sm:leading-[1.05] font-black tracking-tight">
                Her Paketi

                <br />

                <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 bg-clip-text text-transparent">

                  Görün.

                </span>

                <br />

                Her Tehdidi Durdurun.

              </h2>

              <p className="mt-8 max-w-xl text-lg leading-8 text-slate-400">

                IONWatcher yalnızca ağ trafiğini izlemez.
                Ağınız içerisindeki her paket,
                her bağlantı,
                her davranış ve her oturumu gerçek zamanlı olarak analiz ederek
                saldırıları oluşmadan önce belirler ve otomatik olarak müdahale eder.

              </p>

              <div className="mt-14 space-y-8">

                {[
                  {
                    title: "Gerçek Zamanlı Trafik Analizi",
                    text: "Milyonlarca paketi gecikme oluşturmadan analiz eder."
                  },
                  {
                    title: "Davranış Analizi",
                    text: "İmzası olmayan tehditleri davranışlarından yakalar."
                  },
                  {
                    title: "Otonom Müdahale",
                    text: "Riskli cihazları otomatik izole eder."
                  },
                  {
                    title: "Merkezi Görünürlük",
                    text: "Tüm lokasyonları tek panelden yönetin."
                  }
                ].map((item, i) => (

                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.15 }}
                    className="group flex gap-5 items-start"
                  >

                    <div className="relative mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-cyan-500/20 bg-cyan-500/10 backdrop-blur-xl overflow-hidden">
                      <div className="absolute inset-0 bg-cyan-400/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      <ShieldCheck className="relative z-10 w-5 h-5 text-cyan-300 group-hover:scale-110 transition-transform duration-300" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{item.title}</h3>
                      <p className="mt-2 text-slate-400 leading-7 max-w-md">
                        {item.text}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: .8, delay: .8 }}
                className="mt-16 flex flex-wrap gap-4 px-4"
              >
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: .95 }}
                  className="px-8 py-4 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 font-bold shadow-[0_0_40px_rgba(34,211,238,.35)]"
                >
                  Canlı Demoyu İncele
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: .95 }}
                  className="px-8 py-4 rounded-full border border-white/10 bg-white/[0.03] backdrop-blur-xl hover:border-cyan-500/40 transition-all"
                >
                  Teknik Doküman
                </motion.button>
              </motion.div>
            </motion.div>
            {/* ================= RIGHT (Sadece İstatistik Paneli) ================= */}
            <motion.div
              initial={{ opacity: 0, x: 80 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, delay: .4 }}
              className="flex justify-center lg:justify-end w-full"
            >
              <div className="w-full max-w-[360px] rounded-[2rem] border border-cyan-500/20 bg-[#06070b]/80 p-6 shadow-[0_0_60px_rgba(34,211,238,.08)] backdrop-blur-2xl sm:p-8">
                <div className="flex items-center justify-between">
                  <h3 className="text-white font-bold text-xl">
                    Realtime Statistics
                  </h3>
                  <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
                </div>
                <div className="mt-10 space-y-8">
                  {[
                    {
                      title: "Blocked Today",
                      value: "125,431",
                      color: "text-cyan-400",
                      width: "92%"
                    },
                    {
                      title: "Scanning",
                      value: "1.84 Tb/s",
                      color: "text-blue-400",
                      width: "84%"
                    },
                    {
                      title: "Connected Devices",
                      value: "4,287",
                      color: "text-indigo-400",
                      width: "74%"
                    },
                    {
                      title: "Threat Accuracy",
                      value: "99.98%",
                      color: "text-emerald-400",
                      width: "98%"
                    }
                  ].map((item, index) => (
                    <div key={index}>
                      <div className="flex justify-between mb-3">
                        <span className="text-slate-400 text-sm">
                          {item.title}
                        </span>
                        <span className={`font-bold ${item.color}`}>
                          {item.value}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: item.width }}
                          viewport={{ once: true }}
                          transition={{
                            duration: 1.2,
                            delay: index * .2
                          }}
                          className="relative h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500"
                        >
                          <div className="absolute inset-0 animate-[shimmer_2s_linear_infinite] bg-gradient-to-r from-transparent via-white/30 to-transparent" />
                        </motion.div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-10 rounded-2xl border border-white/10 bg-black/30 p-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center">
                      <ShieldCheck className="w-5 h-5 text-cyan-400" />
                    </div>
                    <div>
                      <p className="text-white font-semibold">
                        Security Status
                      </p>
                      <p className="text-xs text-emerald-400">
                        ALL SYSTEMS OPERATIONAL
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

          </div>

          {/* ====================== BOTTOM TICKER ====================== */}
          <div className="absolute bottom-0 left-0 w-full overflow-hidden border-t border-cyan-500/20 bg-[#030408]/80 backdrop-blur-2xl py-5 shadow-[0_-10px_30px_rgba(34,211,238,0.05)]">

            {/* Sağ ve Sol Kenarlardaki Yumuşak Kararma (Buğu) Efektleri */}
            <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#030408] via-[#030408]/80 to-transparent z-10 pointer-events-none" />
            <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#030408] via-[#030408]/80 to-transparent z-10 pointer-events-none" />

            <motion.div
              animate={{ x: ["0%", "-50%"] }}
              transition={{
                duration: 30,
                repeat: Infinity,
                ease: "linear"
              }}
              className="flex w-max gap-12 whitespace-nowrap"
            >
              {[
                "Zero Trust",
                "Threat Hunting",
                "Deep Packet Inspection",
                "Behavior Analysis",
                "AI Detection",
                "SIEM",
                "IDS",
                "IPS",
                "NAC",
                "Firewall",
                "Endpoint Security",
                "Cloud Security",
                "Threat Intelligence",
                "Network Visibility",
                "Packet Analytics",
                "Real-time Monitoring"
              ].concat([
                "Zero Trust",
                "Threat Hunting",
                "Deep Packet Inspection",
                "Behavior Analysis",
                "AI Detection",
                "SIEM",
                "IDS",
                "IPS",
                "NAC",
                "Firewall",
                "Endpoint Security",
                "Cloud Security",
                "Threat Intelligence",
                "Network Visibility",
                "Packet Analytics",
                "Real-time Monitoring"
              ]).map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 text-slate-400 hover:text-cyan-300 transition-colors duration-300 text-sm font-mono uppercase tracking-widest cursor-default group"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 group-hover:scale-150 transition-transform duration-300 shadow-[0_0_8px_#22d3ee]" />
                  <span>{item}</span>
                </div>
              ))}
            </motion.div>
          </div>

          <style jsx>{`
@keyframes shimmer{
0%{transform:translateX(-100%);}
100%{transform:translateX(250%);}
}
`}</style>
        </section>
        )}

        {/* === BÖLÜM 6: CONTACT === */}
        {/* masaüstünde sayfanın sonunda üst menünün altına tam oturur: yükseklik = ekran − menü (6rem) − üst/alt boşluk (2×1.5rem) */}
        <section id="contact" className="w-full scroll-mt-20 border border-white/15 bg-[#080a0e] p-3 sm:scroll-mt-24 sm:p-6 lg:flex lg:min-h-[calc(100svh-9rem)] lg:scroll-mt-[7.5rem] lg:flex-col">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:flex-1">

            {/* SOL KART: İletişim Bilgileri */}
            <div className="flex flex-col justify-center border border-cyan-300/25 bg-[#071015] p-6 lg:col-span-2 sm:p-10 lg:[@media(max-height:860px)]:p-7">
              <div>
                <h3 className="text-3xl font-extrabold text-white mb-2">{t.contact.title}</h3>
                <p className="text-cyan-200/70 text-sm mb-10 font-light leading-relaxed lg:[@media(max-height:860px)]:mb-6">
                  {t.contact.desc}
                </p>

                <div className="space-y-6 lg:[@media(max-height:860px)]:space-y-4">
                  {/* Merkez Ofis */}
                  <div className="flex gap-4 items-start">
                    <div className="w-10 h-10 rounded-xl bg-[#34dcff]/10 flex items-center justify-center shrink-0 border border-[#34dcff]/20 mt-1">
                      <MapPin className="w-5 h-5 text-[#34dcff]" />
                    </div>
                    <div>
                      <h4 className="text-white font-semibold text-sm mb-1">{t.contact.centerOffice}</h4>
                      <p className="text-slate-400 text-xs leading-relaxed">
                        {centerAddressStreet}
                        <br />
                        <span className="whitespace-nowrap">No:{centerAddressNumber}</span>{" "}{centerAddressCity.join(" ")}
                      </p>
                    </div>
                  </div>

                  {/* Ankara Ofisi */}
                  <div className="flex gap-4 items-start">
                    <div className="w-10 h-10 rounded-xl bg-[#00beff]/10 flex items-center justify-center shrink-0 border border-[#00beff]/20 mt-1">
                      <Landmark className="w-5 h-5 text-[#00beff]" />
                    </div>
                    <div>
                      <h4 className="text-white font-semibold text-sm mb-1">{t.contact.ankaraOffice}</h4>
                      <p className="text-slate-400 text-xs leading-relaxed">{t.contact.ankaraAddress}</p>
                    </div>
                  </div>

                  {/* Telefon */}
                  <div className="flex gap-4 items-start">
                    <div className="w-10 h-10 rounded-xl bg-[#01a0e7]/10 flex items-center justify-center shrink-0 border border-[#01a0e7]/20 mt-1">
                      <Phone className="w-5 h-5 text-[#01a0e7]" />
                    </div>
                    <div>
                      <h4 className="text-white font-semibold text-sm mb-1">{t.contact.phone}</h4>
                      <a className="text-slate-400 text-xs font-mono transition-colors hover:text-cyan-300" href="tel:+908502205232">
                        +90 850 220 52 32
                      </a>
                    </div>
                  </div>

                  {/* E-posta */}
                  <div className="flex gap-4 items-start">
                    <div className="w-10 h-10 rounded-xl bg-[#008cd2]/10 flex items-center justify-center shrink-0 border border-[#008cd2]/20 mt-1">
                      <Mail className="w-5 h-5 text-[#34dcff]" />
                    </div>
                    <div>
                      <h4 className="text-white font-semibold text-sm mb-1">{t.contact.email}</h4>
                      <a className="text-slate-400 text-xs font-mono transition-colors hover:text-cyan-300" href="mailto:ion@ion.net.tr">
                        ion@ion.net.tr
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* SAĞ KART: Form */}
            <div className="lg:col-span-3 p-4 sm:p-10 flex flex-col justify-center lg:[@media(max-height:860px)]:py-5">
              <div className="mb-8 lg:[@media(max-height:860px)]:mb-3">
                <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-cyan-400">
                  {formCopy.eyebrow}
                </p>
                <h3 className="max-w-xl text-2xl font-bold leading-tight text-white sm:text-3xl lg:[@media(max-height:860px)]:text-2xl">
                  {formCopy.title}
                </h3>
              </div>

              <form className="space-y-6 lg:[@media(max-height:860px)]:space-y-3" onSubmit={handleContactSubmit}>
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="contact-website">Website</label>
                  <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 lg:[@media(max-height:860px)]:gap-4">
                  <div className="space-y-2">
                    <label htmlFor="contact-name" className="text-sm font-medium text-slate-300">{t.contact.name}</label>
                    <input id="contact-name" name="name" type="text" autoComplete="given-name" required minLength={2} placeholder={t.contact.name} className={contactInputClassName} />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="contact-surname" className="text-sm font-medium text-slate-300">{t.contact.surname}</label>
                    <input id="contact-surname" name="surname" type="text" autoComplete="family-name" required minLength={2} placeholder={t.contact.surname} className={contactInputClassName} />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="contact-company" className="text-sm font-medium text-slate-300">{t.contact.company}</label>
                  <input id="contact-company" name="company" type="text" autoComplete="organization" placeholder={t.contact.company} className={contactInputClassName} />
                </div>

                <div className="space-y-2">
                  <label htmlFor="contact-email" className="text-sm font-medium text-slate-300">{t.contact.email}</label>
                  <input id="contact-email" name="email" type="email" autoComplete="email" inputMode="email" required placeholder="ornek@sirketiniz.com" className={contactInputClassName} />
                </div>

                <div className="space-y-2">
                  <label htmlFor="contact-message" className="text-sm font-medium text-slate-300">{t.contact.message}</label>
                  <textarea id="contact-message" name="message" rows={4} required minLength={10} placeholder={t.contact.message} className={`${contactInputClassName} resize-none lg:[@media(max-height:860px)]:h-20`} />
                </div>

                <div className="space-y-3">
                  <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-slate-300">
                    <input
                      name="kvkkAccepted"
                      type="checkbox"
                      required
                      className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-cyan-400"
                    />
                    <span>
                      <Link
                        href="/tr/iletisim-formu-kvkk-aydinlatma-metni"
                        target="_blank"
                        className="font-medium text-cyan-400 underline underline-offset-4 transition-colors hover:text-cyan-300"
                      >
                        İletişim Formu KVKK Aydınlatma Metni&apos;ni
                      </Link>{" "}
                      okudum.
                    </span>
                  </label>
                  <button type="submit" disabled={contactStatus === "sending"} className="flex w-full items-center justify-center gap-2 rounded-md border border-cyan-300 bg-cyan-300 py-4 lg:[@media(max-height:860px)]:py-3 text-base font-bold text-slate-950 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#030308] disabled:cursor-wait disabled:opacity-60">
                    {contactStatus === "sending" ? contactStatusCopy[currentLang].sending : t.contact.send}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  {contactStatus === "success" && (
                    <p role="status" className="text-center text-sm text-emerald-400">{contactStatusCopy[currentLang].success}</p>
                  )}
                  {contactStatus === "error" && (
                    <p role="alert" className="text-center text-sm text-red-400">{contactStatusCopy[currentLang].error}</p>
                  )}
                  <p className="text-center text-xs leading-relaxed text-slate-500">{formCopy.note}</p>
                </div>
              </form>
            </div>

          </div>
        </section>

      </main>
    </div>
  );
}
