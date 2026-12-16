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
    <footer className="bg-espresso-950 text-stone-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blaze-500 text-white">
              <Tent className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-xl font-black tracking-wide text-white uppercase">
                {settings.brandName || 'SPARK AIR'}
              </h3>
              <p className="text-xs text-stone-400">{settings.tagline}</p>
            </div>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-stone-400">
            {settings.aboutText}
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-5 py-2.5 text-xs font-extrabold tracking-wider text-white uppercase transition hover:bg-[#1ebe5d]"
          >
            <WhatsAppIcon className="h-4 w-4" variant="mono" />
            WhatsApp: {settings.displayPhone || '078 765 7034'}
          </a>
        </div>

        <div>
          <h4 className="text-xs font-bold tracking-widest text-white uppercase">Shop Gear</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/products" className="text-stone-400 transition hover:text-blaze-500">
                All Products
              </Link>
            </li>
            {categories.map((cat) => (
              <li key={cat._id}>
                <Link
                  to={`/products?category=${cat.slug}`}
                  className="text-stone-400 transition hover:text-blaze-500"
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
          <ul className="mt-4 space-y-3 text-sm text-stone-400">
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-blaze-500" />
              <span>{settings.displayPhone || '078 765 7034'}</span>
            </li>
            {settings.email && (
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-blaze-500" />
                <span>{settings.email}</span>
              </li>
            )}
            {settings.address && (
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blaze-500" />
                <span>{settings.address}</span>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-stone-400 sm:flex-row sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} {settings.brandName || 'SPARK AIR'}. All rights reserved.
          </p>
          <Link to="/admin" className="hover:text-white">
            Admin Console
          </Link>
        </div>
      </div>
    </footer>
  );
}
