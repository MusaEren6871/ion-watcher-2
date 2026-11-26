"use client";

import { motion } from "framer-motion";
import { memo } from "react";
import { Network } from "lucide-react";
import type { Language } from "@/dictionaries/translations";

interface ThreatPipelineProps {
  language: Language;
}

const copy: Record<
  Language,
  {
    title: string;
    accent: string;
    description: string;
    core: string;
    signals: string[];
    outcomes: { title: string; description: string }[];
  }
> = {
  TR: {
    title: "Ağınız konuşur.",
    accent: "ION Watcher anlamlandırır.",
    description: "Dağınık trafiği tek bir operasyon görünümünde birleştirin. Ne olduğunu görün, önemli olanı ayırın ve doğru kararı hızla verin.",
    core: "Canlı Ağ Görünümü",
    signals: ["Trafik", "Protokol", "Olay", "Politika"],
    outcomes: [
      { title: "Her bağlantıyı görün", description: "Ağınızdaki iletişim akışını kaynağından hedefine kadar izleyin." },
      { title: "Gürültüyü ayıklayın", description: "Yoğun trafik içinden araştırılması gereken hareketleri öne çıkarın." },
      { title: "Kontrolü koruyun", description: "Olayları tek merkezden inceleyin ve belirlediğiniz politikaları uygulayın." },
    ],
  },
  EN: {
    title: "Your network speaks.",
    accent: "ION Watcher makes sense of it.",
    description: "Bring fragmented traffic into one operational view. See what is happening, isolate what matters and make the right call faster.",
    core: "Live Network View",
    signals: ["Traffic", "Protocol", "Events", "Policy"],
    outcomes: [
      { title: "See every connection", description: "Follow communication across your network from source to destination." },
      { title: "Cut through the noise", description: "Surface the activity that deserves investigation from high-volume traffic." },
      { title: "Stay in control", description: "Investigate events centrally and enforce the policies you define." },
    ],
  },
  DE: {
    title: "Ihr Netzwerk spricht.",
    accent: "ION Watcher schafft Klarheit.",
    description: "Führen Sie verteilten Datenverkehr in einer operativen Ansicht zusammen. Erkennen Sie Relevantes und entscheiden Sie schneller.",
    core: "Live-Netzwerkansicht",
    signals: ["Verkehr", "Protokoll", "Ereignisse", "Richtlinie"],
    outcomes: [
      { title: "Jede Verbindung sehen", description: "Verfolgen Sie Kommunikation im Netzwerk von der Quelle bis zum Ziel." },
      { title: "Relevantes erkennen", description: "Heben Sie prüfenswerte Aktivitäten aus hohem Datenaufkommen hervor." },
      { title: "Kontrolle behalten", description: "Untersuchen Sie Ereignisse zentral und setzen Sie Ihre Richtlinien um." },
    ],
  },
  RU: {
    title: "Ваша сеть говорит.",
    accent: "ION Watcher вносит ясность.",
    description: "Объедините разрозненный трафик в едином операционном представлении. Выделяйте главное и принимайте решения быстрее.",
    core: "Сеть в реальном времени",
    signals: ["Трафик", "Протокол", "События", "Политика"],
    outcomes: [
      { title: "Видеть каждое соединение", description: "Отслеживайте сетевые коммуникации от источника до назначения." },
      { title: "Отделять важное", description: "Выделяйте действия, требующие проверки, в большом потоке данных." },
      { title: "Сохранять контроль", description: "Исследуйте события централизованно и применяйте свои политики." },
    ],
  },
  AR: {
    title: "شبكتك تتحدث.",
    accent: "ION Watcher يمنحها الوضوح.",
    description: "اجمع حركة الشبكة المتفرقة في رؤية تشغيلية واحدة، وحدد ما يستحق الاهتمام واتخذ القرار الصحيح بسرعة.",
    core: "رؤية الشبكة المباشرة",
    signals: ["الحركة", "البروتوكول", "الأحداث", "السياسة"],
    outcomes: [
      { title: "شاهد كل اتصال", description: "تتبع الاتصالات عبر شبكتك من المصدر إلى الوجهة." },
      { title: "ركز على المهم", description: "أبرز الأنشطة التي تستحق التحقيق وسط حركة البيانات الكثيفة." },
      { title: "حافظ على السيطرة", description: "حقق في الأحداث مركزياً وطبق السياسات التي تحددها." },
    ],
  },
};

const signalPositions = [
  "left-[8%] top-[16%]",
  "right-[6%] top-[20%]",
  "bottom-[14%] left-[6%]",
  "bottom-[10%] right-[7%]",
];

function ThreatPipeline({ language }: ThreatPipelineProps) {
  const t = copy[language];

  return (
    <section className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden border-y border-white/10 bg-[#06080b] py-20 sm:py-28">
      <div className="pipeline-grid pointer-events-none absolute inset-0 opacity-15" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#34dcff]/70 to-transparent" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-12">
        <div className="grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <motion.div
            initial={{ opacity: 0, x: -35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.75 }}
          >
            <h2 className="text-4xl font-black leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-7xl">
              {t.title}<br />
              <span className="text-[#34dcff]">{t.accent}</span>
            </h2>
            <p className="mt-8 max-w-xl text-lg leading-8 text-slate-300 sm:text-xl sm:leading-9">
              {t.description}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.9 }}
            className="relative mx-auto aspect-square w-full max-w-[600px]"
          >
            <div className="absolute inset-[10%] rounded-full border border-[#34dcff]/15" />
            <div className="absolute inset-[22%] rounded-full border border-[#34dcff]/25" />
            <div className="absolute inset-[10%] rounded-full border-r border-t border-[#34dcff]/55" />
            <div className="absolute left-1/2 top-1/2 h-[72%] w-px -translate-x-1/2 -translate-y-1/2 bg-gradient-to-b from-transparent via-[#34dcff]/25 to-transparent" />
            <div className="absolute left-1/2 top-1/2 h-px w-[72%] -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-transparent via-[#34dcff]/25 to-transparent" />

            <div className="absolute left-1/2 top-1/2 flex h-40 w-40 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-[#34dcff]/50 bg-[#07141b] text-center shadow-[0_0_70px_rgba(52,220,255,0.16)] sm:h-48 sm:w-48">
              <Network className="mb-4 h-10 w-10 text-[#34dcff]" aria-hidden="true" />
              <span className="max-w-32 text-lg font-semibold leading-6 text-white">{t.core}</span>
            </div>

            {t.signals.map((signal, index) => (
              <div
                key={signal}
                className={`absolute ${signalPositions[index]} flex min-h-16 items-center border border-white/15 bg-[#090d11]/95 px-5 text-base font-semibold text-slate-200 shadow-2xl sm:text-lg`}
              >
                <span className="mr-3 h-2.5 w-2.5 bg-[#34dcff] shadow-[0_0_12px_#34dcff]" />
                {signal}
              </div>
            ))}
          </motion.div>
        </div>

        <div className="mt-16 grid overflow-hidden border border-white/15 bg-[#080b0f]/90 md:grid-cols-3 sm:mt-24">
          {t.outcomes.map((outcome, index) => {
            return (
              <motion.article
                key={outcome.title}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.45 }}
                transition={{ duration: 0.55, delay: index * 0.12 }}
                className="group relative border-b border-white/15 p-8 last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0 lg:p-10"
              >
                <span className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-[#34dcff] transition-transform duration-300 group-hover:scale-x-100" aria-hidden="true" />
                <span className="ml-auto block h-px w-16 bg-white/15 transition-colors duration-300 group-hover:bg-[#34dcff]/60" aria-hidden="true" />
                <h3 className="mt-8 text-2xl font-bold leading-tight text-white md:min-h-[4.5rem] lg:min-h-20 lg:text-3xl">{outcome.title}</h3>
                <p className="mt-5 text-base leading-7 text-slate-400 sm:text-lg sm:leading-8">{outcome.description}</p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default memo(ThreatPipeline);
