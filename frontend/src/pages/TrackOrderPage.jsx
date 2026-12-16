import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Package, CheckCircle2, Truck, Clock, XCircle } from 'lucide-react';
import api from '../api/client';
import { useSite } from '../context/SiteContext';
import { formatPrice } from '../utils/whatsapp';

const STATUS_STEPS = [
  { key: 'pending', label: 'Order Received', icon: Clock },
  { key: 'verified', label: 'Payment Verified', icon: CheckCircle2 },
  { key: 'shipped', label: 'Shipped', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: Package },
];

export default function TrackOrderPage() {
  const { settings } = useSite();
  const currency = settings.currencySymbol || '$';
  const [searchParams, setSearchParams] = useSearchParams();

  const [orderNumber, setOrderNumber] = useState(searchParams.get('orderNumber') || '');
  const [phone, setPhone] = useState(searchParams.get('phone') || '');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function lookupOrder(num, ph) {
    if (!num || !ph) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get(
        `/orders/track?orderNumber=${encodeURIComponent(num.trim())}&phone=${encodeURIComponent(
          ph.trim()
        )}`
      );
      setOrder(res.data);
    } catch (err) {
      setOrder(null);
      setError(err.response?.data?.message || 'Order not found.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const num = searchParams.get('orderNumber');
    const ph = searchParams.get('phone');
    if (num && ph) {
      lookupOrder(num, ph);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    setSearchParams({ orderNumber: orderNumber.trim(), phone: phone.trim() }, { replace: true });
    lookupOrder(orderNumber, phone);
  }

  const currentIdx = STATUS_STEPS.findIndex((s) => s.key === order?.status);

  return (
    <div className="bg-sand-100 py-12">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="text-center">
          <span className="font-script text-3xl font-bold text-blaze-500">Order Status</span>
          <h1 className="font-display text-3xl font-black text-espresso-900 uppercase">
            Track Your Order
          </h1>
          <p className="mt-1 text-xs text-stone-600 sm:text-sm">
            Enter your Order ID (e.g., SA-1001) and phone number — no login needed.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-7 grid gap-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:grid-cols-3"
        >
          <input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Order ID (e.g., SA-1001)"
            className="rounded-xl border border-stone-200 bg-sand-50 px-3.5 py-2.5 text-sm uppercase outline-none focus:border-espresso-900 focus:bg-white"
          />
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone Number"
            className="rounded-xl border border-stone-200 bg-sand-50 px-3.5 py-2.5 text-sm outline-none focus:border-espresso-900 focus:bg-white"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-espresso-900 px-5 py-2.5 text-xs font-extrabold tracking-wider text-white uppercase hover:bg-espresso-800 disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            {loading ? 'Checking...' : 'Track Order'}
          </button>
        </form>

        {error && (
          <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-center text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        {order && (
          <div className="mt-7 space-y-6 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-4">
              <div>
                <p className="text-xs font-bold text-stone-400 uppercase">Order ID</p>
                <h2 className="font-display text-2xl font-black text-espresso-900">
                  {order.orderNumber}
                </h2>
              </div>
              <div className="text-right">
                <p className="text-xs text-stone-500">
                  Placed {new Date(order.createdAt).toLocaleDateString()}
                </p>
                <p className="font-display text-lg font-black text-espresso-900">
                  {formatPrice(order.totalAmount, currency)}
                </p>
              </div>
            </div>

            {order.status === 'cancelled' ? (
              <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-700">
                <XCircle className="h-6 w-6 shrink-0" />
                <div>
                  <p className="text-sm font-bold uppercase">Order Cancelled</p>
                  <p className="text-xs">Please contact us on WhatsApp if you have questions.</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {STATUS_STEPS.map((step, idx) => {
                  const Icon = step.icon;
                  const done = idx <= currentIdx;
                  return (
                    <div
                      key={step.key}
                      className={`flex flex-col items-center rounded-2xl border p-3 text-center ${
                        done
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-stone-200 bg-stone-50 text-stone-400'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="mt-1.5 text-[11px] font-extrabold uppercase">
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <div>
              <h3 className="text-xs font-bold tracking-wider text-stone-500 uppercase">Items</h3>
              <div className="mt-2 divide-y divide-stone-100">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between py-2.5 text-sm">
                    <span className="font-semibold text-espresso-900">
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-bold text-stone-700">
                      {formatPrice(item.price * item.quantity, currency)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {order.paymentSlip?.url && (
              <div>
                <h3 className="text-xs font-bold tracking-wider text-stone-500 uppercase">
                  Uploaded Payment Slip
                </h3>
                <img
                  src={order.paymentSlip.url}
                  alt="Payment slip"
                  className="mt-2 max-h-56 rounded-xl border border-stone-200 object-contain"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
