"use client";

import { motion } from "framer-motion";
import { memo, useEffect, useRef, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import screen01 from "@/public/ionwatcher-screen-01.png";
import screen02 from "@/public/ionwatcher-screen-02.png";
import screen03 from "@/public/ionwatcher-screen-03.png";
import type { Language } from "@/dictionaries/translations";

interface ProductShowcaseProps {
  language: Language;
}

const copy: Record<
  Language,
  {
    eyebrow: string;
    title: string;
    accent: string;
    description: string;
    main: string;
    threat: string;
    incident: string;
    placeholder: string;
    hint: string;
  }
> = {
  TR: {
    eyebrow: "ION Watcher arayüzü",
    title: "Güvenlik olayları ve canlı trafik.",
    accent: "Tek ve anlaşılır bir görünüm.",
    description: "Gerçek zamanlı olay listesi, kaynak ve hedef IP görünürlüğü, engellenen trafik takibi ve geçmişe dönük inceleme aynı platformda sunulur.",
    main: "Canlı trafik ve olaylar",
    threat: "Trafik görünümü",
    incident: "Alarm detayı",
    placeholder: "Görsel alanı",
    hint: "Ürün ekran görüntüsü daha sonra buraya eklenecek",
  },
  EN: {
    eyebrow: "Platform experience",
    title: "Complex network data.",
    accent: "One clear view.",
    description: "Operations teams manage traffic, threats and response workflows in one workspace without losing context.",
    main: "Main dashboard",
    threat: "Threat map",
    incident: "Incident detail",
    placeholder: "Image placeholder",
    hint: "Product screenshot will be placed here later",
  },
  DE: {
    eyebrow: "Plattformerlebnis",
    title: "Komplexe Netzwerkdaten.",
    accent: "Eine klare Ansicht.",
    description: "Betriebsteams verwalten Datenverkehr, Bedrohungen und Reaktionen in einem einzigen Arbeitsbereich.",
    main: "Haupt-Dashboard",
    threat: "Bedrohungskarte",
    incident: "Vorfallsdetails",
    placeholder: "Bildbereich",
    hint: "Der Produkt-Screenshot wird später hier eingefügt",
  },
  RU: {
    eyebrow: "Возможности платформы",
    title: "Сложные сетевые данные.",
    accent: "Единое понятное представление.",
    description: "Команды управляют трафиком, угрозами и реагированием в одном рабочем пространстве без потери контекста.",
    main: "Главная панель",
    threat: "Карта угроз",
    incident: "Детали инцидента",
    placeholder: "Область изображения",
    hint: "Снимок продукта будет добавлен сюда позже",
  },
  AR: {
    eyebrow: "تجربة المنصة",
    title: "بيانات شبكة معقدة.",
    accent: "رؤية واحدة واضحة.",
    description: "تدير فرق العمليات حركة المرور والتهديدات والاستجابة في مساحة عمل واحدة دون فقدان السياق.",
    main: "لوحة التحكم الرئيسية",
    threat: "خريطة التهديدات",
    incident: "تفاصيل الحادث",
    placeholder: "مساحة الصورة",
    hint: "ستتم إضافة لقطة شاشة المنتج هنا لاحقًا",
  },
};

interface ShowcaseImageProps {
  src: StaticImageData;
  alt: string;
  sizes: string;
  closeLabel: string;
}

function ShowcaseImage({ src, alt, sizes, closeLabel }: ShowcaseImageProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      dialog.close();
    };
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className="block w-full cursor-zoom-in overflow-hidden rounded-xl bg-[#06111b] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#34dcff]"
      >
      <Image
        src={src}
        alt={alt}
        sizes={sizes}
        unoptimized
        className="block h-auto w-full"
      />
      </button>
      <dialog
        ref={dialogRef}
        aria-label={alt}
        onClose={() => setIsOpen(false)}
        onCancel={() => setIsOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setIsOpen(false);
        }}
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none items-center justify-center bg-transparent p-4 outline-none backdrop:bg-black/85 backdrop:backdrop-blur-sm open:flex sm:p-8"
      >
        <div className="relative max-w-7xl overflow-hidden rounded-xl border border-white/20 bg-[#06111b] shadow-2xl">
          <Image
            src={src}
            alt={alt}
            unoptimized
            className="block h-auto max-h-[calc(100dvh-2rem)] w-auto max-w-full object-contain sm:max-h-[calc(100dvh-4rem)]"
          />
          <button
            type="button"
            aria-label={closeLabel}
            onClick={() => setIsOpen(false)}
            className="absolute right-2 top-2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/80 text-3xl text-white hover:bg-black focus-visible:outline-2 focus-visible:outline-[#34dcff]"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
      </dialog>
    </>
  );
}

function ProductShowcase({ language }: ProductShowcaseProps) {
  const t = copy[language];
  const closeLabel = { TR: "Kapat", EN: "Close", DE: "Schließen", RU: "Закрыть", AR: "إغلاق" }[language];

  return (
    <section id="product-showcase" className="relative left-1/2 w-screen -translate-x-1/2 scroll-mt-16 overflow-hidden bg-[#030308] pb-20 pt-12 sm:scroll-mt-20 sm:pb-24 sm:pt-12">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_55%,rgba(1,160,231,0.18),transparent_48%)]" />
      <div className="pointer-events-none absolute left-1/2 top-[54%] h-[36rem] w-[70rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#0171c2]/10" />
      <div className="pointer-events-none absolute left-1/2 top-[54%] h-[28rem] w-[55rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#34dcff]/10" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-12">
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8 }}
          className="mx-auto max-w-4xl text-center"
        >
          <h2 className="text-3xl font-black leading-[1.03] tracking-tight text-white min-[380px]:text-4xl sm:text-6xl lg:text-7xl">
            {t.title}<br />
            <span className="bg-gradient-to-r from-[#34dcff] via-[#00beff] to-[#0171c2] bg-clip-text text-transparent">{t.accent}</span>
          </h2>
          <p className="mx-auto mt-7 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg">{t.description}</p>
        </motion.div>

        <div className="relative mx-auto mt-12 max-w-6xl sm:mt-24">
          <div className="grid gap-4 sm:gap-6 md:grid-cols-2 md:gap-8">
            <motion.div
              initial={{ opacity: 0, y: 35 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="overflow-hidden rounded-2xl border border-white/15 bg-[#0a0c12] p-2 shadow-2xl sm:p-3"
            >
              <div className="overflow-hidden rounded-xl">
                <ShowcaseImage src={screen02} alt={t.main} sizes="(max-width: 767px) 90vw, 560px" closeLabel={closeLabel} />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 35 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, delay: 0.12, ease: "easeOut" }}
              className="overflow-hidden rounded-2xl border border-white/15 bg-[#0a0c12] p-2 shadow-2xl sm:p-3"
            >
              <div className="overflow-hidden rounded-xl">
                <ShowcaseImage src={screen03} alt={t.threat} sizes="(max-width: 767px) 90vw, 560px" closeLabel={closeLabel} />
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
            className="mx-auto mt-4 overflow-hidden rounded-2xl border border-white/15 bg-[#0a0c12] p-2 shadow-2xl sm:mt-6 sm:p-3 md:mt-8 md:w-[calc(75%-1.5rem)]"
          >
            <div className="overflow-hidden rounded-xl">
              <ShowcaseImage src={screen01} alt={t.incident} sizes="(max-width: 767px) 90vw, 840px" closeLabel={closeLabel} />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default memo(ProductShowcase);
