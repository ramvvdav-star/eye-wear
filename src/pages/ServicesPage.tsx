import { Check, MessageCircle } from 'lucide-react';
import React, { useState } from 'react';
import { EditorialReveal, PageShellTransition } from '../components/MotionPrimitives';
import { PageMeta } from '../components/PageMeta';
import { useStore } from '../context/StoreContext';
import { buildWhatsappUrl } from '../utils/whatsapp';

const SERVICES = [
  {
    num: '01',
    name: 'Computerised Eye Testing',
    involves:
      'A digital refraction screening performed in our dedicated testing space to help assess refractive power and everyday visual clarity.',
    benefits:
      'Suitable for adults and students seeking a routine optical check or updating an existing spectacle prescription.',
    bring: 'Your current pair of spectacles and any recent prescription record, if available.',
    howTo: 'Walk in during store hours (10:00 AM – 9:00 PM) or submit a visit request below.',
  },
  {
    num: '02',
    name: 'Vision Consultation',
    involves:
      'An unhurried conversation about your daily visual routine—screen hours, night driving, outdoor glare, and reading habits.',
    benefits:
      'Helpful for professionals experiencing digital fatigue, multifocal wearers, and first-time spectacle buyers.',
    bring: 'Notes on where your current glasses feel comfortable or strained.',
    howTo: 'Request a consultation slot below or enquire directly via WhatsApp.',
  },
  {
    num: '03',
    name: 'Prescription Eyewear Guidance',
    involves:
      'Matching your lens prescription power with compatible frame sizes, bridge geometry, and lens index thickness.',
    benefits:
      'Valuable for higher prescriptions, astigmatic corrections, or progressive lenses where frame height matters.',
    bring: 'A valid optical prescription or request a preliminary check in store.',
    howTo: 'Visit our Vikaspuri showroom to try curated frames alongside optical guidance.',
  },
  {
    num: '04',
    name: 'Contact Lens Assistance',
    involves:
      'Guidance across daily disposable, monthly silicone hydrogel, toric, and cosmetic coloured lenses, including wearing and hygiene routines.',
    benefits:
      'Ideal for occasional wearers, active routines, or existing contact lens users reviewing lens comfort.',
    bring: 'Your spectacle/contact lens specification and any lens brand preference.',
    howTo: 'Submit an appointment request or message us on WhatsApp to confirm lens pack availability.',
  },
  {
    num: '05',
    name: 'Frame Fitting',
    involves:
      'Careful evaluation of temple length, bridge weight distribution, pupillary centration, and facial balance.',
    benefits:
      'Anyone seeking comfortable all-day spectacles that stay aligned without pinching behind the ears or nose.',
    bring: 'No preparation required—just allow a few quiet minutes to try shapes across materials.',
    howTo: 'Explore frames online first, then visit us in Vikaspuri for an in-person fitting.',
  },
  {
    num: '06',
    name: 'Lens Selection',
    involves:
      'Side-by-side comparison of single vision, progressive, anti-reflective, photochromic, blue-light-filtering, and high-index lenses.',
    benefits:
      'Customers upgrading older spectacles or balancing indoor screen comfort with bright outdoor sunlight.',
    bring: 'Your current eyewear if you wish to compare coatings and lens thinness.',
    howTo: 'Visit our optical desk or message us with your lens preferences.',
  },
  {
    num: '07',
    name: 'Eyewear Adjustments',
    involves:
      'Precise temple alignment, nose-pad adjustment, screw tightening, and frame balancing for comfortable fit.',
    benefits:
      'Existing spectacle wearers whose frames sit unevenly or slip during everyday movement.',
    bring: 'The spectacles or sunglasses requiring alignment.',
    howTo: 'Drop into A-148, A-Block, Vikaspuri during regular showroom hours.',
  },
];

export function ServicesPage() {
  const { data } = useStore();
  const whatsapp = data?.settings?.whatsappNumber || '919717001091';

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('11:00 AM – 1:00 PM');
  const [serviceRequired, setServiceRequired] = useState('Computerised Eye Testing');
  const [additionalMessage, setAdditionalMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ ok?: boolean; text?: string }>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setResult({});
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          phone,
          email,
          preferredDate,
          preferredTime,
          serviceRequired,
          additionalMessage,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setResult({ ok: false, text: json.error || 'Could not submit request.' });
      } else {
        setResult({
          ok: true,
          text: 'Your visit request has been received. Please note this is an appointment request rather than a confirmed medical booking—our showroom team will reach out to confirm your time.',
        });
        setFullName('');
        setPhone('');
        setEmail('');
        setPreferredDate('');
        setAdditionalMessage('');
      }
    } catch {
      setResult({
        ok: false,
        text: 'Unable to reach server. Please call +91 97170 01091 or message us on WhatsApp.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageShellTransition>
      <PageMeta
        title="Eye Testing & Optical Services | Maggo Optics Vikaspuri"
        description="Explore computerised eye testing, vision consultation, frame fitting, lens selection, and eyewear adjustments at Maggo Optics in Vikaspuri, New Delhi."
      />

      {/* Header */}
      <section className="bg-[#F4F0E8] border-b border-[#D9D0C3] py-16 sm:py-24">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 space-y-5">
          <p className="text-xs tracking-[0.2em] uppercase text-[#B59A75]">
            Optical Retail Care · Vikaspuri
          </p>
          <h1 className="font-editorial text-4xl sm:text-6xl text-[#111111] max-w-3xl">
            Eye Testing &amp; Optical Services
          </h1>
          <p className="text-base text-[#191919]/80 max-w-2xl leading-relaxed">
            Dedicated optical support focused on accurate lens fitting, comfortable frames, and
            everyday visual clarity. For medical eye conditions or clinical ophthalmology care, we
            always advise consulting a qualified eye specialist.
          </p>
        </div>
      </section>

      {/* Services Directory */}
      <section className="py-16 sm:py-20 bg-[#FCFBF8]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 divide-y divide-[#D9D0C3]">
          {SERVICES.map((svc, idx) => (
            <EditorialReveal
              key={svc.num}
              delay={idx * 0.03}
              className="py-10 grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              <div className="lg:col-span-4 space-y-2">
                <div className="text-xs tracking-[0.2em] text-[#B59A75] tabular-nums">{svc.num}</div>
                <h2 className="font-editorial text-3xl text-[#111111]">{svc.name}</h2>
              </div>
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm leading-relaxed">
                <div className="space-y-1">
                  <div className="text-[11px] uppercase tracking-[0.12em] text-[#85817B]">
                    What It Involves
                  </div>
                  <p className="text-[#191919]/85">{svc.involves}</p>
                </div>
                <div className="space-y-1">
                  <div className="text-[11px] uppercase tracking-[0.12em] text-[#85817B]">
                    Who May Benefit
                  </div>
                  <p className="text-[#191919]/85">{svc.benefits}</p>
                </div>
                <div className="space-y-1">
                  <div className="text-[11px] uppercase tracking-[0.12em] text-[#85817B]">
                    What to Bring
                  </div>
                  <p className="text-[#191919]/85">{svc.bring}</p>
                </div>
                <div className="space-y-1">
                  <div className="text-[11px] uppercase tracking-[0.12em] text-[#85817B]">
                    How to Enquire or Visit
                  </div>
                  <p className="text-[#191919]/85">{svc.howTo}</p>
                </div>
              </div>
            </EditorialReveal>
          ))}
        </div>
      </section>

      {/* Appointment Request Form */}
      <section id="request-visit" className="py-20 bg-[#F4F0E8] border-t border-[#D9D0C3]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs tracking-[0.2em] uppercase text-[#B59A75]">
              Plan Your Visit
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl text-[#111111]">
              Request an Optical Visit
            </h2>
            <p className="text-sm leading-relaxed text-[#191919]/80">
              Submit your preferred date, time window, and service interest below. This submission
              logs an optical store visit request—it is not a confirmed medical appointment. Our
              team will contact you to confirm availability.
            </p>
            <div className="pt-4 border-t border-[#D9D0C3] space-y-3 text-sm text-[#191919]">
              <p>
                <span className="text-[#85817B] block text-xs uppercase tracking-[0.1em]">
                  Prefer instant messaging?
                </span>
              </p>
              <a
                href={buildWhatsappUrl(
                  whatsapp,
                  'Hello Maggo Optics, I would like to request a visit for eye testing / frame consultation in Vikaspuri.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#191919] text-[#FCFBF8] text-xs tracking-[0.14em] uppercase hover:bg-[#B59A75] hover:text-[#111111] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Request via WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#FCFBF8] border border-[#D9D0C3] p-7 sm:p-10">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="apt-name" className="block text-xs uppercase tracking-[0.1em] text-[#85817B] mb-2">
                    Full Name *
                  </label>
                  <input
                    id="apt-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-4 py-3 bg-[#F4F0E8]/60 border border-[#D9D0C3] text-sm focus:border-[#B59A75] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="apt-phone" className="block text-xs uppercase tracking-[0.1em] text-[#85817B] mb-2">
                    Phone Number *
                  </label>
                  <input
                    id="apt-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full px-4 py-3 bg-[#F4F0E8]/60 border border-[#D9D0C3] text-sm tabular-nums focus:border-[#B59A75] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="apt-email" className="block text-xs uppercase tracking-[0.1em] text-[#85817B] mb-2">
                    Email (Optional)
                  </label>
                  <input
                    id="apt-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 bg-[#F4F0E8]/60 border border-[#D9D0C3] text-sm focus:border-[#B59A75] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="apt-service" className="block text-xs uppercase tracking-[0.1em] text-[#85817B] mb-2">
                    Service Required *
                  </label>
                  <select
                    id="apt-service"
                    value={serviceRequired}
                    onChange={(e) => setServiceRequired(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F4F0E8]/60 border border-[#D9D0C3] text-sm focus:border-[#B59A75] focus:outline-none"
                  >
                    {SERVICES.map((s) => (
                      <option key={s.num} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="apt-date" className="block text-xs uppercase tracking-[0.1em] text-[#85817B] mb-2">
                    Preferred Date *
                  </label>
                  <input
                    id="apt-date"
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F4F0E8]/60 border border-[#D9D0C3] text-sm tabular-nums focus:border-[#B59A75] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="apt-time" className="block text-xs uppercase tracking-[0.1em] text-[#85817B] mb-2">
                    Preferred Time Window *
                  </label>
                  <select
                    id="apt-time"
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F4F0E8]/60 border border-[#D9D0C3] text-sm focus:border-[#B59A75] focus:outline-none"
                  >
                    <option value="10:00 AM – 12:00 PM">10:00 AM – 12:00 PM</option>
                    <option value="12:00 PM – 3:00 PM">12:00 PM – 3:00 PM</option>
                    <option value="3:00 PM – 6:00 PM">3:00 PM – 6:00 PM</option>
                    <option value="6:00 PM – 8:30 PM">6:00 PM – 8:30 PM</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="apt-msg" className="block text-xs uppercase tracking-[0.1em] text-[#85817B] mb-2">
                  Additional Message
                </label>
                <textarea
                  id="apt-msg"
                  rows={3}
                  value={additionalMessage}
                  onChange={(e) => setAdditionalMessage(e.target.value)}
                  placeholder="Share any frame preferences, lens questions, or preferred callback time..."
                  className="w-full px-4 py-3 bg-[#F4F0E8]/60 border border-[#D9D0C3] text-sm focus:border-[#B59A75] focus:outline-none"
                />
              </div>

              {result.text && (
                <div
                  role="status"
                  className={`p-4 text-sm flex items-start gap-2.5 border ${
                    result.ok
                      ? 'bg-[#F4F0E8] border-[#B59A75] text-[#111111]'
                      : 'bg-red-50 border-red-300 text-red-900'
                  }`}
                >
                  {result.ok && <Check className="w-4 h-4 text-[#B59A75] shrink-0 mt-0.5" />}
                  <span>{result.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-8 py-4 bg-[#191919] text-[#FCFBF8] text-xs tracking-[0.16em] uppercase font-medium hover:bg-[#B59A75] hover:text-[#111111] transition-colors disabled:opacity-60"
              >
                {submitting ? 'Submitting Request...' : 'Submit Visit Request'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </PageShellTransition>
  );
}
