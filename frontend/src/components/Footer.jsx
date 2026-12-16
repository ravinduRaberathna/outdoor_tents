import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone, Tent } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon';
import { useSite } from '../context/SiteContext';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export default function Footer() {
  const { settings, categories } = useSite();

  const whatsappUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    brandName: settings.brandName,
    currencySymbol: settings.currencySymbol,
  });

  return (
    <footer className="bg-[#1E3A2F] text-[#EAE4D7]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blaze-500 text-white">
              <Tent className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-xl font-black tracking-wide text-white uppercase">
                {settings.brandName || 'KovaAir'}
              </h3>
              <p className="text-xs text-[#EAE4D7]/70">{settings.tagline}</p>
            </div>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[#EAE4D7]/75">
            {settings.aboutText}
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-5 py-2.5 text-xs font-extrabold tracking-wider text-white uppercase transition hover:bg-[#1ebe5d]"
          >
            <WhatsAppIcon className="h-4 w-4" variant="mono" />
            WhatsApp: {settings.displayPhone || '077 123 4567'}
          </a>
        </div>

        <div>
          <h4 className="text-xs font-bold tracking-widest text-white uppercase">Shop Gear</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/products" className="text-[#EAE4D7]/75 transition hover:text-[#D96B43]">
                All Products
              </Link>
            </li>
            {categories.map((cat) => (
              <li key={cat._id}>
                <Link
                  to={`/products?category=${cat.slug}`}
                  className="text-[#EAE4D7]/75 transition hover:text-[#D96B43]"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold tracking-widest text-white uppercase">
            Owner Direct Contact
          </h4>
          <ul className="mt-4 space-y-3 text-sm text-[#EAE4D7]/75">
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#D96B43]" />
              <span>{settings.displayPhone || '077 123 4567'}</span>
            </li>
            {settings.email && (
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#D96B43]" />
                <span>{settings.email}</span>
              </li>
            )}
            {settings.address && (
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D96B43]" />
                <span>{settings.address}</span>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-[#EAE4D7]/60 sm:flex-row sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} {settings.brandName || 'KovaAir'}. All rights reserved.
          </p>
          <Link to="/admin" className="hover:text-white">
            Admin Console
          </Link>
        </div>
      </div>
    </footer>
  );
}
