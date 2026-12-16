import { Link } from 'react-router-dom';
import { Play, ArrowUpRight, ShoppingBag } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon';
import { useSite } from '../context/SiteContext';
import { useCart } from '../context/CartContext';
import { buildWhatsAppUrl, formatPrice } from '../utils/whatsapp';

export default function ProductCard({ product }) {
  const { settings } = useSite();
  const { addToCart } = useCart();
  const currency = settings.currencySymbol || '$';
  const mainImage =
    product.images?.[0]?.url ||
    'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=900&q=80';

  const whatsappUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    brandName: settings.brandName,
    currencySymbol: currency,
    product,
  });

  return (
    <div className="group flex flex-col">
      {/* Clean White Photo Frame */}
      <div className="relative aspect-[4/4.2] overflow-hidden rounded-2xl border border-stone-200/70 bg-white p-2.5 shadow-xs transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg">
        <Link
          to={`/product/${product.slug || product._id}`}
          className="relative block h-full w-full overflow-hidden rounded-xl bg-stone-100"
        >
          <img
            src={mainImage}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Top-left subtle badge */}
        <div className="absolute top-4 left-4 flex flex-wrap gap-1.5">
          {product.badge && (
            <span className="rounded-full bg-espresso-900/90 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase backdrop-blur-xs">
              {product.badge}
            </span>
          )}
          {!product.inStock && (
            <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-bold text-white uppercase">
              Out of Stock
            </span>
          )}
        </div>

        {/* Top-right Quick WhatsApp Circle Icon */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          title="Inquire on WhatsApp"
          className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full border border-stone-200 bg-white/95 shadow-xs transition hover:scale-110 hover:border-[#25D366]"
        >
          <WhatsAppIcon className="h-5 w-5" variant="color" />
        </a>

        {/* Bottom-right Video Reel indicator */}
        {product.video?.url && (
          <span className="absolute right-4 bottom-4 inline-flex items-center gap-1 rounded-full bg-espresso-900/85 px-2.5 py-1 text-[10px] font-bold text-white uppercase backdrop-blur-xs">
            <Play className="h-2.5 w-2.5 fill-current text-blaze-500" />
            Reel
          </span>
        )}
      </div>

      {/* Editorial Product Meta Below Card */}
      <div className="mt-3 flex flex-1 flex-col px-0.5">
        <Link
          to={`/product/${product.slug || product._id}`}
          className="line-clamp-1 font-display text-sm font-extrabold tracking-tight text-espresso-900 uppercase transition group-hover:text-blaze-500"
        >
          {product.name}
        </Link>

        <div className="mt-1 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-xs font-bold text-stone-700">
              ({formatPrice(product.price, currency)})
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-[11px] text-stone-400 line-through">
                {formatPrice(product.compareAtPrice, currency)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {product.inStock && (
              <button
                type="button"
                onClick={() => addToCart(product, 1, true)}
                className="inline-flex items-center gap-1 rounded-md bg-espresso-900 px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-white uppercase transition hover:bg-blaze-500"
              >
                <ShoppingBag className="h-3 w-3" />
                Order
              </button>
            )}
            <Link
              to={`/product/${product.slug || product._id}`}
              className="inline-flex items-center gap-0.5 text-[11px] font-bold tracking-wider text-espresso-900 uppercase hover:text-blaze-500"
            >
              View
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
