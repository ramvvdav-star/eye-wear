import { ChevronDown, Menu, Phone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { buildWhatsappUrl, formatPhoneHref } from '../utils/whatsapp';

export function Navbar() {
  const { data } = useStore();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lensesOpen, setLensesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const settings = data?.settings;
  const brandWordmark = settings?.brandDisplay || 'MAGGO';

  useEffect(() => {
    setMobileOpen(false);
    setLensesOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 border-b ${
        scrolled
          ? 'bg-[#FCFBF8]/95 backdrop-blur-md border-[#D9D0C3]'
          : 'bg-[#FCFBF8] border-[#D9D0C3]/70'
      }`}
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to="/"
          className="font-editorial text-2xl sm:text-[26px] tracking-[0.22em] text-[#111111] font-medium whitespace-nowrap shrink-0"
          aria-label="MAGGO OPTICS Home"
        >
          {brandWordmark}
        </Link>

        {/* Zone 2: Clean Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-6 xl:gap-7 text-[13px] tracking-[0.04em] text-[#191919]"
        >
          <Link
            to="/"
            className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
              isActive('/') ? 'border-[#B59A75] text-[#111111] font-medium' : 'border-transparent hover:border-[#D9D0C3]'
            }`}
          >
            Home
          </Link>
          <Link
            to="/eyewear"
            className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
              isActive('/eyewear') ? 'border-[#B59A75] text-[#111111] font-medium' : 'border-transparent hover:border-[#D9D0C3]'
            }`}
          >
            Eyewear
          </Link>
          <Link
            to="/sunglasses"
            className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
              isActive('/sunglasses') ? 'border-[#B59A75] text-[#111111] font-medium' : 'border-transparent hover:border-[#D9D0C3]'
            }`}
          >
            Sunglasses
          </Link>

          {/* Lenses & Eye Care Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setLensesOpen(true)}
            onMouseLeave={() => setLensesOpen(false)}
          >
            <button
              type="button"
              onClick={() => setLensesOpen((v) => !v)}
              aria-expanded={lensesOpen}
              className={`flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                isActive('/contact-lenses') || isActive('/optical-lenses') || isActive('/services')
                  ? 'border-[#B59A75] text-[#111111] font-medium'
                  : 'border-transparent hover:border-[#D9D0C3]'
              }`}
            >
              <span>Lenses &amp; Care</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#85817B]" />
            </button>
            {lensesOpen && (
              <div className="absolute left-0 top-full pt-2 w-56 z-50">
                <div className="bg-[#FCFBF8] border border-[#D9D0C3] shadow-lg py-2">
                  <Link
                    to="/contact-lenses"
                    className="block px-4 py-2.5 text-[13px] text-[#191919] hover:bg-[#F4F0E8] transition-colors"
                  >
                    Contact Lenses
                  </Link>
                  <Link
                    to="/optical-lenses"
                    className="block px-4 py-2.5 text-[13px] text-[#191919] hover:bg-[#F4F0E8] transition-colors"
                  >
                    Optical Lenses
                  </Link>
                  <Link
                    to="/services"
                    className="block px-4 py-2.5 text-[13px] text-[#191919] hover:bg-[#F4F0E8] transition-colors border-t border-[#D9D0C3]/50 mt-1 pt-2.5"
                  >
                    Eye Testing &amp; Services
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link
            to="/brands"
            className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
              isActive('/brands') ? 'border-[#B59A75] text-[#111111] font-medium' : 'border-transparent hover:border-[#D9D0C3]'
            }`}
          >
            Brands
          </Link>
          <Link
            to="/our-story"
            className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
              isActive('/our-story') ? 'border-[#B59A75] text-[#111111] font-medium' : 'border-transparent hover:border-[#D9D0C3]'
            }`}
          >
            Our Story
          </Link>
          <Link
            to="/our-store"
            className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
              isActive('/our-store') ? 'border-[#B59A75] text-[#111111] font-medium' : 'border-transparent hover:border-[#D9D0C3]'
            }`}
          >
            Our Store
          </Link>
          <Link
            to="/contact"
            className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
              isActive('/contact') ? 'border-[#B59A75] text-[#111111] font-medium' : 'border-transparent hover:border-[#D9D0C3]'
            }`}
          >
            Contact
          </Link>
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/eyewear"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-[12px] tracking-[0.1em] uppercase bg-[#191919] text-[#FCFBF8] hover:bg-[#B59A75] hover:text-[#111111] transition-colors duration-200 whitespace-nowrap shrink-0"
          >
            Explore Collection
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#191919] hover:bg-[#F4F0E8] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#FCFBF8] border-t border-[#D9D0C3] max-h-[82vh] overflow-y-auto">
          <nav aria-label="Mobile Navigation" className="px-6 py-6 flex flex-col divide-y divide-[#D9D0C3]/60">
            {[
              { label: 'Home', to: '/' },
              { label: 'Eyewear', to: '/eyewear' },
              { label: 'Sunglasses', to: '/sunglasses' },
              { label: 'Contact Lenses', to: '/contact-lenses' },
              { label: 'Optical Lenses', to: '/optical-lenses' },
              { label: 'Eye Testing & Services', to: '/services' },
              { label: 'Brands', to: '/brands' },
              { label: 'Our Story', to: '/our-story' },
              { label: 'Our Store', to: '/our-store' },
              { label: 'Contact', to: '/contact' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`py-3.5 text-[15px] flex items-center justify-between ${
                  isActive(item.to) ? 'text-[#111111] font-medium' : 'text-[#191919]'
                }`}
              >
                <span>{item.label}</span>
                <span className="text-[#B59A75] text-xs">→</span>
              </Link>
            ))}

            <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                to="/eyewear"
                className="w-full py-3.5 px-4 text-center text-xs uppercase tracking-[0.12em] bg-[#191919] text-[#FCFBF8]"
              >
                Explore Collection
              </Link>
              <Link
                to="/our-store"
                className="w-full py-3.5 px-4 text-center text-xs uppercase tracking-[0.12em] border border-[#191919] text-[#191919]"
              >
                Visit Our Store
              </Link>
            </div>

            {settings && (
              <div className="pt-5 mt-3 flex flex-wrap items-center justify-between gap-4 text-xs text-[#85817B]">
                <a href={formatPhoneHref(settings.primaryPhone)} className="inline-flex items-center gap-1.5 text-[#191919]">
                  <Phone className="w-3.5 h-3.5 text-[#B59A75]" />
                  <span className="tabular-nums">{settings.primaryPhone}</span>
                </a>
                <a
                  href={buildWhatsappUrl(
                    settings.whatsappNumber,
                    'Hello Maggo Optics, I would like assistance with eyewear and store timings.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 text-[#191919]"
                >
                  WhatsApp Enquiry
                </a>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
