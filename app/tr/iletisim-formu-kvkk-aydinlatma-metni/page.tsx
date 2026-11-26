import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "İletişim Formu KVKK Aydınlatma Metni | ION Watcher",
  description: "ION iletişim formu kapsamında işlenen kişisel verilere ilişkin aydınlatma metni.",
};

const sectionClassName = "space-y-4 border-t border-white/10 pt-8";
const headingClassName = "text-xl font-bold text-white sm:text-2xl";
const paragraphClassName = "text-sm leading-7 text-slate-300 sm:text-base sm:leading-8";
const listClassName = "list-disc space-y-2 pl-6 text-sm leading-7 text-slate-300 sm:text-base sm:leading-8";

function IdentityRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-white/10 py-4 sm:grid-cols-[220px_1fr] sm:gap-6">
      <dt className="font-semibold text-cyan-300">{label}</dt>
      <dd className="text-slate-300">{children}</dd>
    </div>
  );
}

export default function KvkkNoticePage() {
  return (
    <main className="min-h-screen bg-[#030308] px-4 py-8 text-white sm:px-8 sm:py-12">
      <article className="mx-auto max-w-4xl overflow-hidden border border-white/15 bg-[#080a0e] shadow-[0_0_80px_rgba(34,211,238,0.08)]">
        <header className="border-b border-cyan-300/20 bg-[#071015] px-6 py-8 sm:px-12 sm:py-12">
          <div className="mb-8 flex items-center justify-between gap-6">
            <Link href="/tr#contact" className="inline-flex items-center gap-2 text-sm text-slate-300 transition-colors hover:text-cyan-300">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              İletişim formuna dön
            </Link>
            <Image src="/watcher-logo.png" alt="ION Watcher" width={35} height={44} className="h-11 w-auto" />
          </div>
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.22em] text-cyan-400">Kişisel Verilerin Korunması</p>
          <h1 className="text-3xl font-black leading-tight sm:text-5xl">İletişim Formu KVKK Aydınlatma Metni</h1>
          <p className="mt-6 max-w-3xl text-sm leading-7 text-slate-300 sm:text-base sm:leading-8">
            6698 sayılı Kişisel Verilerin Korunması Kanunu’nun (“KVKK”) 10. maddesi ile Aydınlatma Yükümlülüğünün Yerine Getirilmesinde Uyulacak Usul ve Esaslar Hakkında Tebliğ uyarınca hazırlanmıştır.
          </p>
        </header>

        <div className="space-y-10 px-6 py-10 sm:px-12 sm:py-14">
          <section className="space-y-4">
            <h2 className={headingClassName}>1. Veri sorumlusunun kimliği</h2>
            <p className={paragraphClassName}>ION BİLGİ TEKNOLOJİLERİ A.Ş. (“ION”) veri sorumlusu sıfatıyla bu metni, internet sitesindeki iletişim formunu kullanan kişileri; kişisel verilerin alınma şekli, işlenme amaçları, aktarılabileceği kişiler, hukuki nedenleri, saklama süreleri ve hakları konusunda şeffaf biçimde bilgilendirmek amacıyla hazırlamıştır.</p>
            <dl className="mt-6 border-t border-white/10 text-sm sm:text-base">
              <IdentityRow label="Veri sorumlusu">ION BİLGİ TEKNOLOJİLERİ A.Ş.</IdentityRow>
              <IdentityRow label="Adres">Ahi Evran Mahallesi Erkunt Caddesi No: 3/60, ASO Teknopark, Sincan / Ankara</IdentityRow>
              <IdentityRow label="Vergi dairesi / Vergi numarası">Şişli Vergi Dairesi / 4651458920</IdentityRow>
            </dl>
          </section>

          <section className={sectionClassName}>
            <h2 className={headingClassName}>2. İşleme amaçları ve hukuki sebep</h2>
            <p className={paragraphClassName}>İletişim formu aracılığıyla paylaştığınız kişisel veriler; iletişim talebinize yanıt verilmesi, talebiniz hakkında bilgi sunulması ve talep etmeniz hâlinde ürün ve/veya hizmetler hakkında fiyat ya da teklif iletilmesi amaçlarıyla, işleme amacıyla bağlantılı, sınırlı ve ölçülü biçimde işlenir.</p>
            <p className={paragraphClassName}>İşleme faaliyeti, KVKK’nın 5. maddesinin ikinci fıkrasının (f) bendindeki “ilgili kişinin temel hak ve özgürlüklerine zarar vermemek kaydıyla veri sorumlusunun meşru menfaati için veri işlemenin zorunlu olması” hukuki sebebine dayanır.</p>
          </section>

          <section className={sectionClassName}>
            <h2 className={headingClassName}>3. Kişisel verilerin toplanma yöntemi ve ilkeler</h2>
            <p className={paragraphClassName}>Kişisel verileriniz, iletişim formunu doldurup göndermeniz suretiyle elektronik ortamda toplanır. İletişimin devamında e-posta veya başka iletişim kanalları üzerinden ayrıca paylaştığınız iletişim bilgileri de işlenebilir.</p>
            <ul className={listClassName}>
              <li>Hukuka ve dürüstlük kurallarına uygun, belirli, açık ve meşru amaçlarla işlenir.</li>
              <li>Doğru ve gerektiğinde güncel tutulur.</li>
              <li>İşleme amacıyla bağlantılı, sınırlı ve ölçülü kullanılır.</li>
              <li>Belirlenen saklama süresi boyunca muhafaza edilir.</li>
            </ul>
          </section>

          <section className={sectionClassName}>
            <h2 className={headingClassName}>4. İşlenen kişisel veriler</h2>
            <h3 className="text-lg font-semibold text-cyan-300">Kimlik verileri</h3>
            <p className={paragraphClassName}>Ad soyad veriniz, sizinle iletişim kurulabilmesi ve talebinize yanıt verilebilmesi amacıyla elektronik ortamda işlenir. Hukuki bir uyuşmazlık hâlinde ilgili mevzuat kapsamında delil olarak kullanılmak üzere kanunen yetkili makamlarla paylaşılabilir.</p>
            <h3 className="text-lg font-semibold text-cyan-300">İletişim verileri</h3>
            <p className={paragraphClassName}>E-posta adresiniz; talebinize yanıt verilmesi, sizinle iletişim kurulması ve talep edilmesi hâlinde ürün ve/veya hizmetler hakkında bilgi, fiyat veya teklif sunulması amacıyla işlenir. İletişim sürecinde telefon numaranızı paylaşmanız hâlinde bu veri de aynı amaçlarla işlenebilir.</p>
            <h3 className="text-lg font-semibold text-cyan-300">Müşteri işlem ve talep verileri</h3>
            <p className={paragraphClassName}>Kurum, konu ve mesaj alanlarında paylaştığınız bilgiler; talebinizin ilgili ekibe yönlendirilmesi, değerlendirilmesi ve yanıtlanması amacıyla işlenir. Mesaj alanında gerekli olmayan kişisel veya özel nitelikli kişisel verileri paylaşmamanızı rica ederiz.</p>
          </section>

          <section className={sectionClassName}>
            <h2 className={headingClassName}>5. Verilerin kullanılması ve aktarılması</h2>
            <p className={paragraphClassName}>Kişisel verileriniz, ION bünyesinde iletişim ve satış süreçlerini yürütmekle görevli yetkili kişiler tarafından kullanılır ve rutin olarak başka bir üçüncü kişi veya kuruluşa aktarılmaz.</p>
            <p className={paragraphClassName}>Verileriniz; mevzuattan doğan veya hukuken usulüne uygun taleplerin yerine getirilmesi amacıyla kanunen yetkili kamu kurum ve kuruluşları, idari merciler ve yasal mercilerle KVKK’nın 8. ve 9. maddelerindeki şartlar çerçevesinde paylaşılabilir.</p>
          </section>

          <section className={sectionClassName}>
            <h2 className={headingClassName}>6. Kişisel verilerin güvenliği</h2>
            <p className={paragraphClassName}>ION; kişisel verilerin hukuka aykırı işlenmesini, yetkisiz erişimini ve hukuka aykırı açıklanmasını önlemek amacıyla gerekli teknik ve idari tedbirleri alır.</p>
          </section>

          <section className={sectionClassName}>
            <h2 className={headingClassName}>7. Saklama süresi</h2>
            <p className={paragraphClassName}>Kişisel verileriniz iletişim amacının yerine getirilmesi için 6 ay süreyle muhafaza edilir. Bu süre sonunda KVKK ve ilgili mevzuata uygun olarak silinir, yok edilir veya anonim hâle getirilir. Bir uyuşmazlık, hukuki süreç ya da farklı bir yasal saklama yükümlülüğü doğarsa ilgili veriler gerekli süre boyunca saklanabilir.</p>
          </section>

          <section className={sectionClassName}>
            <h2 className={headingClassName}>8. KVKK kapsamındaki haklarınız</h2>
            <p className={paragraphClassName}>KVKK’nın 11. maddesi uyarınca aşağıdaki haklara sahipsiniz:</p>
            <ul className={listClassName}>
              <li>Kişisel verilerinizin işlenip işlenmediğini öğrenme ve işlenmişse bilgi talep etme,</li>
              <li>İşlenme amacını ve amaca uygun kullanılıp kullanılmadığını öğrenme,</li>
              <li>Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme,</li>
              <li>Eksik veya yanlış işlenmiş verilerin düzeltilmesini isteme,</li>
              <li>İşleme sebebi ortadan kalkmışsa silinmesini veya yok edilmesini isteme,</li>
              <li>Düzeltme, silme veya yok etme işlemlerinin aktarılan üçüncü kişilere bildirilmesini isteme,</li>
              <li>Otomatik sistemlerle yapılan analiz sonucunda aleyhinize doğan sonuca itiraz etme,</li>
              <li>Kanuna aykırı işleme nedeniyle zarara uğramanız hâlinde zararın giderilmesini talep etme.</li>
            </ul>
          </section>

          <section className={sectionClassName}>
            <h2 className={headingClassName}>9. Veri sorumlusuna başvuru</h2>
            <p className={paragraphClassName}>Haklarınızı kullanmak için kimliğinizi belirlemeye yarayan bilgiler ve talebinize ilişkin açıklamalarla birlikte aşağıdaki kanallardan ION’a başvurabilirsiniz.</p>
            <dl className="mt-6 border-t border-white/10 text-sm sm:text-base">
              <IdentityRow label="E-posta"><a href="mailto:kvkk@ion.net.tr" className="text-cyan-300 underline underline-offset-4">kvkk@ion.net.tr</a></IdentityRow>
              <IdentityRow label="Posta / Elden teslim">Ahi Evran Mahallesi Erkunt Caddesi No: 3/60, ASO Teknopark, Sincan / Ankara</IdentityRow>
            </dl>
            <p className={paragraphClassName}>Başvurular, talebin niteliğine göre en kısa sürede ve en geç otuz (30) gün içinde ücretsiz olarak yanıtlanır. İşlemin ayrıca maliyet gerektirmesi hâlinde Kişisel Verileri Koruma Kurulu tarafından belirlenen tarifedeki ücret alınabilir.</p>
          </section>
        </div>

        <footer className="flex flex-col gap-4 border-t border-white/15 bg-[#071015] px-6 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-12">
          <div>
            <strong className="block text-sm text-white">ION BİLGİ TEKNOLOJİLERİ A.Ş.</strong>
            <span className="mt-1 block text-xs text-slate-500">Son güncelleme tarihi: 10 Eylül 2026</span>
          </div>
          <Link href="/tr#contact" className="text-sm font-medium text-cyan-300 underline underline-offset-4">İletişim sayfasına dön</Link>
        </footer>
      </article>
    </main>
  );
}
