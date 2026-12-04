import { MapPin, Phone } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { EditorialReveal, PageShellTransition } from '../components/MotionPrimitives';
import { PageMeta } from '../components/PageMeta';
import { useStore } from '../context/StoreContext';
import { formatPhoneHref } from '../utils/whatsapp';

export function OurStorePage() {
  const { data } = useStore();
  const settings = data?.settings;
  const gallery = data?.galleryImages ?? [];
  const [filter, setFilter] = useState<string>('All');

  const categories = ['All', 'Showroom', 'Display', 'Testing Area', 'Editorial'];
  const visibleGallery =
    filter === 'All' ? gallery : gallery.filter((g) => g.category === filter);

  return (
    <PageShellTransition>
      <PageMeta
        title="Our Store | Maggo Optics Vikaspuri Showroom"
        description="Explore the Maggo Optics showroom at A-148, A-Block, Vikaspuri, New Delhi. Discover our architectural eyewear gallery, testing space, and visiting hours."
      />

      {/* Full-Width Architectural Store Hero */}
      <section className="relative min-h-[65vh] bg-[#111111] text-[#FCFBF8] flex items-end">
        <div className="absolute inset-0">
          <ImageWithFallback
            src="/src/assets/images/showroom_interior_concept_1796374075280.jpg"
            alt="Architectural optical showroom concept"
            loading="eager"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/50 to-transparent" />
        </div>
        <div className="relative z-10 max-w-[1360px] w-full mx-auto px-5 sm:px-8 py-16 space-y-4">
          <p className="text-xs tracking-[0.22em] uppercase text-[#B59A75]">
            A-148, A-Block, Vikaspuri · New Delhi
          </p>
          <h1 className="font-editorial text-4xl sm:text-6xl text-[#FCFBF8] max-w-3xl">
            An Architectural Space for Personal Vision
          </h1>
          <p className="text-sm sm:text-base text-[#D9D0C3] max-w-2xl">
            Inspired by the architectural language of &ldquo;The Focal Length&rdquo; by RENESA
            Architecture Design Interiors Studio. Representative concept imagery is clearly labelled
            until authentic showroom photography is uploaded by the store owner.
          </p>
        </div>
      </section>

      {/* Store Details Strip */}
      <section className="bg-[#F4F0E8] border-b border-[#D9D0C3] py-10">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="text-[11px] uppercase tracking-[0.14em] text-[#85817B] mb-1">
              Address
            </div>
            <p className="text-sm text-[#191919]">
              {settings?.addressLine1 || 'A-148, A-Block, Vikaspuri'}
              <br />
              {settings?.addressLine2 || 'New Delhi, Delhi – 110018, India'}
            </p>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-[0.14em] text-[#85817B] mb-1">
              Opening Hours
            </div>
            <p className="text-sm text-[#191919] tabular-nums">
              {settings?.businessHours || '10:00 AM – 9:00 PM'}
            </p>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-[0.14em] text-[#85817B] mb-1">
              Telephone
            </div>
            <p className="text-sm text-[#191919] tabular-nums space-y-0.5">
              <a href={formatPhoneHref(settings?.primaryPhone || '+91 97170 01091')} className="block hover:text-[#B59A75]">
                {settings?.primaryPhone || '+91 97170 01091'}
              </a>
              <a href={formatPhoneHref(settings?.landlinePhone || '011-25511655')} className="block text-[#85817B] hover:text-[#191919]">
                {settings?.landlinePhone || '011-25511655'}
              </a>
            </p>
          </div>
          <div className="flex items-center md:justify-end">
            <a
              href={
                settings?.googleMapsUrl ||
                'https://www.google.com/maps/search/?api=1&query=A-148+A-Block+Vikaspuri+New+Delhi+110018'
              }
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#191919] text-[#FCFBF8] text-xs tracking-[0.14em] uppercase hover:bg-[#B59A75] hover:text-[#111111] transition-colors"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Get Directions</span>
            </a>
          </div>
        </div>
      </section>

      {/* Architectural Gallery */}
      <section className="py-16 sm:py-24 bg-[#FCFBF8]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#D9D0C3] pb-6">
            <div className="space-y-2">
              <p className="text-xs tracking-[0.2em] uppercase text-[#B59A75]">
                Showroom Gallery
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#111111]">
                Spaces, Displays &amp; Testing Atmosphere
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`px-3.5 py-2 text-xs border transition-colors ${
                    filter === cat
                      ? 'bg-[#191919] text-[#FCFBF8] border-[#191919]'
                      : 'bg-[#FCFBF8] text-[#191919] border-[#D9D0C3] hover:border-[#B59A75]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {visibleGallery.map((item, idx) => (
              <EditorialReveal key={item.id} delay={idx * 0.05}>
                <figure className="bg-[#F4F0E8] border border-[#D9D0C3] overflow-hidden">
                  <div className="aspect-[16/10] bg-[#EAE3D5] overflow-hidden">
                    <ImageWithFallback
                      src={item.imageUrl}
                      alt={item.title}
                      fallbackTitle={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <figcaption className="p-6 space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-[#85817B]">
                      <span>{item.category}</span>
                      {item.isPlaceholder && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#B59A75]">Concept Placeholder Visual</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-editorial text-2xl text-[#111111]">{item.title}</h3>
                    <p className="text-sm text-[#85817B] leading-relaxed">{item.caption}</p>
                  </figcaption>
                </figure>
              </EditorialReveal>
            ))}
          </div>

          <div className="pt-8 border-t border-[#D9D0C3] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="text-sm text-[#85817B]">
              Planning a frame trial or eye check? Request a visit window or call our store directly.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/services"
                className="px-6 py-3 bg-[#191919] text-[#FCFBF8] text-xs tracking-[0.14em] uppercase hover:bg-[#B59A75] hover:text-[#111111] transition-colors"
              >
                Request Visit
              </Link>
              <a
                href={formatPhoneHref(settings?.primaryPhone || '+91 97170 01091')}
                className="inline-flex items-center gap-2 px-6 py-3 border border-[#191919] text-[#191919] text-xs tracking-[0.14em] uppercase"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Store</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </PageShellTransition>
  );
}
