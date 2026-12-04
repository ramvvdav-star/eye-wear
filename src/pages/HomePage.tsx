import { ArrowRight, MapPin, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { EditorialReveal, PageShellTransition } from '../components/MotionPrimitives';
import { PageMeta } from '../components/PageMeta';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { buildWhatsappUrl } from '../utils/whatsapp';

export function HomePage() {
  const { data, loading } = useStore();
  const settings = data?.settings;
  const collections = data?.collections ?? [];
  const featuredProducts = (data?.products ?? []).filter((p) => p.isFeatured).slice(0, 6);
  const eyewearBrands = (data?.brands ?? []).filter((b) => b.brandType === 'eyewear');
  const lensBrands = (data?.brands ?? []).filter((b) => b.brandType === 'optical_lens');
  const approvedTestimonials = data?.testimonials ?? [];

  const whatsapp = settings?.whatsappNumber || '919717001091';

  return (
    <PageShellTransition>
      <PageMeta
        title={settings?.seoDefaultTitle || 'Maggo Optics | Premium Eyewear & Optical Store in Vikaspuri, Delhi'}
        description={
          settings?.seoDefaultDescription ||
          'Discover Maggo Optics in Vikaspuri, West Delhi. Explore spectacles, sunglasses, contact lenses and optical solutions with personalised assistance and an established eyewear retail experience.'
        }
      />

      {/* Section 1: Premium Full-Viewport Editorial Hero */}
      <section className="relative min-h-[82vh] lg:min-h-[88vh] bg-[#111111] text-[#FCFBF8] flex items-end">
        <div className="absolute inset-0">
          <ImageWithFallback
            src="/src/assets/images/hero_eyewear_campaign_1796374073369.jpg"
            alt="Sculpted tortoiseshell and brushed gold eyewear resting on travertine limestone"
            loading="eager"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/55 to-[#111111]/25" />
        </div>

        <div className="relative z-10 max-w-[1360px] w-full mx-auto px-5 sm:px-8 py-16 sm:py-24">
          <div className="max-w-2xl space-y-6">
            <p className="text-xs tracking-[0.22em] uppercase text-[#B59A75]">
              Maggo Optics · Vikaspuri, New Delhi
            </p>
            <h1 className="font-editorial text-4xl sm:text-6xl lg:text-[68px] leading-[1.04] tracking-tight font-normal text-[#FCFBF8]">
              {settings?.heroHeadline || 'See Better. Look Beyond.'}
            </h1>
            <p className="text-base sm:text-lg text-[#F4F0E8]/90 leading-relaxed max-w-xl">
              {settings?.heroSubheadline ||
                'Discover eyewear that brings together vision, individuality and timeless style.'}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link
                to="/eyewear"
                className="inline-flex items-center gap-3 px-7 py-3.5 bg-[#FCFBF8] text-[#111111] text-xs tracking-[0.14em] uppercase font-medium hover:bg-[#B59A75] transition-colors duration-200 whitespace-nowrap"
              >
                <span>Explore Collection</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/our-story"
                className="inline-flex items-center px-7 py-3.5 border border-[#F4F0E8]/50 text-[#FCFBF8] text-xs tracking-[0.14em] uppercase hover:border-[#B59A75] hover:text-[#B59A75] transition-colors duration-200 whitespace-nowrap"
              >
                Discover Maggo
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Brand Introduction — Editorial Split */}
      <section className="py-20 lg:py-28 bg-[#FCFBF8]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <EditorialReveal className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs tracking-[0.2em] uppercase text-[#B59A75]">
                An Established Legacy. A Distinct Vision.
              </p>
              <h2 className="font-editorial text-3xl sm:text-5xl leading-[1.1] text-[#111111]">
                {settings?.introHeading || 'A Legacy of Vision. A Future of Style.'}
              </h2>
              <div className="space-y-4 text-[15px] sm:text-base leading-[1.75] text-[#191919]/85 max-w-xl">
                <p>
                  At Maggo Optics, eyewear is more than an everyday essential. It is a reflection of
                  individuality, confidence and personal expression.
                </p>
                <p>
                  With decades of experience in optical retail, we bring together thoughtfully
                  selected eyewear, personalised assistance and a commitment to helping customers
                  find the right balance between vision, comfort and style.
                </p>
              </div>
              <div className="pt-2">
                <Link
                  to="/our-story"
                  className="inline-flex items-center gap-2 text-xs tracking-[0.14em] uppercase text-[#111111] border-b border-[#B59A75] pb-1.5 hover:text-[#B59A75] transition-colors"
                >
                  <span>Read Our Story</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </EditorialReveal>

            <EditorialReveal delay={0.1} className="lg:col-span-6">
              <div className="h-full min-h-[400px] lg:min-h-[540px] bg-[#F4F0E8] overflow-hidden">
                <ImageWithFallback
                  src="/src/assets/images/editorial_lifestyle_portrait_1796374075307.jpg"
                  alt="Editorial portrait showcasing refined tortoiseshell optical eyewear"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </EditorialReveal>
          </div>
        </div>
      </section>

      {/* Section 3: Shop by Collection */}
      <section className="py-20 lg:py-24 bg-[#F4F0E8] border-y border-[#D9D0C3]/70">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-12 border-b border-[#D9D0C3]">
            <div className="space-y-2">
              <p className="text-xs tracking-[0.2em] uppercase text-[#B59A75]">Collections</p>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#111111]">
                Curated Optical Categories
              </h2>
            </div>
            <Link
              to="/eyewear"
              className="text-xs tracking-[0.14em] uppercase text-[#191919] hover:text-[#B59A75] transition-colors whitespace-nowrap"
            >
              Browse Full Catalogue →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-10">
            {collections.map((col, idx) => {
              const targetPath =
                col.slug === 'optical-eyewear'
                  ? '/eyewear'
                  : col.slug === 'sunglasses'
                  ? '/sunglasses'
                  : col.slug === 'contact-lenses'
                  ? '/contact-lenses'
                  : '/optical-lenses';

              return (
                <EditorialReveal key={col.id} delay={idx * 0.06}>
                  <Link
                    to={targetPath}
                    className="group block bg-[#FCFBF8] border border-[#D9D0C3]/80 hover:border-[#B59A75] transition-colors duration-200 h-full flex flex-col"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-[#EAE3D5]">
                      <ImageWithFallback
                        src={col.heroImage}
                        alt={col.name}
                        fallbackTitle={col.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <h3 className="font-editorial text-2xl text-[#111111]">{col.name}</h3>
                        <p className="text-[13px] leading-relaxed text-[#85817B]">
                          {col.description}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-2 text-[11px] tracking-[0.14em] uppercase text-[#191919] group-hover:text-[#B59A75] transition-colors">
                        <span>Explore</span>
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </Link>
                </EditorialReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: Brand Philosophy */}
      <section className="py-20 lg:py-24 bg-[#FCFBF8]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-14 space-y-3">
            <p className="text-xs tracking-[0.2em] uppercase text-[#B59A75]">Philosophy</p>
            <h2 className="font-editorial text-3xl sm:text-5xl text-[#111111]">
              {settings?.philosophyHeading || 'More Than Just Eyewear.'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 border-t border-[#D9D0C3]">
            {[
              {
                num: '01',
                title: 'Vision',
                copy: 'Helping customers explore suitable optical solutions tailored to daily clarity, reading comfort, and lifestyle requirements.',
              },
              {
                num: '02',
                title: 'Style',
                copy: 'Eyewear that complements individual identity—balancing facial proportion, material warmth, and timeless form.',
              },
              {
                num: '03',
                title: 'Experience',
                copy: 'Personalised assistance and an established retail legacy built on long-standing customer relationships in Vikaspuri.',
              },
            ].map((pillar, i) => (
              <EditorialReveal
                key={pillar.title}
                delay={i * 0.08}
                className={`py-10 ${
                  i > 0 ? 'md:pl-10 md:border-l border-t md:border-t-0 border-[#D9D0C3]' : ''
                } ${i < 2 ? 'md:pr-10' : ''}`}
              >
                <div className="text-xs tracking-[0.2em] text-[#B59A75] tabular-nums mb-4">
                  {pillar.num}
                </div>
                <h3 className="font-editorial text-3xl text-[#111111] mb-3">{pillar.title}</h3>
                <p className="text-[15px] leading-relaxed text-[#85817B]">{pillar.copy}</p>
              </EditorialReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: Featured Eyewear */}
      <section className="py-20 lg:py-24 bg-[#FCFBF8] border-t border-[#D9D0C3]/70">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10 border-b border-[#D9D0C3]">
            <div className="space-y-2">
              <p className="text-xs tracking-[0.2em] uppercase text-[#B59A75]">
                Featured Selection
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#111111]">
                Showcase Eyewear &amp; Lenses
              </h2>
              <p className="text-xs text-[#85817B]">
                Demonstration showcase items are clearly marked below; live in-store availability is
                confirmed directly on enquiry.
              </p>
            </div>
            <Link
              to="/eyewear"
              className="text-xs tracking-[0.14em] uppercase text-[#191919] hover:text-[#B59A75] transition-colors whitespace-nowrap"
            >
              View All Showcase Pieces →
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 pt-10">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-96 bg-[#F4F0E8] animate-pulse border border-[#D9D0C3]/50" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 pt-10">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  whatsappNumber={whatsapp}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 6: Brands Showcase */}
      <section className="py-20 lg:py-24 bg-[#191919] text-[#F4F0E8]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 space-y-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#2E2D2B] pb-8">
            <div className="space-y-2">
              <p className="text-xs tracking-[0.2em] uppercase text-[#B59A75]">
                Associated Houses
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#FCFBF8]">
                Eyewear &amp; Optical Lens Brands
              </h2>
            </div>
            <Link
              to="/brands"
              className="text-xs tracking-[0.14em] uppercase text-[#B59A75] hover:text-[#FCFBF8] transition-colors whitespace-nowrap"
            >
              Explore Brand Directory →
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Eyewear Brands */}
            <div className="lg:col-span-8 space-y-6">
              <h3 className="text-xs tracking-[0.18em] uppercase text-[#85817B] font-sans">
                Spectacles &amp; Sunglasses Houses
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-px bg-[#2E2D2B] border border-[#2E2D2B]">
                {eyewearBrands.map((brand) => (
                  <div
                    key={brand.id}
                    className="bg-[#191919] p-6 flex items-center justify-center text-center hover:bg-[#22211F] transition-colors"
                  >
                    <span className="font-editorial text-xl tracking-wide text-[#F4F0E8]">
                      {brand.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Lens Brands */}
            <div className="lg:col-span-4 space-y-6">
              <h3 className="text-xs tracking-[0.18em] uppercase text-[#85817B] font-sans">
                Optical Lens Specialists
              </h3>
              <div className="grid grid-cols-2 gap-px bg-[#2E2D2B] border border-[#2E2D2B]">
                {lensBrands.map((brand) => (
                  <div
                    key={brand.id}
                    className="bg-[#191919] p-6 flex flex-col items-center justify-center text-center hover:bg-[#22211F] transition-colors"
                  >
                    <span className="font-editorial text-2xl tracking-wider text-[#B59A75]">
                      {brand.name}
                    </span>
                    <span className="text-[11px] text-[#85817B] mt-1">{brand.originNote}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <p className="text-xs text-[#85817B] max-w-3xl leading-relaxed">
            Public retail directories associate Maggo Optics with these eyewear and lens houses.
            Current in-store stock, frame models, and prescription lens options are confirmed
            directly on visit or WhatsApp enquiry.
          </p>
        </div>
      </section>

      {/* Section 7: Store Experience */}
      <section className="py-20 lg:py-28 bg-[#F4F0E8]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <EditorialReveal className="lg:col-span-7">
              <div className="h-full min-h-[360px] lg:min-h-[480px] bg-[#D9D0C3] overflow-hidden relative">
                <ImageWithFallback
                  src="/src/assets/images/showroom_interior_concept_1796374075280.jpg"
                  alt="Architectural showroom interior concept inspired by minimalist stone and charcoal retail display"
                  className="w-full h-full object-cover"
                />
                <div className="bg-[#111111]/80 text-[#F4F0E8] px-4 py-2 text-[11px] tracking-[0.06em] absolute bottom-0 inset-x-0">
                  Architectural showcase visual — authentic showroom photos manageable via Admin
                </div>
              </div>
            </EditorialReveal>

            <EditorialReveal delay={0.1} className="lg:col-span-5 flex flex-col justify-center space-y-6">
              <p className="text-xs tracking-[0.2em] uppercase text-[#B59A75]">
                Vikaspuri Showroom
              </p>
              <h2 className="font-editorial text-3xl sm:text-5xl text-[#111111]">
                {settings?.storeExperienceHeading || 'An Experience Worth Visiting.'}
              </h2>
              <p className="text-[15px] leading-relaxed text-[#191919]/85">
                Featured in architectural design coverage under the project title{' '}
                <em>&ldquo;The Focal Length&rdquo;</em> by RENESA Architecture Design Interiors
                Studio, the Maggo Optics showroom embodies a serene, gallery-minded approach to
                eyewear retail in West Delhi.
              </p>
              <ul className="space-y-3 text-sm text-[#191919] border-t border-[#D9D0C3] pt-5">
                <li className="flex justify-between">
                  <span>Curated Display Experience</span>
                  <span className="text-[#85817B]">Frame-first presentation</span>
                </li>
                <li className="flex justify-between">
                  <span>Dedicated Testing Environment</span>
                  <span className="text-[#85817B]">Unrushed guidance</span>
                </li>
                <li className="flex justify-between">
                  <span>Personalised Eyewear Discovery</span>
                  <span className="text-[#85817B]">10:00 AM – 9:00 PM</span>
                </li>
              </ul>
              <div className="pt-2">
                <Link
                  to="/our-store"
                  className="inline-flex items-center gap-3 px-6 py-3.5 bg-[#191919] text-[#FCFBF8] text-xs tracking-[0.14em] uppercase hover:bg-[#B59A75] hover:text-[#111111] transition-colors"
                >
                  <span>Explore Our Store</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </EditorialReveal>
          </div>
        </div>
      </section>

      {/* Section 8: Optical Services */}
      <section className="py-20 lg:py-24 bg-[#FCFBF8]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10 border-b border-[#D9D0C3]">
            <div className="space-y-2">
              <p className="text-xs tracking-[0.2em] uppercase text-[#B59A75]">
                In-Store Assistance
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#111111]">
                Optical &amp; Eyewear Services
              </h2>
            </div>
            <Link
              to="/services"
              className="text-xs tracking-[0.14em] uppercase text-[#191919] hover:text-[#B59A75] transition-colors whitespace-nowrap"
            >
              Request an Appointment →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[#D9D0C3] border border-[#D9D0C3] mt-10">
            {[
              {
                title: 'Computerised Eye Testing',
                desc: 'Modern digital refraction check to help assess your everyday vision requirements.',
              },
              {
                title: 'Vision Consultation',
                desc: 'One-on-one discussions covering reading, screen ergonomics, and outdoor glare comfort.',
              },
              {
                title: 'Prescription Eyewear',
                desc: 'Thoughtful guidance matching your prescription power to balanced frame geometries.',
              },
              {
                title: 'Contact Lens Assistance',
                desc: 'Support selecting breathable daily or monthly contact lenses and care hygiene.',
              },
              {
                title: 'Frame Selection',
                desc: 'Personalised styling considering bridge fit, temple length, weight, and facial proportion.',
              },
              {
                title: 'Lens Selection',
                desc: 'Clear explanations of single vision, progressive, photochromic, and blue-filter options.',
              },
              {
                title: 'Eyewear Adjustments',
                desc: 'Fine temple alignment, nose-pad tuning, and hinge tightening for lasting comfort.',
              },
              {
                title: 'Visit Scheduling',
                desc: 'Submit a preferred visit time request online ahead of visiting Vikaspuri.',
              },
            ].map((service) => (
              <Link
                key={service.title}
                to="/services"
                className="bg-[#FCFBF8] p-7 hover:bg-[#F4F0E8] transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <h3 className="font-editorial text-2xl text-[#111111]">{service.title}</h3>
                  <p className="text-[13px] leading-relaxed text-[#85817B]">{service.desc}</p>
                </div>
                <span className="text-[11px] tracking-[0.14em] uppercase text-[#B59A75]">
                  Learn More →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section 9: Customer Experience (Verified Reviews Only) */}
      <section className="py-20 bg-[#F4F0E8] border-y border-[#D9D0C3]/80">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <p className="text-xs tracking-[0.2em] uppercase text-[#B59A75]">
                Customer Experience
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#111111]">
                Verified Visitor Reflections
              </h2>
            </div>
          </div>

          {approvedTestimonials.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {approvedTestimonials.slice(0, 6).map((t) => (
                <blockquote
                  key={t.id}
                  className="bg-[#FCFBF8] border border-[#D9D0C3] p-8 flex flex-col justify-between gap-6"
                >
                  <p className="font-editorial text-xl leading-relaxed text-[#191919] italic">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <footer className="pt-4 border-t border-[#D9D0C3]/70 text-xs text-[#85817B] space-y-1">
                    <div className="text-[#111111] font-medium text-sm">{t.customerName}</div>
                    <div>
                      {t.contextLabel} · {t.source}
                    </div>
                  </footer>
                </blockquote>
              ))}
            </div>
          ) : (
            <div className="bg-[#FCFBF8] border border-[#D9D0C3] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-2xl space-y-2">
                <h3 className="font-editorial text-2xl text-[#111111]">
                  Verified Customer Reviews Integration Ready
                </h3>
                <p className="text-sm leading-relaxed text-[#85817B]">
                  Maggo Optics publishes only verified, owner-approved customer feedback and Google
                  reviews. Once verified testimonials are approved in the Admin Dashboard, they
                  appear here automatically.
                </p>
              </div>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 border border-[#191919] text-xs tracking-[0.14em] uppercase text-[#191919] hover:bg-[#191919] hover:text-[#FCFBF8] transition-colors whitespace-nowrap shrink-0"
              >
                Share Feedback
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Section 10: Final CTA */}
      <section className="py-24 bg-[#111111] text-[#FCFBF8]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 text-center">
          <div className="max-w-2xl mx-auto space-y-6">
            <p className="text-xs tracking-[0.22em] uppercase text-[#B59A75]">
              A-148, A-Block, Vikaspuri · New Delhi
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl text-[#FCFBF8]">
              Your Next Favourite Pair Awaits.
            </h2>
            <p className="text-base text-[#D9D0C3] leading-relaxed">
              Discover eyewear that reflects your style and supports your vision. Visit Maggo Optics
              in Vikaspuri.
            </p>
            <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
              <a
                href={
                  settings?.googleMapsUrl ||
                  'https://www.google.com/maps/search/?api=1&query=A-148+A-Block+Vikaspuri+New+Delhi+110018'
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#FCFBF8] text-[#111111] text-xs tracking-[0.14em] uppercase font-medium hover:bg-[#B59A75] transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Get Directions</span>
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 border border-[#D9D0C3]/50 text-[#FCFBF8] text-xs tracking-[0.14em] uppercase hover:border-[#B59A75] hover:text-[#B59A75] transition-colors"
              >
                <span>Contact Us</span>
              </Link>
              <a
                href={buildWhatsappUrl(
                  whatsapp,
                  'Hello Maggo Optics, I would like to visit your Vikaspuri showroom and enquire about eyewear.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-xs tracking-[0.14em] uppercase text-[#B59A75] hover:text-[#FCFBF8] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Store</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </PageShellTransition>
  );
}
