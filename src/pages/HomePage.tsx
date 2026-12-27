import { useState } from 'react';
import { ArrowRight, CheckCircle2, HandHeart, Heart, ShieldCheck, Truck } from 'lucide-react';
import { ABOUT_IMAGE, EQUIPMENT_CATEGORIES, HERO_IMAGE, PLATFORM_STATS } from '../data/platformData';
import { useRouter } from '../context/RouterContext';
import { SmartImage } from '../components/SmartImage';
import { FaqSection } from '../components/FaqSection';
import { VolunteerModal } from '../components/VolunteerModal';

export function HomePage() {
  const { navigate } = useRouter();
  const [volunteerOpen, setVolunteerOpen] = useState(false);

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section data-hc="dark-band" className="relative overflow-hidden bg-[#0F172A]">
        <div className="absolute inset-0">
          <SmartImage
            src={HERO_IMAGE}
            alt="Sağlık çalışanları ve gönüllüler hastaya destek oluyor"
            className="h-full w-full object-cover object-center"
            fallbackTitle="İyilik Ağı Dayanışma"
          />
          <div
            data-hc="hero-overlay"
            className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/95 via-[#0F172A]/82 to-[#0F172A]/45"
            aria-hidden="true"
          />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
          <div className="max-w-2xl">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-0.5 w-8 bg-[#3B82F6]" aria-hidden="true" />
              <span className="font-display text-xs font-semibold tracking-[0.12em] text-blue-200 sm:text-[13px]">
                SAĞLIK, PAYLAŞTIKÇA ÇOĞALIR.
              </span>
            </div>

            <h1 className="font-display text-balance text-[clamp(2.25rem,4.4vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-white">
              Sağlıkta Dayanışma Ağımıza Hoş Geldiniz
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
              İhtiyaç duyulan medikal ekipman ve sağlık yardımlarını şeffaf ve güvenli bir şekilde ulaştırıyoruz.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                data-hc="primary"
                onClick={() => navigate('/donate')}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#0052CC] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#0043A8] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F172A]"
              >
                Bağış Yap
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                data-hc="dark-outline"
                onClick={() => navigate('/tracking')}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 py-3 text-sm font-medium text-white backdrop-blur-sm transition-colors duration-150 hover:bg-white/18 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Bağış Takip
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Dark Stats Strip */}
      <section data-hc="dark-band" className="bg-[#0F172A] border-t border-slate-800/80" aria-label="Platform istatistikleri">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-slate-800">
            {PLATFORM_STATS.map((stat, idx) => (
              <div
                key={stat.label}
                className={`flex flex-col ${idx > 0 ? 'md:pl-10' : ''} ${idx < PLATFORM_STATS.length - 1 ? 'md:pr-10' : ''}`}
              >
                <span className="font-display tabular-nums text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {stat.value}
                </span>
                <span className="mt-1.5 text-sm font-medium text-slate-300">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About / Intro Section */}
      <section data-hc="light-area" className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-stretch gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-semibold text-[#0052CC]">Şeffaf Dayanışma Modeli</p>
              <h2 className="mt-3 font-display text-balance text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
                İhtiyaç Sahiplerine Güvenilir Sağlık Köprüsü
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#475569]">
                Bağışlanan her tıbbi ekipman ve nakdi destek, biyomedikal kontrol ve sosyal doğrulama adımlarından geçirilerek takip koduyla adım adım izlenebilir biçimde teslim edilir.
              </p>

              <div className="mt-8 space-y-5 border-t border-slate-200 pt-7">
                <div className="flex items-start gap-3.5">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0052CC]" aria-hidden="true" />
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#18181B]">
                      Doğrulanmış ihtiyaç ve KVKK güvencesi
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#475569]">
                      Her başvuru sağlık raporu ve sosyal inceleme ile doğrulanır; bağış dekontlarında kişisel veriler maskelenerek korunur.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#0052CC]" aria-hidden="true" />
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#18181B]">
                      Güvenli teslimat ve teknik sterilizasyon
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#475569]">
                      Anlaşmalı ücretsiz kargo ile merkezimize ulaşan cihazlar hijyen kontrolünden geçirilerek doğrudan ihtiyaç sahibine ulaştırılır.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0052CC]" aria-hidden="true" />
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#18181B]">
                      Anlık bağış takip kodu
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#475569]">
                      Cihaz ve nakdi bağışlarınız için üretilen özel kodla teslimat sürecinin her aşamasını şeffafça görüntüleyebilirsiniz.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-9">
                <button
                  type="button"
                  data-hc="primary"
                  onClick={() => navigate('/#kategoriler')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F172A] px-6 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1E293B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] focus-visible:ring-offset-2"
                >
                  Ağı Keşfet
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[340px] overflow-hidden rounded-2xl bg-[#F8FAFC]">
                <SmartImage
                  src={ABOUT_IMAGE}
                  alt="Sağlık çalışanları tekerlekli sandalye kontrolü yapıyor"
                  className="h-full w-full object-cover object-center lg:absolute lg:inset-0"
                  fallbackTitle="İyilik, elden ele."
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/45 via-transparent to-transparent"
                  aria-hidden="true"
                />
                <div data-hc="surface" className="absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-lg bg-white/95 px-4 py-2.5 text-sm font-semibold text-[#0F172A] shadow-md backdrop-blur-sm">
                  <Heart className="h-4 w-4 text-[#0052CC]" fill="currentColor" aria-hidden="true" />
                  <span>İyilik, elden ele.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Core Medical Equipment Categories */}
      <section id="kategoriler" data-hc="light-area" className="scroll-mt-20 bg-[#F8FAFC] py-20 sm:py-24 border-t border-slate-200/80">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#0052CC]">Medikal Destek Alanları</p>
              <h2 className="mt-2 font-display text-balance text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
                4 Ana Tıbbi Ekipman Kategorisi
              </h2>
              <p className="mt-3 text-base text-[#475569]">
                Bağışlamak veya talepte bulunmak istediğiniz ekipman grubunu seçerek doğrudan ilgili forma geçebilirsiniz.
              </p>
            </div>
            <button
              type="button"
              data-hc="link"
              onClick={() => navigate('/donate?tab=request')}
              className="whitespace-nowrap shrink-0 self-start text-sm font-semibold text-[#0052CC] transition-colors hover:text-[#0043A8] sm:self-auto"
            >
              Cihaz Talebi Oluştur →
            </button>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {EQUIPMENT_CATEGORIES.map((category) => (
              <article
                key={category.id}
                data-hc="surface"
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors duration-150 hover:border-slate-300"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                  <SmartImage
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                    fallbackTitle={category.name}
                  />
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#475569]">
                    <span className="font-mono tabular-nums text-[#0052CC]">{category.index}.</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{category.deliveredCount} teslim edilen ekipman</span>
                  </div>

                  <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-[#0F172A]">
                    {category.name}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    {category.shortDesc}
                  </p>

                  <p className="mt-3 text-xs text-slate-500">
                    {category.exampleItems.join(' · ')}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
                    <button
                      type="button"
                      data-hc="primary"
                      onClick={() => navigate(`/donate?tab=device&category=${category.id}`)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0052CC] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0043A8]"
                    >
                      Cihaz Bağışla
                    </button>
                    <button
                      type="button"
                      data-hc="secondary"
                      onClick={() => navigate(`/donate?tab=request&category=${category.id}`)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#18181B] transition-colors hover:bg-[#F8FAFC]"
                    >
                      Talep Oluştur
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <FaqSection />

      {/* Bottom Transparency & CTA Band */}
      <section data-hc="light-area" className="bg-[#F8FAFC] py-16 border-t border-slate-200/80">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div data-hc="surface" className="flex flex-col items-start justify-between gap-8 rounded-2xl border border-slate-200 bg-white px-7 py-10 sm:px-12 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <p className="text-sm font-semibold text-[#0052CC]">Şeffaf Takip Sistemi</p>
              <h2 className="mt-2 font-display text-balance text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                Bağışınızın Her Adımını Takip Edin
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
                Takip kodunuzla KVKK kapsamında korunan nakdi bağış dekontunu ve cihaz kargo zaman çizelgesini hemen inceleyebilirsiniz.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                data-hc="primary"
                onClick={() => navigate('/tracking?code=IYI-PAR-2026-109')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0052CC] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0043A8]"
              >
                Takip Ekranına Git
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                data-hc="secondary"
                onClick={() => navigate('/contact')}
                className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#F8FAFC]"
              >
                Bize Ulaşın
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Volunteer Call-to-Action Band */}
      <section id="gonullu" data-hc="dark-band" className="scroll-mt-20 bg-[#0F172A] py-16 sm:py-20 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div data-hc="dark" className="flex flex-col items-start justify-between gap-8 rounded-2xl bg-gradient-to-r from-[#0052CC] to-[#003585] px-7 py-12 shadow-sm sm:px-12 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-blue-100 uppercase">
                <HandHeart className="h-4 w-4" aria-hidden="true" />
                <span>Gönüllü Dayanışma Ağı</span>
              </div>
              <h2 className="mt-3 font-display text-balance text-2xl font-bold tracking-tight text-white sm:text-3xl">
                İyilik Ağı&apos;na Gönüllü Olun
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-blue-50 sm:text-base">
                İzmir Buca merkezimizde, teknik kontrol veya lojistik süreçlerimizde dayanışmaya güç katın.
              </p>
            </div>
            <div className="shrink-0">
              <button
                type="button"
                data-hc="secondary"
                onClick={() => setVolunteerOpen(true)}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0052CC]"
              >
                Gönüllü Başvurusu Yap
                <ArrowRight className="h-4 w-4 text-[#0052CC]" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <VolunteerModal open={volunteerOpen} onClose={() => setVolunteerOpen(false)} />
    </div>
  );
}
