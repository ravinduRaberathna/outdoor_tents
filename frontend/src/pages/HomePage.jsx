import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Flag,
  Play,
} from 'lucide-react';
import api from '../api/client';
import { useSite } from '../context/SiteContext';
import { buildWhatsAppUrl, formatPrice } from '../utils/whatsapp';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';
import WhatsAppIcon from '../components/WhatsAppIcon';

export default function HomePage() {
  const { settings } = useSite();
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trendingOffset, setTrendingOffset] = useState(0);
  const [gearTab, setGearTab] = useState('ALL');

  useEffect(() => {
    let active = true;
    async function loadProducts() {
      try {
        const res = await api.get('/products?limit=40');
        if (active) setAllProducts(res.data?.items || []);
      } catch {
        if (active) setAllProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProducts();
    return () => {
      active = false;
    };
  }, []);

  const whatsappUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    brandName: settings.brandName,
    currencySymbol: settings.currencySymbol,
  });

  // Trending / Best Air Tents slice (4 cards at a time)
  const featuredPool = allProducts.filter((p) => p.isFeatured);
  const trendingSource = featuredPool.length > 0 ? featuredPool : allProducts;
  const maxOffset = Math.max(0, trendingSource.length - 4);
  const trendingItems = trendingSource.slice(trendingOffset, trendingOffset + 4);

  // Camping & Glamping Gears filtered by pill tab
  const filteredGear = allProducts
    .filter((p) => {
      if (gearTab === 'FEATURED') return p.isFeatured;
      if (gearTab === 'IN STOCK') return p.inStock;
      if (gearTab === 'REELS') return Boolean(p.video?.url);
      return true;
    })
    .slice(0, 8);

  const videoProducts = allProducts.filter((p) => Boolean(p.video?.url)).slice(0, 3);
  const heroVideoSrc =
    settings.heroVideoUrl === 'none'
      ? ''
      : settings.heroVideoUrl?.trim() || '/videos/spark_air_hero.mp4';

  return (
    <div className="overflow-x-hidden">
      {/* 1. HERO SECTION (Full-Width Rounded Video Banner on Warm Canvas) */}
      <section className="bg-[#F7F5F0] pt-4 pb-8">
        <div className="w-full px-3 sm:px-5 lg:px-6">
          <div className="relative flex min-h-[450px] w-full flex-col justify-between overflow-hidden rounded-3xl bg-[#1E3A2F] p-7 text-white shadow-lg sm:min-h-[540px] sm:p-12 lg:min-h-[600px] lg:px-16 lg:py-14">
            {heroVideoSrc ? (
              <video
                key={heroVideoSrc}
                src={heroVideoSrc}
                poster={settings.heroImageUrl}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            ) : (
              <img
                src={settings.heroImageUrl}
                alt={settings.brandName}
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-black/15" />

            <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between">
              <div className="animate-hero-in max-w-xl pt-4">
                <h1 className="font-display text-4xl leading-[0.98] font-black tracking-tight uppercase sm:text-5xl lg:text-6xl">
                  {settings.heroTitle || 'ADVENTURE BEGINS WITH RIGHT AIR TENT'}
                </h1>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    to="/products"
                    className="inline-flex items-center gap-2 rounded-md bg-[#D96B43] px-5 py-2.5 text-xs font-extrabold tracking-wider text-white uppercase shadow-sm transition hover:bg-[#C25A34]"
                  >
                    Explore All
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-md bg-[#25D366] px-5 py-2.5 text-xs font-extrabold tracking-wider text-white uppercase shadow-sm transition hover:bg-[#1ebe5d]"
                  >
                    <WhatsAppIcon className="h-4 w-4" variant="mono" />
                    WhatsApp Owner
                  </a>
                </div>
              </div>

              <p className="animate-hero-in-delay mt-10 max-w-md text-xs leading-relaxed text-stone-200 sm:text-sm">
                {settings.heroSubtitle}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. BEST AIR TENTS FOR YOU - Trending (Warm Sand Section) */}
      <section className="bg-sand-100 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 className="font-display text-3xl leading-[0.95] font-black tracking-tight text-espresso-900 uppercase sm:text-4xl">
                  Best Air Tents
                  <span className="block">
                    For You{' '}
                    <span className="font-script text-4xl font-bold text-blaze-500 lowercase sm:text-5xl">
                      Trending
                    </span>
                  </span>
                </h2>
              </div>

              <p className="max-w-xs text-xs leading-relaxed text-stone-600">
                Adventure-ready inflatable tents and outdoor living gear to fuel your next glamping
                trip!
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous products"
                  disabled={trendingOffset === 0}
                  onClick={() => setTrendingOffset((o) => Math.max(0, o - 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-300 bg-white text-espresso-900 transition hover:bg-espresso-900 hover:text-white disabled:opacity-35"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next products"
                  disabled={trendingOffset >= maxOffset}
                  onClick={() => setTrendingOffset((o) => Math.min(maxOffset, o + 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-300 bg-white text-espresso-900 transition hover:bg-espresso-900 hover:text-white disabled:opacity-35"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </Reveal>

          {loading ? (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="aspect-[4/4.5] animate-pulse rounded-2xl bg-white" />
              ))}
            </div>
          ) : trendingItems.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-600">
              No products added yet. Sign in to the{' '}
              <Link to="/admin" className="font-bold text-blaze-500 underline">
                Admin Panel
              </Link>{' '}
              to add products or load the sample KovaAir catalog.
            </div>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {trendingItems.map((product, idx) => (
                <Reveal key={product._id} delay={idx * 90}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. EDITORIAL STATEMENT: DESIGNED FOR TOUGH CLIMATES + GIANT ELEVATE CAMPING */}
      <section className="relative bg-white pt-16 pb-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Dotted Trail + Tilted Adventure Photo */}
            <Reveal direction="right" className="relative flex flex-col items-center lg:col-span-6">
              <div className="mb-3 flex w-full items-center justify-between px-4">
                <div className="flex items-center gap-2">
                  <Flag className="h-5 w-5 fill-blaze-500 text-blaze-500" />
                  <span className="border-b-2 border-dotted border-stone-300 px-8 text-[11px] font-medium text-stone-500">
                    5-min air setup
                  </span>
                </div>
                <span className="font-script text-3xl font-bold text-blaze-500">Adventures</span>
              </div>

              <div className="relative w-64 rotate-2 overflow-hidden rounded-2xl border-4 border-white bg-stone-100 shadow-xl transition duration-500 hover:rotate-0 sm:w-72">
                <img
                  src="https://images.unsplash.com/photo-1537905569824-f89f14cceb68?auto=format&fit=crop&w=800&q=80"
                  alt="KovaAir camping adventure"
                  className="aspect-square w-full object-cover"
                />
              </div>

              <p className="mt-6 max-w-xs text-center text-xs font-medium text-stone-500">
                Inflatable Air-Beam Gear <br />
                That&apos;s Engineered To Perform
              </p>
            </Reveal>

            {/* Right Bold Headline */}
            <Reveal direction="left" delay={120} className="lg:col-span-6">
              <h2 className="font-display text-4xl leading-[0.95] font-black tracking-tight text-[#1E3A2F] uppercase sm:text-5xl">
                Built <br />
                For <span className="text-[#5C6660]/70">Every</span> <br />
                Weather
              </h2>
              <p className="mt-4 max-w-md text-xs leading-relaxed text-stone-600 sm:text-sm">
                Reinforced 16cm TPU air columns and waterproof 3000mm+ Oxford canvas withstand
                coastal winds and tropical rain without heavy metal poles.
              </p>
              <Link
                to="/products?category=inflatable-air-tents"
                className="mt-6 inline-flex items-center gap-2 rounded-md bg-espresso-900 px-5 py-3 text-xs font-extrabold tracking-wider text-white uppercase transition hover:bg-espresso-800"
              >
                Explore Air Tents
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Reveal>
          </div>

          {/* Giant Overlapping Statement */}
          <Reveal direction="scale" delay={100} className="mt-14 select-none">
            <div className="font-display text-5xl leading-[0.88] font-black tracking-tighter uppercase sm:text-7xl lg:text-[7.5rem]">
              <span className="block text-[#1E3A2F]">INFLATE —</span>
              <span className="block text-right text-[#D96B43]">EXPLORE</span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. CAMPING & GLAMPING GEARS (Warm Sand + Interactive Filter Pills) */}
      <section className="bg-sand-100 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2 className="font-display text-3xl leading-[0.95] font-black tracking-tight text-espresso-900 uppercase sm:text-4xl">
                  Camping &amp; <br />
                  Glamping Gears
                </h2>
              </div>

              <p className="max-w-xs text-xs leading-relaxed text-stone-600">
                Browse air tents, inflatable sofas, drop-stitch air beds, and pumps — order directly
                via WhatsApp.
              </p>

              <div className="flex flex-wrap gap-2">
                {['ALL', 'FEATURED', 'IN STOCK', 'REELS'].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setGearTab(tab)}
                    className={`rounded-full px-4 py-1.5 text-[11px] font-extrabold tracking-wider uppercase transition ${
                      gearTab === tab
                        ? 'bg-espresso-900 text-white'
                        : 'border border-stone-300 bg-white text-espresso-900 hover:bg-stone-100'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </Reveal>

          {filteredGear.length === 0 && !loading ? (
            <div className="mt-8 rounded-2xl bg-white p-8 text-center text-sm text-stone-500">
              No products in this filter yet.
            </div>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {filteredGear.map((product, idx) => (
                <Reveal key={product._id} delay={(idx % 4) * 80}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          )}

          <Reveal delay={120} className="mt-10 text-center">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-md border border-espresso-900 px-6 py-3 text-xs font-extrabold tracking-wider text-espresso-900 uppercase transition hover:bg-espresso-900 hover:text-white"
            >
              View Full Catalog
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* 5. DUAL SPLIT PROMO CARDS (Soft Sand #EAE4D7 & Deep Pine Green #1E3A2F) */}
      <section className="bg-white py-14">
        <div className="mx-auto grid max-w-7xl gap-5 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          {/* Soft Sand Card */}
          <Reveal direction="right">
            <div className="relative flex min-h-[260px] items-center justify-between overflow-hidden rounded-2xl border border-[#5C6660]/20 bg-[#EAE4D7] p-7 transition duration-300 hover:-translate-y-1 hover:shadow-md sm:p-9">
              <div className="relative z-10 max-w-xs">
                <span className="text-[10px] font-bold tracking-widest text-[#5C6660] uppercase">
                  Inflatable Living
                </span>
                <span className="ml-2 font-script text-2xl font-bold text-[#D96B43]">Glamping</span>
                <h3 className="mt-1 font-display text-2xl leading-tight font-black text-[#1E3A2F] uppercase sm:text-3xl">
                  High-End Air Sofas Built For Comfort
                </h3>
                <Link
                  to="/products?category=inflatable-sofas-couches"
                  className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-[#D96B43] px-4 py-2 text-xs font-extrabold tracking-wider text-white uppercase transition hover:bg-[#C25A34]"
                >
                  Shop Sofas <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <img
                src="https://images.unsplash.com/photo-1517824806704-9040b037703b?auto=format&fit=crop&w=600&q=80"
                alt="Inflatable Sofas"
                className="hidden h-44 w-44 shrink-0 rounded-2xl object-cover shadow-md sm:block"
              />
            </div>
          </Reveal>

          {/* Soft Sand Card 2 */}
          <Reveal direction="left" delay={120}>
            <div className="relative flex min-h-[260px] items-center justify-between overflow-hidden rounded-2xl border border-[#5C6660]/20 bg-[#EAE4D7] p-7 transition duration-300 hover:-translate-y-1 hover:shadow-md sm:p-9">
              <div className="relative z-10 max-w-xs">
                <h3 className="font-display text-2xl leading-tight font-black text-[#1E3A2F] uppercase sm:text-3xl">
                  Air Beds &amp; Pumps
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5C6660]">
                  Drop-stitch heavy-duty mattresses and 12V digital pumps for effortless setup
                  anywhere.
                </p>
                <Link
                  to="/products?category=pumps-accessories"
                  className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-[#1E3A2F] px-4 py-2 text-xs font-extrabold tracking-wider text-white uppercase transition hover:bg-[#294D3E]"
                >
                  Shop Gear <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <img
                src="https://images.unsplash.com/photo-1496545672447-f699b503d270?auto=format&fit=crop&w=600&q=80"
                alt="Air Beds & Pumps"
                className="hidden h-44 w-44 shrink-0 rounded-2xl object-cover shadow-md sm:block"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. PRODUCT VIDEO REELS (if any product has a video uploaded) */}
      {videoProducts.length > 0 && (
        <section className="bg-sand-100 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="flex items-end justify-between gap-4">
                <div>
                  <span className="font-script text-3xl font-bold text-blaze-500">In Action</span>
                  <h2 className="font-display text-3xl font-black text-espresso-900 uppercase">
                    Product Demo Reels
                  </h2>
                </div>
              </div>
            </Reveal>

            <div className="mt-7 grid gap-6 md:grid-cols-3">
              {videoProducts.map((item, idx) => (
                <Reveal key={item._id} delay={idx * 100}>
                  <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
                    <div className="relative aspect-[9/12] bg-black">
                      <video
                        src={item.video.url}
                        controls
                        playsInline
                        preload="metadata"
                        poster={item.images?.[0]?.url}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 p-4">
                      <Link
                        to={`/product/${item.slug || item._id}`}
                        className="inline-flex items-center gap-1.5 truncate font-display text-sm font-extrabold text-espresso-900 uppercase hover:text-blaze-500"
                      >
                        <Play className="h-3.5 w-3.5 shrink-0 fill-blaze-500 text-blaze-500" />
                        {item.name}
                      </Link>
                      <span className="shrink-0 text-xs font-extrabold text-espresso-900">
                        {formatPrice(item.price, settings.currencySymbol)}
                      </span>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. SCENIC "EXPERIENCE" BANNER (Blends seamlessly into Deep Pine Green Footer) */}
      <section className="relative overflow-hidden bg-white pt-16">
        <Reveal className="relative z-20 mx-auto max-w-7xl px-4 pb-2 text-center sm:px-6 lg:px-8">
          <span className="font-script text-3xl font-bold text-[#D96B43] sm:text-4xl">
            {settings.brandName || 'KovaAir'}&apos;s
          </span>
          <h2 className="-mt-1 font-display text-5xl leading-[0.9] font-black tracking-tight text-[#1E3A2F]/20 uppercase select-none sm:text-8xl lg:text-[9.5rem]">
            EXPERIENCE
          </h2>
        </Reveal>

        <div className="relative -mt-8 h-80 w-full overflow-hidden sm:-mt-14 sm:h-[430px]">
          <img
            src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1800&q=80"
            alt="Mountain camping experience"
            className="h-full w-full object-cover object-center"
          />
          {/* Top mist fade so EXPERIENCE blends cleanly above the peaks */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white via-white/60 to-transparent" />
          {/* Bottom deep pine fade so the photo melts seamlessly into the #1E3A2F Footer */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1E3A2F] via-[#1E3A2F]/55 to-transparent" />

          <Reveal
            delay={120}
            className="absolute inset-x-0 bottom-10 z-20 mx-auto flex max-w-3xl flex-col items-center px-4 text-center text-white"
          >
            <p className="text-xs font-medium text-[#F7F5F0] sm:text-sm">
              Ready to order or need pricing &amp; worldwide shipping details?
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3.5 inline-flex items-center gap-2 rounded-md bg-[#25D366] px-6 py-3 text-xs font-extrabold tracking-wider text-white uppercase shadow-lg transition hover:bg-[#1ebe5d]"
            >
              <WhatsAppIcon className="h-4 w-4" variant="mono" />
              Chat With Owner on WhatsApp ({settings.displayPhone || '077 123 4567'})
            </a>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
