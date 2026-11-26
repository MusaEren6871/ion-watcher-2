export type Language = "TR" | "EN" | "AR" | "RU" | "DE";

export const languages: { code: Language; label: string; flag: string }[] = [
  { code: "TR", label: "Türkçe", flag: "🇹🇷" },
  { code: "EN", label: "English", flag: "🇬🇧" },
  { code: "DE", label: "Deutsch", flag: "🇩🇪" },
  { code: "RU", label: "Русский", flag: "🇷🇺" },
  { code: "AR", label: "العربية", flag: "🇸🇦" },
];

export const heroStats: Record<
  Language,
  { value: string; label: string }[]
> = {
  TR: [
    { value: "Gerçek Zamanlı", label: "Trafik izleme" },
    { value: "IDS / IPS", label: "Kontrollü koruma" },
  ],
  EN: [
    { value: "24/7", label: "Continuous monitoring" },
    { value: "L2–L7", label: "Layer analysis" },
  ],
  DE: [
    { value: "24/7", label: "Kontinuierliche Überwachung" },
    { value: "L2–L7", label: "Schichtanalyse" },
  ],
  RU: [
    { value: "24/7", label: "Непрерывный мониторинг" },
    { value: "L2–L7", label: "Анализ уровней" },
  ],
  AR: [
    { value: "24/7", label: "مراقبة مستمرة" },
    { value: "L2–L7", label: "تحليل الطبقات" },
  ],
};

export const contactFormCopy: Record<
  Language,
  { eyebrow: string; title: string; note: string }
> = {
  TR: {
    eyebrow: "Güvenli iletişim kanalı",
    title: "İhtiyacınızı birlikte değerlendirelim.",
    note: "Gönderdiğiniz bilgiler yalnızca talebinize dönüş yapmak için kullanılır.",
  },
  EN: {
    eyebrow: "Secure contact channel",
    title: "Let’s evaluate your needs together.",
    note: "Your information is used only to respond to your request.",
  },
  DE: {
    eyebrow: "Sicherer Kontaktkanal",
    title: "Lassen Sie uns Ihren Bedarf gemeinsam bewerten.",
    note: "Ihre Angaben werden nur zur Beantwortung Ihrer Anfrage verwendet.",
  },
  RU: {
    eyebrow: "Безопасный канал связи",
    title: "Давайте вместе оценим ваши потребности.",
    note: "Ваши данные используются только для ответа на ваш запрос.",
  },
  AR: {
    eyebrow: "قناة اتصال آمنة",
    title: "دعنا نقيّم احتياجاتك معًا.",
    note: "تُستخدم معلوماتك فقط للرد على طلبك.",
  },
};

export const translations: Record<Language, {
  nav: { home: string; features: string; command: string; contact: string; demo: string };
  hero: { badge: string; title1: string; title2: string; title3: string; desc: string; btnExplore: string; btnContact: string };
  features: { bgText: string; title1: string; title2: string; desc: string; card1Title: string; card1Desc: string; card2Title: string; card2Desc: string; card3Title: string; card3Desc: string };
  command: { badge: string; title1: string; title2: string; liveLogs: string; sysStatus: string; sysStatusDesc: string; threatLevel: string; dpiCap: string; anomaly: string; anomalyDesc: string; mgmtTitle: string; mgmtDesc: string };
  contact: { title: string; desc: string; centerOffice: string; centerAddress: string; ankaraOffice: string; ankaraAddress: string; phone: string; email: string; name: string; surname: string; company: string; message: string; send: string };
}> = {
  TR: {
    nav: { home: "Ana Sayfa", features: "Özellikler", command: "Komuta Merkezi", contact: "İletişim", demo: "Demo Talebi" },
    hero: { badge: "Network Detection & Response", title1: "Ağ Trafiğinizi", title2: "Görünür", title3: "ve Yönetilebilir Kılın.", desc: "ION Watcher; paket ve protokol analizine dayalı mimarisiyle ağ trafiğini gerçek zamanlı izler, imza ve kural tabanlı tehditleri tespit eder ve olayları merkezi, anlaşılır bir arayüzde sunar.", btnExplore: "ION Watcher'ı Keşfet", btnContact: "İletişime Geç" },
    features: { bgText: "IONWATCHER", title1: "Ağda Olanı", title2: "Doğrudan Görün.", desc: "Log odaklı yaklaşımları tamamlayan ION Watcher, canlı paket ve protokol trafiğine odaklanarak ağ içi iletişim davranışlarını görünür kılar.", card1Title: "Paket & Protokol Analizi", card1Desc: "Paket yapılarını, protokolleri ve iletişim davranışlarını katmanlı olarak gerçek zamanlı inceler.", card2Title: "Kontrollü IDS / IPS", card2Desc: "TAP veya SPAN ile pasif izler; ihtiyaç halinde inline konumlandırılarak belirlenen kurallar kapsamında şüpheli trafiği engeller.", card3Title: "Bağlamsal Tehdit Görünürlüğü", card3Desc: "Ağ içi hareketleri, olağandışı bağlantıları ve şüpheli trafik davranışlarını anlamlı uyarılara dönüştürür." },
    command: { badge: "ION WATCHER ARAYÜZÜ", title1: "Canlı Trafik ve Olaylar.", title2: "Tek Platformda.", liveLogs: "GERÇEK ZAMANLI OLAY LİSTESİ", sysStatus: "Ağ Görünürlüğü", sysStatusDesc: "Kaynak ve hedef iletişimleri merkezi olarak izleyin.", threatLevel: "KURAL VE TRAFİK ANALİZİ AKTİF", dpiCap: "Paket & Protokol Analizi", anomaly: "Olay Toplama", anomalyDesc: "Merkezi Görünüm", mgmtTitle: "Merkezi ve Anlaşılır Arayüz", mgmtDesc: "Canlı trafik durumunu, alarm detaylarını ve geçmişe dönük olayları filtreleyin, sorgulayın ve inceleyin." },
    contact: { title: "İletişime Geçin", desc: "Siber güvenlik çözümlerimiz ve kurumsal entegrasyonlar için ekibimizle doğrudan bağlantı kurun.", centerOffice: "Merkez Ofis", centerAddress: "Merkez Mahallesi Akar Caddesi iTowers Bomonti No: 3/23 Şişli - İstanbul", ankaraOffice: "Ankara Ofisi", ankaraAddress: "Aso Teknopark, Ahi Evran OSB, Erkunt Cd. No:3/61, 06935 Sincan/Ankara", phone: "Telefon", email: "E-posta", name: "Adınız", surname: "Soyadınız", company: "Şirket Adı", message: "Mesajınız", send: "Mesaj Gönder" }
  },
  EN: {
    nav: { home: "Home", features: "Features", command: "Command Center", contact: "Contact", demo: "Request Demo" },
    hero: { badge: "Next-Gen Network Monitoring & Threat Detection", title1: "Make Threats", title2: "Visible", title3: "In Your Network.", desc: "Monitor your corporate network traffic 7/24 seamlessly. Detect and respond to cyber attacks within seconds using advanced rule sets and traffic analysis.", btnExplore: "Explore Platform", btnContact: "Get in Touch" },
    features: { bgText: "IONWATCHER", title1: "Push The", title2: "Limits.", desc: "Beyond ordinary firewalls. Aggressive and proactive defense architecture analyzing every packet on your network.", card1Title: "Deep Packet Inspection", card1Desc: "Advanced DPI engine uncovering malicious activities hidden even within encrypted tunnels.", card2Title: "Active & Autonomous Response", card2Desc: "Autonomous decision mechanism providing instant blocking and isolation within seconds without human intervention.", card3Title: "Zero-Day Protection", card3Desc: "Hunt down unknown attacks with Heuristic AI behavior analysis before signatures are even created." },
    command: { badge: "Command_Center_v2.0", title1: "Your Entire Network.", title2: "On a Single Screen.", liveLogs: "LIVE TRAFFIC LOGS", sysStatus: "System Status", sysStatusDesc: "All network nodes active and monitored.", threatLevel: "THREAT LEVEL: LOW", dpiCap: "DPI Engine Capacity", anomaly: "Anomaly Detection (Last 24h)", anomalyDesc: "12 Events Blocked", mgmtTitle: "Central Management Console", mgmtDesc: "Manage your cybersecurity infrastructure, build rule sets, and export audit reports from a single pane of glass." },
    contact: { title: "Get in Touch", desc: "Connect directly with our team for cybersecurity solutions and enterprise integrations.", centerOffice: "Headquarters", centerAddress: "Merkez Mah. Akar Cad. iTowers Bomonti No: 3/23 Sisli - Istanbul", ankaraOffice: "Ankara Office", ankaraAddress: "Aso Teknopark, Ahi Evran OSB, Erkunt Cd. No:3/61, 06935 Sincan/Ankara", phone: "Phone", email: "Email", name: "First Name", surname: "Last Name", company: "Company Name", message: "Your Message", send: "Send Message" }
  },
  DE: {
    nav: { home: "Startseite", features: "Funktionen", command: "Kommandozentrale", contact: "Kontakt", demo: "Demo Anfordern" },
    hero: { badge: "Netzwerküberwachung & Bedrohungserkennung", title1: "Machen Sie", title2: "Bedrohungen", title3: "Sichtbar.", desc: "Überwachen Sie Ihren Unternehmensnetzwerkverkehr rund um die Uhr. Erkennen Sie Cyberangriffe in Sekundenschnelle.", btnExplore: "Plattform Erkunden", btnContact: "Kontaktieren" },
    features: { bgText: "IONWATCHER", title1: "Grenzen", title2: "Aufheben.", desc: "Jenseits gewöhnlicher Firewalls. Aggressive und proaktive Verteidigungsarchitektur.", card1Title: "Deep Packet Inspection", card1Desc: "Fortschrittliche DPI-Engine zur Aufdeckung versteckter Bedrohungen.", card2Title: "Autonome Reaktion", card2Desc: "Automatische Blockierung und Isolierung in Sekundenschnelle.", card3Title: "Zero-Day-Schutz", card3Desc: "Unbekannte Angriffe mit KI-Verhaltensanalyse bekämpfen." },
    command: { badge: "Command_Center_v2.0", title1: "Ihr Gesamtes Netzwerk.", title2: "Auf Einem Bildschirm.", liveLogs: "LIVE TRAFFIC LOGS", sysStatus: "Systemstatus", sysStatusDesc: "Alle Netzwerkknoten aktiv und überwacht.", threatLevel: "BEDROHUNGSSTUFE: NIEDRIG", dpiCap: "DPI-Engine Kapazität", anomaly: "Anomalieerkennung (24h)", anomalyDesc: "12 Ereignisse Blockiert", mgmtTitle: "Zentrale Verwaltungskonsole", mgmtDesc: "Verwalten Sie Ihre Cybersicherheitsinfrastruktur über eine einzige Oberfläche." },
    contact: { title: "Kontakt Aufnehmen", desc: "Verbinden Sie sich direkt mit unserem Team.", centerOffice: "Hauptsitz", centerAddress: "iTowers Bomonti No: 3/23 Sisli - Istanbul", ankaraOffice: "Büro Ankara", ankaraAddress: "Aso Teknopark, Ahi Evran OSB, Erkunt Cd. No:3/61, 06935 Sincan/Ankara", phone: "Telefon", email: "E-Mail", name: "Vorname", surname: "Nachname", company: "Firmenname", message: "Ihre Nachricht", send: "Nachricht Senden" }
  },
  RU: {
    nav: { home: "Главная", features: "Функции", command: "Командный Центр", contact: "Контакты", demo: "Демо-версия" },
    hero: { badge: "Мониторинг Сети и Обнаружение Угроз", title1: "Сделайте Угрозы", title2: "Видимыми", title3: "В Вашей Сети.", desc: "Круглосуточный мониторинг корпоративного сетевого трафика. Обнаруживайте кибератаки за считанные секунды.", btnExplore: "Обзор Платформы", btnContact: "Связаться" },
    features: { bgText: "IONWATCHER", title1: "Стирайте", title2: "Границы.", desc: "За пределами обычных фаерволов. Агрессивная и проактивная архитектура защиты.", card1Title: "Глубокий Анализ Пакетов", card1Desc: "Передовой движок DPI для обнаружения вредоносной активности.", card2Title: "Автономное Реагирование", card2Desc: "Автоматическая блокировка и изоляция за секунды.", card3Title: "Защита от Нулевого Дня", card3Desc: "Охота за неизвестными атаками с помощью ИИ-анализа поведения." },
    command: { badge: "Command_Center_v2.0", title1: "Вся Ваша Сеть.", title2: "На Одном Экране.", liveLogs: "LIVETRAFFIC_LOGS", sysStatus: "Статус Системы", sysStatusDesc: "Все сетевые узлы активны и отслеживаются.", threatLevel: "УРОВЕНЬ УГРОЗЫ: НИЗКИЙ", dpiCap: "Емкость Движка DPI", anomaly: "Обнаружение Аномалий (24ч)", anomalyDesc: "Заблокировано 12 Событий", mgmtTitle: "Центральная Консоль Управления", mgmtDesc: "Управляйте инфраструктурой кибербезопасности из единого интерфейса." },
    contact: { title: "Связаться с Нами", desc: "Свяжитесь с нашей командой напрямую.", centerOffice: "Головной Офис", centerAddress: "iTowers Bomonti No: 3/23 Sisli - Стамбул", ankaraOffice: "Офис в Анкаре", ankaraAddress: "Aso Teknopark, Ahi Evran OSB, Erkunt Cd. No:3/61, 06935 Sincan/Ankara", phone: "Телефон", email: "Эл. почта", name: "Имя", surname: "Фамилия", company: "Название Компании", message: "Ваше Сообщение", send: "Отправить Сообщение" }
  },
  AR: {
    nav: { home: "الرئيسية", features: "الميزات", command: "مركز القيادة", contact: "اتصل بنا", demo: "طلب تجربة" },
    hero: { badge: "رصد الشبكات واكتشاف التهديدات الجيل القادم", title1: "اجعل", title2: "التهديدات", title3: "مرئية في شبكتك.", desc: "راقب حركة مرور شبكة مؤسستك على مدار الساعة طوال أيام الأسبوع وتصدى للهجمات الإلكترونية في ثوانٍ.", btnExplore: "استكشف المنصة", btnContact: "تواصل معنا" },
    features: { bgText: "IONWATCHER", title1: "تجاوز", title2: "الحدود.", desc: "تجاوز الجدران النارية العادية. بنية دفاعية هجومية واستباقية.", card1Title: "فحص الحزم العميق", card1Desc: "محرك DPI متقدم لكشف الأنشطة الخبيثة المخفية.", card2Title: "استجابة ذاتية نشطة", card2Desc: "حظر وعزل تلقائي في ثوانٍ دون تدخل بشري.", card3Title: "حماية من ثغرات اليوم صفر", card3Desc: "اصطياد الهجمات غير المعروفة باستخدام التحليل السلوكي للذكاء الاصطناعي." },
    command: { badge: "Command_Center_v2.0", title1: "شبكتك بالكامل.", title2: "في شاشة واحدة.", liveLogs: "سجلات المرور المباشرة", sysStatus: "حالة النظام", sysStatusDesc: "جميع العقد النشطة تحت المراقبة.", threatLevel: "مستوى التهديد: منخفض", dpiCap: "سعة محرك DPI", anomaly: "كشف الشذوذ (آخر 24 ساعة)", anomalyDesc: "تم حظر 12 حدثًا", mgmtTitle: "لوحة التحكم المركزية", mgmtDesc: "إدارة البنية التحتية للأمن السيبراني وإنشاء القواعد من واجهة واحدة." },
    contact: { title: "تواصل معنا", desc: "تواصل مباشرة مع فريقنا للحصول على حلول الأمن السيبراني.", centerOffice: "المقر الرئيسي", centerAddress: "iTowers Bomonti No: 3/23 Sisli - إسطنبول", ankaraOffice: "مكتب أنقرة", ankaraAddress: "Aso Teknopark, Ahi Evran OSB, Erkunt Cd. No:3/61, 06935 Sincan/Ankara", phone: "الهاتف", email: "البريد الإلكتروني", name: "الاسم الأول", surname: "اسم العائلة", company: "اسم الشركة", message: "رسالتك", send: "إرسال الرسالة" }
  }
};
