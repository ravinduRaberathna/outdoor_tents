import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Package,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  LogOut,
  Save,
  ShoppingBag,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useSite } from '../context/SiteContext';
import { buildOrderWhatsAppUrl, formatPrice } from '../utils/whatsapp';
import WhatsAppIcon from '../components/WhatsAppIcon';

const STATUS_BADGE = {
  pending: { label: 'Pending Verification', cls: 'bg-amber-100 text-amber-800', icon: Clock },
  verified: { label: 'Payment Verified', cls: 'bg-sky-100 text-sky-800', icon: CheckCircle2 },
  shipped: { label: 'Shipped', cls: 'bg-indigo-100 text-indigo-800', icon: Truck },
  delivered: { label: 'Delivered', cls: 'bg-emerald-100 text-emerald-800', icon: Package },
  cancelled: { label: 'Cancelled', cls: 'bg-rose-100 text-rose-700', icon: XCircle },
};

export default function MyOrdersPage() {
  const { user, checkingAuth, updateProfile, logout } = useAuth();
  const { settings } = useSite();
  const currency = settings.currencySymbol || '$';

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setPhone(user.phone || '');
    setAddress(user.address || '');
    setCity(user.city || '');
    setCountry(user.country || '');

    api
      .get('/orders/my')
      .then((res) => setOrders(Array.isArray(res.data) ? res.data : []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [user]);

  if (checkingAuth) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-sand-100">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-espresso-900 border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login?redirect=/my-orders" replace />;
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg('');
    try {
      await updateProfile({ name, phone, address, city, country });
      setProfileMsg('Shipping profile saved!');
    } catch {
      setProfileMsg('Could not save profile.');
    } finally {
      setSavingProfile(false);
    }
  }

  return (
    <div className="bg-sand-100 py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-300/70 pb-6">
          <div>
            <span className="font-script text-3xl font-bold text-blaze-500">Customer Account</span>
            <h1 className="font-display text-3xl font-black text-espresso-900 uppercase">
              Welcome, {user.name}
            </h1>
            <p className="text-xs text-stone-600">{user.email}</p>
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-extrabold tracking-wider text-stone-700 uppercase hover:bg-rose-50 hover:text-rose-600"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Orders History */}
          <div className="space-y-4 lg:col-span-8">
            <h2 className="font-display text-lg font-black text-espresso-900 uppercase">
              My Orders ({orders.length})
            </h2>

            {loading ? (
              <div className="h-48 animate-pulse rounded-2xl bg-white" />
            ) : orders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
                <ShoppingBag className="mx-auto h-10 w-10 text-stone-300" />
                <p className="mt-3 font-display text-base font-bold text-espresso-900 uppercase">
                  No orders yet
                </p>
                <p className="mt-1 text-xs text-stone-500">
                  Browse our inflatable air tents and outdoor living gear to place your first order.
                </p>
                <Link
                  to="/products"
                  className="mt-5 inline-flex rounded-md bg-blaze-500 px-5 py-2.5 text-xs font-extrabold tracking-wider text-white uppercase"
                >
                  Shop Now
                </Link>
              </div>
            ) : (
              orders.map((order) => {
                const badge = STATUS_BADGE[order.status] || STATUS_BADGE.pending;
                const Icon = badge.icon;
                const waUrl = buildOrderWhatsAppUrl({
                  whatsappNumber: settings.whatsappNumber,
                  brandName: settings.brandName,
                  currencySymbol: currency,
                  order,
                });

                return (
                  <div
                    key={order._id}
                    className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-3">
                      <div>
                        <span className="font-display text-base font-black text-espresso-900">
                          {order.orderNumber}
                        </span>
                        <span className="ml-3 text-xs text-stone-500">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase ${badge.cls}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {badge.label}
                      </span>
                    </div>

                    <div className="mt-3 divide-y divide-stone-100 text-sm">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between py-2">
                          <span className="font-semibold text-espresso-900">
                            {item.name} × {item.quantity}
                          </span>
                          <span className="font-bold text-stone-700">
                            {formatPrice(item.price * item.quantity, currency)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-3">
                      <span className="font-display text-base font-black text-espresso-900">
                        Total: {formatPrice(order.totalAmount, currency)}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        {order.paymentSlip?.url && (
                          <a
                            href={order.paymentSlip.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-bold text-espresso-900 hover:bg-stone-100"
                          >
                            View Slip
                          </a>
                        )}
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1ebe5d]"
                        >
                          <WhatsAppIcon className="h-3.5 w-3.5" variant="mono" />
                          WhatsApp Support
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Saved Shipping Profile */}
          <form
            onSubmit={handleSaveProfile}
            className="h-fit space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs lg:col-span-4"
          >
            <h2 className="font-display text-base font-black text-espresso-900 uppercase">
              Saved Shipping Details
            </h2>
            {profileMsg && (
              <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
                {profileMsg}
              </p>
            )}
            <div>
              <label className="block text-[11px] font-bold text-stone-600 uppercase">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-200 bg-sand-50 px-3 py-2 text-sm outline-none focus:border-espresso-900 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-stone-600 uppercase">
                Phone / WhatsApp
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-200 bg-sand-50 px-3 py-2 text-sm outline-none focus:border-espresso-900 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-stone-600 uppercase">
                Shipping Address
              </label>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-200 bg-sand-50 px-3 py-2 text-sm outline-none focus:border-espresso-900 focus:bg-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-stone-600 uppercase">
                  City / State
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-200 bg-sand-50 px-3 py-2 text-sm outline-none focus:border-espresso-900 focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-600 uppercase">
                  Country
                </label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-200 bg-sand-50 px-3 py-2 text-sm outline-none focus:border-espresso-900 focus:bg-white"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-espresso-900 py-2.5 text-xs font-extrabold tracking-wider text-white uppercase hover:bg-espresso-800 disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
