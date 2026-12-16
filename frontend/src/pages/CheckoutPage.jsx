import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Copy,
  Check,
  Upload,
  Loader2,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useSite } from '../context/SiteContext';
import { uploadSlipToCloudinary } from '../utils/cloudinaryUpload';
import { buildOrderWhatsAppUrl, formatPrice } from '../utils/whatsapp';
import WhatsAppIcon from '../components/WhatsAppIcon';

export default function CheckoutPage() {
  const { user, checkingAuth } = useAuth();
  const { items, cartTotal, removeFromCart, updateQuantity, clearCart } = useCart();
  const { settings } = useSite();
  const currency = settings.currencySymbol || '$';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [notes, setNotes] = useState('');

  const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
  const [slip, setSlip] = useState(null);
  const [slipUrlInput, setSlipUrlInput] = useState('');
  const [uploadingSlip, setUploadingSlip] = useState(false);
  const [slipProgress, setSlipProgress] = useState(0);
  const [cloudinaryReady, setCloudinaryReady] = useState(true);
  const [copiedAcc, setCopiedAcc] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    if (user) {
      setName((v) => v || user.name || '');
      setPhone((v) => v || user.phone || '');
      setEmail((v) => v || user.email || '');
      setAddress((v) => v || user.address || '');
      setCity((v) => v || user.city || '');
      setCountry((v) => v || user.country || '');
    }
  }, [user]);

  useEffect(() => {
    api
      .get('/upload/public-status')
      .then((res) => setCloudinaryReady(Boolean(res.data?.cloudinaryConfigured)))
      .catch(() => setCloudinaryReady(false));
  }, []);

  async function handleSlipFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploadingSlip(true);
    setSlipProgress(0);
    try {
      const uploaded = await uploadSlipToCloudinary(file, setSlipProgress);
      setSlip(uploaded);
      setSlipUrlInput(uploaded.url);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          'Could not upload payment slip. You can paste an image URL or choose "Send Slip via WhatsApp".'
      );
    } finally {
      setUploadingSlip(false);
      e.target.value = '';
    }
  }

  function copyAccountNumber() {
    if (!settings.bankAccountNumber) return;
    navigator.clipboard?.writeText(settings.bankAccountNumber);
    setCopiedAcc(true);
    setTimeout(() => setCopiedAcc(false), 2000);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const finalSlipUrl = slip?.url || slipUrlInput.trim();
    if (paymentMethod === 'bank_transfer' && !finalSlipUrl) {
      setError(
        'Please upload your bank transfer slip photo, or select "Send Slip Later on WhatsApp".'
      );
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customer: { name, phone, email, address, city, country, notes },
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        paymentMethod,
        paymentSlip: finalSlipUrl
          ? {
              url: finalSlipUrl,
              publicId: slip?.url === finalSlipUrl ? slip.publicId : '',
            }
          : null,
      };

      const res = await api.post('/orders', payload);
      setPlacedOrder(res.data);
      clearCart();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  // Order Success View
  if (placedOrder) {
    const orderWaUrl = buildOrderWhatsAppUrl({
      whatsappNumber: settings.whatsappNumber,
      brandName: settings.brandName,
      currencySymbol: currency,
      order: placedOrder,
    });

    return (
      <div className="bg-sand-100 py-14">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <div className="rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-9 w-9" />
            </div>

            <span className="mt-4 inline-block font-script text-3xl font-bold text-blaze-500">
              Thank You!
            </span>
            <h1 className="font-display text-2xl font-black text-espresso-900 uppercase sm:text-3xl">
              Order Placed Successfully
            </h1>
            <p className="mt-2 text-sm text-stone-600">
              Save your Order ID below to track verification and delivery status anytime (no login
              needed).
            </p>

            <div className="mt-6 rounded-2xl border border-stone-200 bg-sand-50 p-5">
              <p className="text-xs font-bold tracking-wider text-stone-500 uppercase">Order ID</p>
              <p className="mt-1 font-display text-3xl font-black text-espresso-900">
                {placedOrder.orderNumber}
              </p>
              <p className="mt-1 text-sm font-bold text-stone-700">
                Total: {formatPrice(placedOrder.totalAmount, currency)}
              </p>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <a
                href={orderWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#25D366] px-6 py-3.5 text-xs font-extrabold tracking-wider text-white uppercase shadow-md transition hover:bg-[#1ebe5d]"
              >
                <WhatsAppIcon className="h-4 w-4" variant="mono" />
                Send Order ID on WhatsApp
              </a>
              <Link
                to="/my-orders"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-espresso-900 px-6 py-3.5 text-xs font-extrabold tracking-wider text-espresso-900 uppercase transition hover:bg-espresso-900 hover:text-white"
              >
                View My Orders
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (checkingAuth) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-sand-100">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-espresso-900 border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login?redirect=/checkout" replace />;
  }

  // Empty Cart View
  if (items.length === 0) {
    return (
      <div className="bg-sand-100 py-20">
        <div className="mx-auto max-w-xl px-4 text-center">
          <ShoppingBag className="mx-auto h-14 w-14 text-stone-300" />
          <h1 className="mt-4 font-display text-2xl font-black text-espresso-900 uppercase">
            Your Cart is Empty
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Add inflatable air tents or outdoor gear to your cart before checking out.
          </p>
          <Link
            to="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-md bg-espresso-900 px-6 py-3 text-xs font-extrabold tracking-wider text-white uppercase"
          >
            Browse Catalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-sand-100 py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-stone-600 uppercase hover:text-blaze-500"
        >
          <ArrowLeft className="h-4 w-4" />
          Continue Shopping
        </Link>

        <div className="mt-4">
          <span className="font-script text-3xl font-bold text-blaze-500">Secure Checkout</span>
          <h1 className="font-display text-3xl font-black text-espresso-900 uppercase">
            Complete Your Order
          </h1>
          <p className="mt-1 text-xs text-stone-600 sm:text-sm">
            Confirm your shipping details and upload your payment slip to place your order.
          </p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Left Form */}
          <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-7">
            {/* Customer Details */}
            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
              <h2 className="font-display text-base font-black text-espresso-900 uppercase">
                1. Delivery Information
              </h2>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-stone-700 uppercase">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Alex Morgan"
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-sand-50 px-3.5 py-2.5 text-sm outline-none focus:border-espresso-900 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 555 234 5678"
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-sand-50 px-3.5 py-2.5 text-sm outline-none focus:border-espresso-900 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-sand-50 px-3.5 py-2.5 text-sm outline-none focus:border-espresso-900 focus:bg-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-stone-700 uppercase">
                    Shipping Address *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street address, Apt / Suite, Postal Code"
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-sand-50 px-3.5 py-2.5 text-sm outline-none focus:border-espresso-900 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase">
                    City / State
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g., Austin, TX"
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-sand-50 px-3.5 py-2.5 text-sm outline-none focus:border-espresso-900 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase">
                    Country *
                  </label>
                  <input
                    type="text"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="e.g., United States / UK / Australia"
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-sand-50 px-3.5 py-2.5 text-sm outline-none focus:border-espresso-900 focus:bg-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-stone-700 uppercase">
                    Order Notes (Optional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Preferred shipping instructions, color..."
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-sand-50 px-3.5 py-2.5 text-sm outline-none focus:border-espresso-900 focus:bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method & Slip Upload */}
            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
              <h2 className="font-display text-base font-black text-espresso-900 uppercase">
                2. Payment &amp; Slip Upload
              </h2>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {[
                  {
                    id: 'bank_transfer',
                    label: 'Bank Transfer',
                    sub: 'Upload slip now',
                    icon: Building2,
                  },
                  {
                    id: 'whatsapp_later',
                    label: 'Send via WhatsApp',
                    sub: 'Order now, pay/slip later',
                    icon: WhatsAppIcon,
                  },
                  {
                    id: 'cod',
                    label: 'Cash on Delivery',
                    sub: 'Pay when delivered',
                    icon: Truck,
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`flex flex-col items-start rounded-xl border-2 p-3.5 text-left transition ${
                        active
                          ? 'border-blaze-500 bg-blaze-500/5'
                          : 'border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      <Icon
                        className={`h-5 w-5 ${
                          active ? 'text-blaze-500' : 'text-stone-500'
                        }`}
                      />
                      <span className="mt-2 text-xs font-extrabold text-espresso-900 uppercase">
                        {opt.label}
                      </span>
                      <span className="mt-0.5 text-[11px] text-stone-500">{opt.sub}</span>
                    </button>
                  );
                })}
              </div>

              {paymentMethod === 'bank_transfer' && (
                <div className="mt-5 space-y-4">
                  {/* Owner Bank Account Details */}
                  <div className="rounded-2xl border border-stone-200 bg-sand-50 p-4">
                    <p className="text-[11px] font-extrabold tracking-wider text-blaze-500 uppercase">
                      Bank Transfer Details
                    </p>
                    <dl className="mt-2.5 grid gap-1.5 text-xs sm:grid-cols-2">
                      <div>
                        <dt className="text-stone-500">Bank Name</dt>
                        <dd className="font-bold text-espresso-900">{settings.bankName}</dd>
                      </div>
                      <div>
                        <dt className="text-stone-500">SWIFT / Routing / Branch</dt>
                        <dd className="font-bold text-espresso-900">{settings.bankBranch}</dd>
                      </div>
                      <div>
                        <dt className="text-stone-500">Account Name</dt>
                        <dd className="font-bold text-espresso-900">{settings.bankAccountName}</dd>
                      </div>
                      <div>
                        <dt className="text-stone-500">Account Number</dt>
                        <dd className="flex items-center gap-2 font-mono text-sm font-extrabold text-espresso-900">
                          {settings.bankAccountNumber}
                          <button
                            type="button"
                            onClick={copyAccountNumber}
                            className="inline-flex items-center gap-1 rounded border border-stone-300 bg-white px-2 py-0.5 font-sans text-[10px] font-bold text-stone-700 hover:bg-stone-100"
                          >
                            {copiedAcc ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-600" /> Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" /> Copy
                              </>
                            )}
                          </button>
                        </dd>
                      </div>
                    </dl>
                    {settings.bankInstructions && (
                      <p className="mt-3 border-t border-stone-200 pt-2.5 text-[11px] text-stone-600">
                        {settings.bankInstructions}
                      </p>
                    )}
                  </div>

                  {/* Slip Upload Box */}
                  <div className="rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50/70 p-5 text-center">
                    {slip?.url || slipUrlInput ? (
                      <div className="relative mx-auto max-w-xs">
                        <img
                          src={slip?.url || slipUrlInput}
                          alt="Uploaded payment slip"
                          className="mx-auto max-h-56 rounded-xl border border-stone-200 object-contain bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setSlip(null);
                            setSlipUrlInput('');
                          }}
                          className="mt-3 inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
                        >
                          <X className="h-3.5 w-3.5" />
                          Remove Slip
                        </button>
                      </div>
                    ) : (
                      <>
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-espresso-900 px-5 py-3 text-xs font-extrabold tracking-wider text-white uppercase shadow-xs transition hover:bg-espresso-800">
                          {uploadingSlip ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Uploading Slip {slipProgress}%
                            </>
                          ) : (
                            <>
                              <Upload className="h-4 w-4" />
                              Upload Payment Slip Photo
                            </>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            disabled={uploadingSlip}
                            onChange={handleSlipFile}
                            className="hidden"
                          />
                        </label>
                        <p className="mt-2 text-xs text-stone-500">
                          JPG, PNG or WEBP screenshot of your bank transfer receipt (max 5 MB)
                        </p>

                        {!cloudinaryReady && (
                          <div className="mt-4 text-left">
                            <input
                              type="text"
                              value={slipUrlInput}
                              onChange={(e) => setSlipUrlInput(e.target.value)}
                              placeholder="Or paste slip image URL (if cloud upload isn't configured)"
                              className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs outline-none"
                            />
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || uploadingSlip}
              className="w-full rounded-xl bg-blaze-500 py-4 text-sm font-extrabold tracking-wider text-white uppercase shadow-lg transition hover:bg-blaze-600 disabled:opacity-60"
            >
              {submitting
                ? 'Placing Order...'
                : `Place Order (${formatPrice(cartTotal, currency)})`}
            </button>
          </form>

          {/* Right Order Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
              <h2 className="font-display text-base font-black text-espresso-900 uppercase">
                Order Summary ({items.length})
              </h2>

              <div className="mt-4 divide-y divide-stone-100">
                {items.map((item) => (
                  <div key={item.productId} className="flex items-center gap-3 py-3.5">
                    <img
                      src={
                        item.imageUrl ||
                        'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=160&q=60'
                      }
                      alt={item.name}
                      className="h-16 w-16 shrink-0 rounded-xl object-cover bg-stone-100"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-xs font-extrabold text-espresso-900 uppercase">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-xs text-stone-500">
                        {formatPrice(item.price, currency)} each
                      </p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          max={99}
                          value={item.quantity}
                          onChange={(e) => updateQuantity(item.productId, e.target.value)}
                          className="w-14 rounded-lg border border-stone-200 px-2 py-1 text-xs font-bold"
                        />
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId)}
                          className="text-stone-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <span className="font-display text-sm font-black text-espresso-900">
                      {formatPrice(item.price * item.quantity, currency)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 border-t border-stone-200 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wider text-stone-500 uppercase">
                    Total Amount
                  </span>
                  <span className="font-display text-2xl font-black text-espresso-900">
                    {formatPrice(cartTotal, currency)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
