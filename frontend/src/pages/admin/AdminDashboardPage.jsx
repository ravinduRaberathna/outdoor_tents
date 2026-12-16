import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  FolderTree,
  CheckCircle2,
  ShoppingBag,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import api from '../../api/client';
import { useSite } from '../../context/SiteContext';
import { formatPrice } from '../../utils/whatsapp';

export default function AdminDashboardPage() {
  const { settings, categories, refreshSite } = useSite();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  async function loadDashboard() {
    setLoading(true);
    try {
      const [prodRes, ordRes] = await Promise.all([
        api.get('/products?limit=100'),
        api.get('/orders'),
      ]);
      setProducts(prodRes.data?.items || []);
      setOrders(Array.isArray(ordRes.data) ? ordRes.data : []);
    } catch {
      setProducts([]);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function handleSeedSample() {
    setSeeding(true);
    try {
      await api.post('/settings/seed-sample');
      await Promise.all([loadDashboard(), refreshSite()]);
    } finally {
      setSeeding(false);
    }
  }

  const inStockCount = products.filter((p) => p.inStock).length;
  const pendingOrders = orders.filter((o) => o.status === 'pending').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-stone-900">
            Dashboard Overview
          </h1>
          <p className="text-sm text-stone-600">
            Manage {settings.brandName} catalog, pricing, demo videos, and WhatsApp settings.
          </p>
        </div>
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-2 rounded-xl bg-forest-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-forest-800"
        >
          Manage Products <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {!loading && products.length === 0 && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6">
          <h2 className="font-display text-lg font-bold text-amber-950">
            Your catalog is currently empty
          </h2>
          <p className="mt-1 text-sm text-amber-900">
            Load ready-made sample SPARK AIR categories &amp; products (Air Tents, Air Sofas,
            Mattresses &amp; Pumps) with one click to preview your storefront right away.
          </p>
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeedSample}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-forest-900 hover:bg-amber-400 disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            {seeding ? 'Loading Sample Catalog...' : 'Load Sample SPARK AIR Catalog'}
          </button>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Products', value: products.length, icon: Package, color: 'bg-forest-900 text-amber-400' },
          { label: 'In Stock', value: inStockCount, icon: CheckCircle2, color: 'bg-emerald-600 text-white' },
          { label: 'Pending Orders', value: pendingOrders, icon: ShoppingBag, color: 'bg-blaze-500 text-white' },
          { label: 'Categories', value: categories.length, icon: FolderTree, color: 'bg-amber-500 text-forest-900' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="flex items-center gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
            >
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}>
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-stone-500 uppercase">{stat.label}</p>
                <p className="font-display text-2xl font-extrabold text-stone-900">
                  {loading ? '—' : stat.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Products */}
      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <h2 className="font-display text-base font-bold text-stone-900">Recent Products</h2>
          <Link to="/admin/products" className="text-xs font-semibold text-forest-800 hover:underline">
            View All
          </Link>
        </div>
        <div className="divide-y divide-stone-100">
          {products.slice(0, 6).map((item) => (
            <div key={item._id} className="flex items-center justify-between gap-4 px-5 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src={
                    item.images?.[0]?.url ||
                    'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=200&q=60'
                  }
                  alt=""
                  className="h-11 w-14 shrink-0 rounded-lg object-cover bg-stone-100"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-stone-900">{item.name}</p>
                  <p className="text-xs text-stone-500">
                    {item.category?.name || 'Uncategorized'} •{' '}
                    <span className={item.inStock ? 'text-emerald-600' : 'text-rose-600'}>
                      {item.inStock ? 'In Stock' : 'Out of Stock'}
                    </span>
                  </p>
                </div>
              </div>
              <span className="font-display text-sm font-extrabold text-forest-900">
                {formatPrice(item.price, settings.currencySymbol)}
              </span>
            </div>
          ))}
          {!loading && products.length === 0 && (
            <div className="p-6 text-center text-sm text-stone-500">No products added yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}
