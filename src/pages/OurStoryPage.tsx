import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { EditorialReveal, PageShellTransition } from '../components/MotionPrimitives';
import { PageMeta } from '../components/PageMeta';

const STORY_CHAPTERS = [
  {
    num: '01',
    title: 'Introduction',
    body: 'Maggo Optics is a long-established optical showroom situated in A-Block, Vikaspuri, West Delhi. Built around enduring trust and thoughtful personal service, the store exists for people who view eyewear not simply as an accessory, but as an intimate daily companion.',
  },
  {
    num: '02',
    title: 'Business Heritage',
    body: 'For more than three decades, Maggo Optics has served families, students, professionals, and multi-generational patrons across Vikaspuri and neighbouring West Delhi localities. Our reputation has grown quietly through word of mouth, consistent optical care, and dependable relationships.',
  },
  {
    num: '03',
    title: 'Evolution of Eyewear',
    body: 'Over the years, optical retail has evolved from purely functional frame dispensing into a nuanced intersection of craft, ergonomics, and personal style. We have evolved alongside our customers—embracing lighter titanium constructions, plant-based acetates, and contemporary lens coatings.',
  },
  {
    num: '04',
    title: 'Commitment to Customer Experience',
    body: 'Finding the right pair of spectacles or sunglasses takes unhurried attention. Rather than rushing a selection, our team focuses on understanding how you work, read, travel, and spend your day—ensuring comfort across bridge fit, temple balance, and visual clarity.',
  },
  {
    num: '05',
    title: 'Optical Expertise',
    body: 'Clear vision relies on pairing accurate measurements with the appropriate lens architecture. Whether guiding first-time wearers through single-vision spectacles, discussing progressive corridors, or assisting with contact lens care, we prioritise clarity and transparency.',
  },
  {
    num: '06',
    title: 'Store Experience',
    body: 'Our physical space in Vikaspuri reflects a calm, architectural sensibility—featured in design press under the project title "The Focal Length" by RENESA Architecture Design Interiors Studio—designed to let frames, materials, and natural light breathe.',
  },
  {
    num: '07',
    title: 'Future Vision',
    body: 'As we continue serving West Delhi, our focus remains grounded: combining established local reliability with contemporary eyewear design, careful optical consultation, and effortless ways to discover and enquire before stepping into our showroom.',
  },
];

export function OurStoryPage() {
  return (
    <PageShellTransition>
      <PageMeta
        title="Our Story | Built on Experience. Defined by Vision. — Maggo Optics"
        description="Discover the story of Maggo Optics, an established optical retail showroom serving Vikaspuri and West Delhi with personalised vision care and contemporary eyewear."
      />

      {/* Editorial Story Hero */}
      <section className="bg-[#191919] text-[#FCFBF8] py-20 sm:py-28">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs tracking-[0.22em] uppercase text-[#B59A75]">
              Our Story · Vikaspuri, New Delhi
            </p>
            <h1 className="font-editorial text-4xl sm:text-6xl leading-[1.06] text-[#FCFBF8]">
              Built on Experience. Defined by Vision.
            </h1>
            <p className="text-base sm:text-lg text-[#D9D0C3] leading-relaxed max-w-2xl">
              An established optical presence serving the Vikaspuri community—guided by quiet
              attention, optical knowledge, and lasting customer relationships.
            </p>
          </div>
          <div className="lg:col-span-5 aspect-[4/3] overflow-hidden bg-[#111111]">
            <ImageWithFallback
              src="/src/assets/images/hero_eyewear_campaign_1796374073369.jpg"
              alt="Handcrafted acetate and titanium frames on warm travertine stone"
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Narrative Chapters */}
      <section className="py-20 bg-[#FCFBF8]">
        <div className="max-w-[1000px] mx-auto px-5 sm:px-8 divide-y divide-[#D9D0C3]">
          {STORY_CHAPTERS.map((chapter, idx) => (
            <EditorialReveal
              key={chapter.num}
              delay={idx * 0.04}
              className="py-10 sm:py-12 grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
            >
              <div className="md:col-span-4 flex items-baseline gap-4">
                <span className="text-xs tracking-[0.2em] text-[#B59A75] tabular-nums">
                  {chapter.num}
                </span>
                <h2 className="font-editorial text-2xl sm:text-3xl text-[#111111]">
                  {chapter.title}
                </h2>
              </div>
              <p className="md:col-span-8 text-[15px] sm:text-base leading-[1.8] text-[#191919]/85">
                {chapter.body}
              </p>
            </EditorialReveal>
          ))}
        </div>
      </section>

      {/* Story CTA */}
      <section className="py-16 bg-[#F4F0E8] border-t border-[#D9D0C3]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="font-editorial text-3xl text-[#111111]">
              Experience the Showroom in Person
            </h2>
            <p className="text-sm text-[#85817B]">
              Visit A-148, A-Block, Vikaspuri between 10:00 AM and 9:00 PM.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link
              to="/our-store"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#191919] text-[#FCFBF8] text-xs tracking-[0.14em] uppercase hover:bg-[#B59A75] hover:text-[#111111] transition-colors"
            >
              <span>Explore Our Store</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center px-6 py-3.5 border border-[#191919] text-[#191919] text-xs tracking-[0.14em] uppercase hover:bg-[#191919] hover:text-[#FCFBF8] transition-colors"
            >
              View Optical Services
            </Link>
          </div>
        </div>
      </section>
    </PageShellTransition>
  );
}
