import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { buildWhatsappUrl, formatPhoneHref } from '../utils/whatsapp';

export function Footer() {
  const { data } = useStore();
  const settings = data?.settings;

  const businessName = settings?.businessName || 'MAGGO OPTICS';
  const brandDisplay = settings?.brandDisplay || 'MAGGO';
  const address1 = settings?.addressLine1 || 'A-148, A-Block, Vikaspuri';
  const address2 = settings?.addressLine2 || 'New Delhi, Delhi – 110018, India';
  const phone = settings?.primaryPhone || '+91 97170 01091';
  const landline = settings?.landlinePhone || '011-25511655';
  const email = settings?.email || 'info@maggooptics.com';
  const hours = settings?.businessHours || '10:00 AM – 9:00 PM';
  const whatsapp = settings?.whatsappNumber || '919717001091';
  const instagramUrl = settings?.instagramUrl?.trim();

  return (
    <footer className="bg-[#111111] text-[#F4F0E8] border-t border-[#2A2927]">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-[#2A2927]">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <div>
              <div className="font-editorial text-3xl tracking-[0.22em] text-[#FCFBF8]">
                {brandDisplay}
              </div>
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#B59A75] mt-1">
                {businessName}
              </p>
            </div>
            <p className="text-sm leading-relaxed text-[#D9D0C3]/85 max-w-sm">
              An Established Legacy. A Distinct Vision. Curated spectacles, sunglasses, contact
              lenses, and personalised optical consultation in Vikaspuri, West Delhi.
            </p>
            <div className="pt-2 flex flex-wrap gap-5 text-xs tracking-[0.08em] uppercase">
              <a
                href={buildWhatsappUrl(
                  whatsapp,
                  'Hello Maggo Optics, I would like to enquire about eyewear and store services.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#B59A75] hover:text-[#FCFBF8] transition-colors underline underline-offset-4"
              >
                WhatsApp
              </a>
              {instagramUrl && (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#B59A75] hover:text-[#FCFBF8] transition-colors underline underline-offset-4"
                >
                  Instagram
                </a>
              )}
              {settings?.googleMapsUrl && (
                <a
                  href={settings.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#D9D0C3] hover:text-[#FCFBF8] transition-colors underline underline-offset-4"
                >
                  Directions
                </a>
              )}
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs tracking-[0.16em] uppercase text-[#B59A75] font-sans">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-[#D9D0C3]">
              <li><Link to="/" className="hover:text-[#FCFBF8] transition-colors">Home</Link></li>
              <li><Link to="/brands" className="hover:text-[#FCFBF8] transition-colors">Brands</Link></li>
              <li><Link to="/our-story" className="hover:text-[#FCFBF8] transition-colors">Our Story</Link></li>
              <li><Link to="/services" className="hover:text-[#FCFBF8] transition-colors">Eye Testing &amp; Services</Link></li>
              <li><Link to="/our-store" className="hover:text-[#FCFBF8] transition-colors">Our Store</Link></li>
              <li><Link to="/contact" className="hover:text-[#FCFBF8] transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Collections */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs tracking-[0.16em] uppercase text-[#B59A75] font-sans">
              Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-[#D9D0C3]">
              <li><Link to="/eyewear" className="hover:text-[#FCFBF8] transition-colors">Optical Eyewear</Link></li>
              <li><Link to="/sunglasses" className="hover:text-[#FCFBF8] transition-colors">Sunglasses</Link></li>
              <li><Link to="/contact-lenses" className="hover:text-[#FCFBF8] transition-colors">Contact Lenses</Link></li>
              <li><Link to="/optical-lenses" className="hover:text-[#FCFBF8] transition-colors">Optical Lenses</Link></li>
            </ul>
          </div>

          {/* Showroom Details */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs tracking-[0.16em] uppercase text-[#B59A75] font-sans">
              Vikaspuri Showroom
            </h3>
            <address className="not-italic text-sm leading-relaxed text-[#D9D0C3] space-y-2">
              <p>
                {address1}
                <br />
                {address2}
              </p>
              <p className="pt-1 tabular-nums">
                <a href={formatPhoneHref(phone)} className="hover:text-[#FCFBF8] block">
                  Mobile: {phone}
                </a>
                {landline && (
                  <a href={formatPhoneHref(landline)} className="hover:text-[#FCFBF8] block">
                    Landline: {landline}
                  </a>
                )}
              </p>
              <p>
                <a href={`mailto:${email}`} className="hover:text-[#FCFBF8]">
                  {email}
                </a>
              </p>
              <p className="text-xs text-[#85817B] pt-1 tabular-nums">
                Hours: {hours}
              </p>
            </address>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#85817B]">
          <p>© {new Date().getFullYear()} {businessName}. Vikaspuri, New Delhi.</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/privacy-policy" className="hover:text-[#F4F0E8] transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[#F4F0E8] transition-colors">
              Terms &amp; Policies
            </Link>
            <Link to="/admin" className="hover:text-[#B59A75] transition-colors">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
