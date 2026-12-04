import { MessageCircle } from 'lucide-react';
import { EditorialReveal, PageShellTransition } from '../components/MotionPrimitives';
import { PageMeta } from '../components/PageMeta';
import { useStore } from '../context/StoreContext';
import { buildWhatsappUrl } from '../utils/whatsapp';

export function BrandsPage() {
  const { data } = useStore();
  const eyewearBrands = (data?.brands ?? []).filter((b) => b.brandType === 'eyewear');
  const lensBrands = (data?.brands ?? []).filter((b) => b.brandType === 'optical_lens');
  const whatsapp = data?.settings?.whatsappNumber || '919717001091';

  return (
    <PageShellTransition>
      <PageMeta
        title="Eyewear & Optical Lens Brands | Maggo Optics Vikaspuri"
        description="Explore eyewear houses and precision optical lens brands associated with Maggo Optics in Vikaspuri, New Delhi. Confirm current in-store selection via WhatsApp."
      />

      <section className="bg-[#F4F0E8] border-b border-[#D9D0C3] py-16 sm:py-24">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 space-y-5">
          <p className="text-xs tracking-[0.2em] uppercase text-[#B59A75]">Brand Portfolio</p>
          <h1 className="font-editorial text-4xl sm:text-6xl text-[#111111] max-w-3xl">
            Eyewear Houses &amp; Optical Lens Specialists
          </h1>
          <p className="text-base text-[#191919]/80 max-w-2xl leading-relaxed">
            Public optical retail directories associate Maggo Optics with respected international
            and contemporary eyewear and ophthalmic lens brands. Because seasonal collections rotate,
            please confirm live frame availability with our Vikaspuri showroom team.
          </p>
        </div>
      </section>

      {/* Eyewear Brands */}
      <section className="py-16 sm:py-20 bg-[#FCFBF8]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 space-y-10">
          <div className="border-b border-[#D9D0C3] pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <h2 className="font-editorial text-3xl text-[#111111]">
              Spectacles &amp; Sunglasses Houses
            </h2>
            <span className="text-xs text-[#85817B]">
              Text-led editorial presentation · Enquire for current stock
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {eyewearBrands.map((brand, idx) => (
              <EditorialReveal key={brand.id} delay={idx * 0.03}>
                <div className="bg-[#F4F0E8] border border-[#D9D0C3] p-8 h-full flex flex-col justify-between gap-6">
                  <div className="space-y-3">
                    <div className="text-[11px] tracking-[0.14em] uppercase text-[#B59A75]">
                      {brand.originNote}
                    </div>
                    <h3 className="font-editorial text-3xl text-[#111111]">{brand.name}</h3>
                    <p className="text-sm leading-relaxed text-[#191919]/80">
                      {brand.description}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[#D9D0C3]/80 flex items-center justify-between gap-3">
                    <span className="text-[11px] text-[#85817B]">
                      {brand.availabilityNote}
                    </span>
                    <a
                      href={buildWhatsappUrl(
                        whatsapp,
                        `Hello Maggo Optics, could you share current ${brand.name} frame options available in store?`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs tracking-[0.1em] uppercase text-[#111111] hover:text-[#B59A75] shrink-0"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Enquire</span>
                    </a>
                  </div>
                </div>
              </EditorialReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Optical Lens Brands */}
      <section className="py-16 sm:py-20 bg-[#191919] text-[#F4F0E8]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 space-y-10">
          <div className="border-b border-[#2E2D2B] pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <h2 className="font-editorial text-3xl text-[#FCFBF8]">
              Precision Optical Lens Brands
            </h2>
            <span className="text-xs text-[#85817B]">
              Single Vision · Progressive · Anti-Reflective · Photochromic
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {lensBrands.map((brand) => (
              <div
                key={brand.id}
                className="bg-[#111111] border border-[#2E2D2B] p-8 sm:p-10 flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <div className="text-xs tracking-[0.16em] uppercase text-[#B59A75]">
                    {brand.originNote}
                  </div>
                  <h3 className="font-editorial text-4xl text-[#FCFBF8]">{brand.name}</h3>
                  <p className="text-sm leading-relaxed text-[#D9D0C3]/85">
                    {brand.description}
                  </p>
                </div>
                <div className="pt-4 border-t border-[#2E2D2B] flex items-center justify-between gap-4">
                  <span className="text-xs text-[#85817B]">{brand.availabilityNote}</span>
                  <a
                    href={buildWhatsappUrl(
                      whatsapp,
                      `Hello Maggo Optics, I would like to enquire about ${brand.name} prescription lens options.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs tracking-[0.12em] uppercase text-[#B59A75] hover:text-[#FCFBF8] shrink-0"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Enquire</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PageShellTransition>
  );
}
