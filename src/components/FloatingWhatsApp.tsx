import { MessageCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { buildWhatsappUrl } from '../utils/whatsapp';

export function FloatingWhatsApp() {
  const { data } = useStore();
  const location = useLocation();

  // Hide floating widget inside the Admin dashboard
  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  const whatsapp = data?.settings?.whatsappNumber || '919717001091';
  const href = buildWhatsappUrl(
    whatsapp,
    'Hello Maggo Optics, I am browsing your website and would like to enquire about eyewear options.'
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Enquire with Maggo Optics on WhatsApp"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2.5 h-12 px-4 sm:px-5 bg-[#191919] text-[#FCFBF8] border border-[#B59A75]/60 shadow-lg hover:bg-[#B59A75] hover:text-[#111111] transition-colors duration-200"
    >
      <MessageCircle className="w-4 h-4 shrink-0" />
      <span className="hidden sm:inline text-xs tracking-[0.12em] uppercase font-medium whitespace-nowrap">
        WhatsApp
      </span>
    </a>
  );
}
