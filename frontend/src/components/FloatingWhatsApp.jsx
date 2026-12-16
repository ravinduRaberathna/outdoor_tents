import { useSite } from '../context/SiteContext';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import WhatsAppIcon from './WhatsAppIcon';

export default function FloatingWhatsApp() {
  const { settings } = useSite();
  const url = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    brandName: settings.brandName,
    currencySymbol: settings.currencySymbol,
  });

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contact owner on WhatsApp"
      className="fixed right-5 bottom-5 z-50 flex items-center gap-2.5 rounded-full bg-[#25D366] px-4 py-3 text-xs font-extrabold tracking-wider text-white uppercase shadow-lg shadow-[#25D366]/35 transition hover:scale-105 hover:bg-[#1ebe5d]"
    >
      <WhatsAppIcon className="h-5 w-5" variant="mono" />
      <span className="hidden sm:inline">WhatsApp Owner</span>
    </a>
  );
}
