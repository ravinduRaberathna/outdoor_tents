import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import api from '../api/client';
import { useSite } from '../context/SiteContext';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';

export default function CatalogPage() {
  const { categories } = useSite();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const selectedCategory = searchParams.get('category') || 'all';
  const sort = searchParams.get('sort') || 'newest';
  const inStockOnly = searchParams.get('inStock') === 'true';
  const [searchText, setSearchText] = useState(searchParams.get('search') || '');

  useEffect(() => {
    const timer = setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      if (searchText.trim()) {
        next.set('search', searchText.trim());
      } else {
        next.delete('search');
      }
      setSearchParams(next, { replace: true });
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  useEffect(() => {
    let active = true;
    async function fetchProducts() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (selectedCategory && selectedCategory !== 'all') {
          params.set('category', selectedCategory);
        }
        const q = searchParams.get('search');
        if (q) params.set('search', q);
        if (sort) params.set('sort', sort);
        if (inStockOnly) params.set('inStock', 'true');
        params.set('limit', '60');

        const res = await api.get(`/products?${params.toString()}`);
        if (active) setProducts(res.data?.items || []);
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchProducts();
    return () => {
      active = false;
    };
  }, [selectedCategory, sort, inStockOnly, searchParams]);

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === false) {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    setSearchParams(next);
  }

  return (
    <div className="bg-sand-100 py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-stone-300/70 pb-6">
          <span className="font-script text-3xl font-bold text-blaze-500">Explore Gear</span>
          <h1 className="font-display text-3xl font-black tracking-tight text-espresso-900 uppercase sm:text-4xl">
            All Air Tents &amp; Outdoor Products
          </h1>
          <p className="mt-1 text-xs text-stone-600 sm:text-sm">
            Compare models, inspect specs &amp; video reels, and order directly via WhatsApp.
          </p>
        </div>

        {/* Filters Bar */}
        <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search air tents, sofas, mattresses, pumps..."
              className="w-full rounded-xl border border-stone-200 bg-sand-50 py-2.5 pr-4 pl-10 text-sm outline-none focus:border-espresso-900 focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-stone-200 px-3 py-2 text-xs font-bold text-espresso-900 uppercase">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => updateParam('inStock', e.target.checked)}
                className="rounded accent-espresso-900"
              />
              In Stock Only
            </label>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-stone-500" />
              <select
                value={sort}
                onChange={(e) => updateParam('sort', e.target.value)}
                className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-bold text-espresso-900 uppercase outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="featured">Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => updateParam('category', 'all')}
            className={`rounded-full px-4 py-1.5 text-[11px] font-extrabold tracking-wider uppercase transition ${
              selectedCategory === 'all'
                ? 'bg-espresso-900 text-white'
                : 'border border-stone-300 bg-white text-espresso-900 hover:bg-stone-100'
            }`}
          >
            All Gear
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => updateParam('category', cat.slug)}
              className={`rounded-full px-4 py-1.5 text-[11px] font-extrabold tracking-wider uppercase transition ${
                selectedCategory === cat.slug
                  ? 'bg-espresso-900 text-white'
                  : 'border border-stone-300 bg-white text-espresso-900 hover:bg-stone-100'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="aspect-[4/4.5] animate-pulse rounded-2xl bg-white" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
            <p className="font-display text-lg font-extrabold text-espresso-900 uppercase">
              No matching products
            </p>
            <p className="mt-1 text-sm text-stone-500">
              Try clearing your search or selecting another category.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product, idx) => (
              <Reveal key={product._id} delay={(idx % 4) * 70}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
