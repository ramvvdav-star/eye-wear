import { Check, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import React, { useState } from 'react';
import { PageShellTransition } from '../components/MotionPrimitives';
import { PageMeta } from '../components/PageMeta';
import { useStore } from '../context/StoreContext';
import { buildWhatsappUrl, formatPhoneHref } from '../utils/whatsapp';

const FAQS = [
  {
    q: 'Do I need a prior appointment to visit Maggo Optics?',
    a: 'Walk-ins are welcome daily between 10:00 AM and 9:00 PM. If you prefer dedicated time for computerised eye testing or frame styling, you can also submit a visit request online.',
  },
  {
    q: 'Can I enquire about a specific frame or brand before visiting?',
    a: 'Yes. You can tap WhatsApp Enquiry on any showcase piece or message us directly on +91 97170 01091 so our team can confirm current in-store availability.',
  },
  {
    q: 'Can I bring an existing prescription from my eye doctor?',
    a: 'Certainly. Bring your prescription to A-148, A-Block, Vikaspuri and our team will assist with frame suitability and lens options tailored to your prescription.',
  },
  {
    q: 'Does Maggo Optics provide contact lenses and optical lens upgrades?',
    a: 'Yes, we offer guidance across daily and monthly contact lenses as well as single vision, progressive, photochromic, anti-reflective, and blue-light-filtering optical lenses.',
  },
];

export function ContactPage() {
  const { data } = useStore();
  const settings = data?.settings;
  const whatsapp = settings?.whatsappNumber || '919717001091';

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Showroom Enquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok?: boolean; text?: string }>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({});
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, phone, email, subject, message }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({ ok: false, text: json.error || 'Could not send enquiry.' });
      } else {
        setFeedback({
          ok: true,
          text: 'Thank you. Your message has been received by the Maggo Optics Vikaspuri team.',
        });
        setFullName('');
        setPhone('');
        setEmail('');
        setMessage('');
      }
    } catch {
      setFeedback({ ok: false, text: 'Unable to send right now. Please call or message on WhatsApp.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageShellTransition>
      <PageMeta
        title="Contact & Visit Us | Maggo Optics — Vikaspuri, New Delhi"
        description="Contact Maggo Optics at A-148, A-Block, Vikaspuri, New Delhi 110018. Call +91 97170 01091, message on WhatsApp, or visit between 10:00 AM and 9:00 PM."
      />

      <section className="bg-[#F4F0E8] border-b border-[#D9D0C3] py-16 sm:py-24">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 space-y-4">
          <p className="text-xs tracking-[0.2em] uppercase text-[#B59A75]">
            Vikaspuri, West Delhi
          </p>
          <h1 className="font-editorial text-4xl sm:text-6xl text-[#111111]">
            Visit or Contact Maggo Optics
          </h1>
          <p className="text-base text-[#191919]/80 max-w-2xl">
            Reach our showroom directly by phone, WhatsApp, or visit us in A-Block, Vikaspuri.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-[#FCFBF8]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Contact Details Column */}
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-[#F4F0E8] border border-[#D9D0C3] p-8 space-y-6">
              <div>
                <h2 className="font-editorial text-3xl text-[#111111]">
                  {settings?.businessName || 'MAGGO OPTICS'}
                </h2>
                <p className="text-xs tracking-[0.14em] uppercase text-[#B59A75] mt-1">
                  Showroom Details
                </p>
              </div>

              <div className="space-y-5 text-sm text-[#191919]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#B59A75] shrink-0 mt-1" />
                  <div>
                    <div className="text-xs uppercase tracking-[0.1em] text-[#85817B]">Address</div>
                    <p className="mt-0.5 leading-relaxed">
                      {settings?.addressLine1 || 'A-148, A-Block, Vikaspuri'}
                      <br />
                      {settings?.addressLine2 || 'New Delhi, Delhi – 110018, India'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#B59A75] shrink-0 mt-1" />
                  <div className="space-y-1 tabular-nums">
                    <div className="text-xs uppercase tracking-[0.1em] text-[#85817B]">
                      Telephone
                    </div>
                    <a
                      href={formatPhoneHref(settings?.primaryPhone || '+91 97170 01091')}
                      className="block font-medium hover:text-[#B59A75]"
                    >
                      Mobile / WhatsApp: {settings?.primaryPhone || '+91 97170 01091'}
                    </a>
                    {settings?.landlinePhone && (
                      <a
                        href={formatPhoneHref(settings.landlinePhone)}
                        className="block text-[#85817B] hover:text-[#191919]"
                      >
                        Landline: {settings.landlinePhone}
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#B59A75] shrink-0 mt-1" />
                  <div>
                    <div className="text-xs uppercase tracking-[0.1em] text-[#85817B]">Email</div>
                    <a
                      href={`mailto:${settings?.email || 'info@maggooptics.com'}`}
                      className="hover:text-[#B59A75]"
                    >
                      {settings?.email || 'info@maggooptics.com'}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#B59A75] shrink-0 mt-1" />
                  <div>
                    <div className="text-xs uppercase tracking-[0.1em] text-[#85817B]">
                      Opening Hours
                    </div>
                    <p className="tabular-nums">{settings?.businessHours || '10:00 AM – 9:00 PM'}</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#D9D0C3] flex flex-col sm:flex-row gap-3">
                <a
                  href={buildWhatsappUrl(
                    whatsapp,
                    'Hello Maggo Optics, I would like to connect with your Vikaspuri store.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3 px-4 bg-[#191919] text-[#FCFBF8] text-xs tracking-[0.12em] uppercase text-center inline-flex items-center justify-center gap-2 hover:bg-[#B59A75] hover:text-[#111111] transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={
                    settings?.googleMapsUrl ||
                    'https://www.google.com/maps/search/?api=1&query=A-148+A-Block+Vikaspuri+New+Delhi+110018'
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3 px-4 border border-[#191919] text-[#191919] text-xs tracking-[0.12em] uppercase text-center inline-flex items-center justify-center gap-2 hover:bg-[#191919] hover:text-[#FCFBF8] transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Google Maps</span>
                </a>
              </div>
            </div>

            {/* Interactive Location Card */}
            <div className="bg-[#191919] text-[#F4F0E8] p-7 space-y-3">
              <div className="text-xs tracking-[0.16em] uppercase text-[#B59A75]">
                Directions · West Delhi
              </div>
              <p className="text-sm leading-relaxed text-[#D9D0C3]">
                Located in A-Block, Vikaspuri (PIN 110018), easily accessible from Outer Ring Road,
                Janakpuri District Centre, and Vikaspuri main market routes.
              </p>
              <a
                href={
                  settings?.googleMapsUrl ||
                  'https://www.google.com/maps/search/?api=1&query=A-148+A-Block+Vikaspuri+New+Delhi+110018'
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block pt-1 text-xs tracking-[0.14em] uppercase text-[#B59A75] underline underline-offset-4 hover:text-[#FCFBF8]"
              >
                Open Turn-by-Turn Directions →
              </a>
            </div>
          </div>

          {/* Contact Form Column */}
          <div className="lg:col-span-7 space-y-12">
            <div className="bg-[#F4F0E8] border border-[#D9D0C3] p-7 sm:p-10">
              <h2 className="font-editorial text-3xl text-[#111111] mb-2">
                Send an Enquiry
              </h2>
              <p className="text-sm text-[#85817B] mb-6">
                Ask about frame availability, optical lenses, contact lens packs, or store hours.
              </p>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="c-name" className="block text-xs uppercase tracking-[0.1em] text-[#85817B] mb-2">
                      Full Name *
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-4 py-3 bg-[#FCFBF8] border border-[#D9D0C3] text-sm focus:border-[#B59A75] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-phone" className="block text-xs uppercase tracking-[0.1em] text-[#85817B] mb-2">
                      Phone Number *
                    </label>
                    <input
                      id="c-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-3 bg-[#FCFBF8] border border-[#D9D0C3] text-sm tabular-nums focus:border-[#B59A75] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="c-email" className="block text-xs uppercase tracking-[0.1em] text-[#85817B] mb-2">
                      Email (Optional)
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-3 bg-[#FCFBF8] border border-[#D9D0C3] text-sm focus:border-[#B59A75] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-subject" className="block text-xs uppercase tracking-[0.1em] text-[#85817B] mb-2">
                      Topic
                    </label>
                    <select
                      id="c-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-4 py-3 bg-[#FCFBF8] border border-[#D9D0C3] text-sm focus:border-[#B59A75] focus:outline-none"
                    >
                      <option value="General Showroom Enquiry">General Showroom Enquiry</option>
                      <option value="Spectacles & Frames">Spectacles &amp; Frames</option>
                      <option value="Sunglasses">Sunglasses</option>
                      <option value="Contact Lenses">Contact Lenses</option>
                      <option value="Optical Lenses">Optical Lenses</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="c-message" className="block text-xs uppercase tracking-[0.1em] text-[#85817B] mb-2">
                    Message *
                  </label>
                  <textarea
                    id="c-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can our Vikaspuri showroom assist you?"
                    className="w-full px-4 py-3 bg-[#FCFBF8] border border-[#D9D0C3] text-sm focus:border-[#B59A75] focus:outline-none"
                  />
                </div>

                {feedback.text && (
                  <div
                    role="status"
                    className={`p-4 text-sm flex items-start gap-2.5 border ${
                      feedback.ok
                        ? 'bg-[#FCFBF8] border-[#B59A75] text-[#111111]'
                        : 'bg-red-50 border-red-300 text-red-900'
                    }`}
                  >
                    {feedback.ok && <Check className="w-4 h-4 text-[#B59A75] shrink-0 mt-0.5" />}
                    <span>{feedback.text}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-8 py-4 bg-[#191919] text-[#FCFBF8] text-xs tracking-[0.14em] uppercase font-medium hover:bg-[#B59A75] hover:text-[#111111] transition-colors disabled:opacity-60"
                >
                  {submitting ? 'Sending...' : 'Send Enquiry'}
                </button>
              </form>
            </div>

            {/* FAQs */}
            <div className="space-y-6">
              <h2 className="font-editorial text-3xl text-[#111111]">
                Frequently Asked Questions
              </h2>
              <div className="divide-y divide-[#D9D0C3] border-y border-[#D9D0C3]">
                {FAQS.map((faq) => (
                  <details key={faq.q} className="group py-5">
                    <summary className="cursor-pointer list-none flex items-center justify-between gap-4 font-medium text-[#111111]">
                      <span>{faq.q}</span>
                      <span className="text-[#B59A75] text-lg group-open:rotate-45 transition-transform">
                        +
                      </span>
                    </summary>
                    <p className="pt-3 text-sm leading-relaxed text-[#85817B]">{faq.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageShellTransition>
  );
}
