import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Play,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Plus,
  Minus,
} from 'lucide-react';
import WhatsAppIcon from '../components/WhatsAppIcon';
import api from '../api/client';
import { useSite } from '../context/SiteContext';
import { useCart } from '../context/CartContext';
import { buildWhatsAppUrl, formatPrice } from '../utils/whatsapp';
import ProductCard from '../components/ProductCard';

export default function ProductDetailPage() {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const { settings } = useSite();
  const { addToCart } = useCart();
  const currency = settings.currencySymbol || '$';
  const [qty, setQty] = useState(1);

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeMedia, setActiveMedia] = useState({ type: 'image', url: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadProduct() {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/products/${idOrSlug}`);
        if (!active) return;
        const item = res.data;
        setProduct(item);

        if (item.images?.length > 0) {
          setActiveMedia({ type: 'image', url: item.images[0].url });
        } else if (item.video?.url) {
          setActiveMedia({ type: 'video', url: item.video.url });
        }

        if (item.category?._id) {
          const relRes = await api.get(`/products?category=${item.category._id}&limit=5`);
          if (active) {
            setRelated(
              (relRes.data?.items || []).filter((p) => p._id !== item._id).slice(0, 4)
            );
          }
        }
      } catch {
        if (active) setError('Product not found or unavailable.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProduct();
    return () => {
      active = false;
    };
  }, [idOrSlug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-[460px] animate-pulse rounded-3xl bg-white" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-extrabold text-espresso-900 uppercase">
          {error || 'Product not found'}
        </h1>
        <Link
          to="/products"
          className="mt-5 inline-flex items-center gap-2 rounded-md bg-espresso-900 px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Products
        </Link>
      </div>
    );
  }

  const whatsappUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    brandName: settings.brandName,
    currencySymbol: currency,
    product,
  });

  const mediaItems = [
    ...(product.images || []).map((img) => ({ type: 'image', url: img.url })),
    ...(product.video?.url ? [{ type: 'video', url: product.video.url }] : []),
  ];

  return (
    <div className="bg-sand-100 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-stone-600 uppercase hover:text-blaze-500"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Catalog
        </Link>

        <div className="mt-6 grid gap-10 rounded-3xl border border-stone-200 bg-white p-5 shadow-xs sm:p-8 lg:grid-cols-2">
          {/* Media Gallery */}
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-stone-200 bg-stone-950">
              {activeMedia.type === 'video' ? (
                <video
                  key={activeMedia.url}
                  src={activeMedia.url}
                  controls
                  autoPlay
                  playsInline
                  className="h-full w-full object-contain"
                />
              ) : (
                <img
                  src={
                    activeMedia.url ||
                    'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=80'
                  }
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              )}
            </div>

            {mediaItems.length > 1 && (
              <div className="mt-3 flex flex-wrap gap-2.5">
                {mediaItems.map((m, idx) => {
                  const isSelected = activeMedia.url === m.url && activeMedia.type === m.type;
                  return (
                    <button
                      key={`${m.type}-${idx}`}
                      type="button"
                      onClick={() => setActiveMedia(m)}
                      className={`relative h-20 w-24 overflow-hidden rounded-xl border-2 transition ${
                        isSelected
                          ? 'border-blaze-500 ring-2 ring-blaze-500/30'
                          : 'border-stone-200'
                      }`}
                    >
                      {m.type === 'video' ? (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-espresso-900 text-white">
                          <Play className="h-5 w-5 fill-blaze-500 text-blaze-500" />
                          <span className="mt-1 text-[10px] font-bold uppercase">Demo Reel</span>
                        </div>
                      ) : (
                        <img src={m.url} alt="" className="h-full w-full object-cover" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2">
              {product.category?.name && (
                <Link
                  to={`/products?category=${product.category.slug}`}
                  className="rounded-full bg-sand-100 px-3 py-1 text-[11px] font-bold tracking-wider text-espresso-900 uppercase"
                >
                  {product.category.name}
                </Link>
              )}
              {product.badge && (
                <span className="rounded-full bg-lime-brand px-3 py-1 text-[11px] font-extrabold text-espresso-900 uppercase">
                  {product.badge}
                </span>
              )}
            </div>

            <h1 className="mt-3 font-display text-2xl leading-tight font-black text-espresso-900 uppercase sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="font-display text-4xl font-black text-espresso-900">
                {formatPrice(product.price, currency)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-lg text-stone-400 line-through">
                  {formatPrice(product.compareAtPrice, currency)}
                </span>
              )}
            </div>

            <div className="mt-3 flex items-center gap-2 text-xs font-bold uppercase">
              {product.inStock ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  In Stock — Ready for Dispatch
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-rose-600">
                  <XCircle className="h-4 w-4" />
                  Out of Stock (Inquire for Pre-order)
                </span>
              )}
            </div>

            {product.shortDescription && (
              <p className="mt-4 text-sm font-medium text-stone-700">
                {product.shortDescription}
              </p>
            )}
            {product.description && (
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-stone-600">
                {product.description}
              </p>
            )}

            {/* Direct Order & WhatsApp CTAs */}
            <div className="mt-7 space-y-3 rounded-2xl border border-stone-200 bg-sand-50 p-4 sm:p-5">
              {product.inStock && (
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="inline-flex items-center rounded-lg border border-stone-300 bg-white">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="px-3 py-3 text-stone-600 hover:text-espresso-900"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-3 text-sm font-extrabold text-espresso-900">{qty}</span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(99, q + 1))}
                      className="px-3 py-3 text-stone-600 hover:text-espresso-900"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      addToCart(product, qty, false);
                      navigate('/checkout');
                    }}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blaze-500 px-5 py-3.5 text-xs font-extrabold tracking-wider text-white uppercase shadow-md transition hover:bg-blaze-600"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Order Now (Upload Slip)
                  </button>

                  <button
                    type="button"
                    onClick={() => addToCart(product, qty, true)}
                    className="rounded-lg border border-espresso-900 bg-white px-4 py-3.5 text-xs font-extrabold tracking-wider text-espresso-900 uppercase transition hover:bg-espresso-900 hover:text-white"
                  >
                    + Cart
                  </button>
                </div>
              )}

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2.5 rounded-lg bg-[#25D366] px-6 py-3.5 text-xs font-extrabold tracking-wider text-white uppercase shadow-md transition hover:bg-[#1ebe5d]"
              >
                <WhatsAppIcon className="h-5 w-5" variant="mono" />
                Order / Inquire via WhatsApp
              </a>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-stone-600">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-4 w-4 text-blaze-500" />
                  Account checkout (slip upload) or instant WhatsApp
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-espresso-900">
                  <Phone className="h-3.5 w-3.5" />
                  {settings.displayPhone || '078 765 7034'}
                </span>
              </div>
            </div>

            {/* Specifications Table */}
            {product.specs && product.specs.length > 0 && (
              <div className="mt-8">
                <h2 className="font-display text-sm font-black tracking-wider text-espresso-900 uppercase">
                  Specifications &amp; Details
                </h2>
                <div className="mt-3 overflow-hidden rounded-2xl border border-stone-200">
                  <dl className="divide-y divide-stone-200 text-sm">
                    {product.specs.map((spec, idx) => (
                      <div
                        key={`${spec.label}-${idx}`}
                        className="grid grid-cols-3 gap-4 px-4 py-3 odd:bg-sand-50/70"
                      >
                        <dt className="font-bold text-espresso-900">{spec.label}</dt>
                        <dd className="col-span-2 text-stone-600">{spec.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="font-display text-2xl font-black text-espresso-900 uppercase">
              More From This Category
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
