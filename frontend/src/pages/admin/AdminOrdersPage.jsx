import { useEffect, useState } from 'react';
import {
  Search,
  Eye,
  Trash2,
  X,
  CheckCircle2,
  Clock,
  Truck,
  Package,
  XCircle,
  ExternalLink,
} from 'lucide-react';
import api from '../../api/client';
import { useSite } from '../../context/SiteContext';
import { formatPrice, normalizeWhatsAppNumber } from '../../utils/whatsapp';
import WhatsAppIcon from '../../components/WhatsAppIcon';

const STATUS_META = {
  pending: { label: 'Pending', badge: 'bg-amber-100 text-amber-800', icon: Clock },
  verified: { label: 'Payment Verified', badge: 'bg-sky-100 text-sky-800', icon: CheckCircle2 },
  shipped: { label: 'Shipped', badge: 'bg-indigo-100 text-indigo-800', icon: Truck },
  delivered: { label: 'Delivered', badge: 'bg-emerald-100 text-emerald-800', icon: Package },
  cancelled: { label: 'Cancelled', badge: 'bg-rose-100 text-rose-700', icon: XCircle },
};

export default function AdminOrdersPage() {
  const { settings } = useSite();
  const currency = settings.currencySymbol || '$';

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [adminNote, setAdminNote] = useState('');
  const [savingId, setSavingId] = useState('');

  async function loadOrders() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      const res = await api.get(`/orders?${params.toString()}`);
      setOrders(Array.isArray(res.data) ? res.data : []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  function openModal(order) {
    setSelectedOrder(order);
    setAdminNote(order.adminNote || '');
  }

  async function updateOrderStatus(orderId, status, noteVal = undefined) {
    setSavingId(orderId);
    try {
      const payload = { status };
      if (noteVal !== undefined) payload.adminNote = noteVal;
      const res = await api.put(`/orders/${orderId}`, payload);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? res.data : o)));
      if (selectedOrder?._id === orderId) {
        setSelectedOrder(res.data);
      }
    } finally {
      setSavingId('');
    }
  }

  async function handleDelete(order) {
    if (!window.confirm(`Delete order ${order.orderNumber}?`)) return;
    await api.delete(`/orders/${order._id}`);
    setOrders((prev) => prev.filter((o) => o._id !== order._id));
    if (selectedOrder?._id === order._id) setSelectedOrder(null);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-stone-900">
          Customer Orders &amp; Payment Slips
        </h1>
        <p className="text-sm text-stone-600">
          Review bank transfer slips, verify payments, and update delivery statuses.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {['all', 'pending', 'verified', 'shipped', 'delivered', 'cancelled'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold uppercase transition ${
                statusFilter === s
                  ? 'bg-forest-900 text-white'
                  : 'border border-stone-200 bg-white text-stone-700 hover:bg-stone-100'
              }`}
            >
              {s === 'all' ? 'All Orders' : STATUS_META[s].label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadOrders();
          }}
          className="relative w-full sm:w-72"
        >
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Order ID, name or phone..."
            className="w-full rounded-xl border border-stone-200 bg-white py-2 pr-4 pl-9 text-sm outline-none focus:border-forest-700"
          />
        </form>
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold text-stone-600 uppercase">
            <tr>
              <th className="px-4 py-3.5">Order ID</th>
              <th className="px-4 py-3.5">Customer</th>
              <th className="px-4 py-3.5">Payment / Slip</th>
              <th className="px-4 py-3.5">Total</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-stone-500">
                  Loading orders...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-stone-500">
                  No orders found yet.
                </td>
              </tr>
            ) : (
              orders.map((order) => {
                const meta = STATUS_META[order.status] || STATUS_META.pending;
                return (
                  <tr key={order._id} className="hover:bg-stone-50/70">
                    <td className="px-4 py-3">
                      <p className="font-display font-extrabold text-stone-900">
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-stone-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-stone-900">{order.customer?.name}</p>
                      <p className="text-xs text-stone-500">{order.customer?.phone}</p>
                    </td>
                    <td className="px-4 py-3">
                      {order.paymentSlip?.url ? (
                        <button
                          type="button"
                          onClick={() => openModal(order)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View Slip
                        </button>
                      ) : (
                        <span className="text-xs font-semibold text-stone-500">
                          {order.paymentMethod === 'cod'
                            ? 'Cash on Delivery'
                            : 'WhatsApp Later'}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-display font-extrabold text-forest-900">
                      {formatPrice(order.totalAmount, currency)}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={order.status}
                        disabled={savingId === order._id}
                        onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                        className={`rounded-full px-3 py-1 text-xs font-bold outline-none ${meta.badge}`}
                      >
                        {Object.entries(STATUS_META).map(([key, val]) => (
                          <option key={key} value={key}>
                            {val.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openModal(order)}
                          className="rounded-lg border border-stone-200 p-2 text-stone-600 hover:bg-stone-100"
                          title="Inspect Order & Slip"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(order)}
                          className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                          title="Delete Order"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Order & Slip Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
              <div>
                <h2 className="font-display text-lg font-extrabold text-stone-900">
                  Order {selectedOrder.orderNumber}
                </h2>
                <p className="text-xs text-stone-500">
                  {new Date(selectedOrder.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              {/* Customer Info */}
              <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-stone-900">{selectedOrder.customer?.name}</p>
                    <p className="text-xs text-stone-600">{selectedOrder.customer?.phone}</p>
                    {selectedOrder.customer?.email && (
                      <p className="text-xs text-stone-500">{selectedOrder.customer.email}</p>
                    )}
                    <p className="mt-2 text-xs text-stone-700">
                      {selectedOrder.customer?.address}
                      {selectedOrder.customer?.city ? `, ${selectedOrder.customer.city}` : ''}
                      {selectedOrder.customer?.country ? `, ${selectedOrder.customer.country}` : ''}
                    </p>
                    {selectedOrder.customer?.notes && (
                      <p className="mt-1 text-xs italic text-stone-500">
                        Note: {selectedOrder.customer.notes}
                      </p>
                    )}
                  </div>

                  <a
                    href={`https://wa.me/${normalizeWhatsAppNumber(
                      selectedOrder.customer?.phone
                    )}?text=${encodeURIComponent(
                      `Hello ${selectedOrder.customer?.name}, regarding your ${settings.brandName || 'KovaAir'} order ${selectedOrder.orderNumber}...`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1ebe5d]"
                  >
                    <WhatsAppIcon className="h-4 w-4" variant="mono" />
                    WhatsApp Customer
                  </a>
                </div>
              </div>

              {/* Items */}
              <div>
                <h3 className="text-xs font-bold text-stone-500 uppercase">Ordered Items</h3>
                <div className="mt-2 divide-y divide-stone-100 rounded-2xl border border-stone-200">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between px-4 py-3 text-sm">
                      <span className="font-semibold text-stone-900">
                        {item.name} × {item.quantity}
                      </span>
                      <span className="font-bold text-forest-900">
                        {formatPrice(item.price * item.quantity, currency)}
                      </span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between bg-stone-50 px-4 py-3 font-display text-base font-extrabold text-forest-900">
                    <span>Total</span>
                    <span>{formatPrice(selectedOrder.totalAmount, currency)}</span>
                  </div>
                </div>
              </div>

              {/* Payment Slip Image */}
              {selectedOrder.paymentSlip?.url && (
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-stone-500 uppercase">
                      Uploaded Payment Slip
                    </h3>
                    <a
                      href={selectedOrder.paymentSlip.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-forest-800 hover:underline"
                    >
                      Open Full Image <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <img
                    src={selectedOrder.paymentSlip.url}
                    alt="Customer payment slip"
                    className="mt-2 max-h-80 w-full rounded-2xl border border-stone-200 bg-stone-950 object-contain"
                  />
                </div>
              )}

              {/* Status & Admin Note */}
              <div className="space-y-3 rounded-2xl border border-stone-200 p-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-stone-600 uppercase">
                      Order Status
                    </label>
                    <select
                      value={selectedOrder.status}
                      onChange={(e) =>
                        updateOrderStatus(selectedOrder._id, e.target.value, adminNote)
                      }
                      className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm font-semibold outline-none"
                    >
                      {Object.entries(STATUS_META).map(([key, val]) => (
                        <option key={key} value={key}>
                          {val.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-600 uppercase">
                      Internal Admin Note
                    </label>
                    <input
                      type="text"
                      value={adminNote}
                      onChange={(e) => setAdminNote(e.target.value)}
                      placeholder="Courier tracking #, verification note..."
                      className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  disabled={savingId === selectedOrder._id}
                  onClick={() =>
                    updateOrderStatus(selectedOrder._id, selectedOrder.status, adminNote)
                  }
                  className="rounded-xl bg-forest-900 px-4 py-2 text-xs font-bold text-white hover:bg-forest-800"
                >
                  Save Note &amp; Status
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
