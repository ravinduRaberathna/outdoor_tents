import { Link, useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSite } from '../context/SiteContext';
import { formatPrice } from '../utils/whatsapp';

export default function CartDrawer() {
  const { items, cartOpen, setCartOpen, updateQuantity, removeFromCart, cartTotal } = useCart();
  const { settings } = useSite();
  const navigate = useNavigate();
  const currency = settings.currencySymbol || '$';

  if (!cartOpen) return null;

  function goToCheckout() {
    setCartOpen(false);
    navigate('/checkout');
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-blaze-500" />
            <h2 className="font-display text-lg font-black text-espresso-900 uppercase">
              Your Order Cart
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-12 w-12 text-stone-300" />
              <p className="mt-3 font-display text-base font-bold text-espresso-900 uppercase">
                Your cart is empty
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Add air tents or outdoor gear to place a direct order on the site.
              </p>
              <Link
                to="/products"
                onClick={() => setCartOpen(false)}
                className="mt-5 rounded-md bg-espresso-900 px-5 py-2.5 text-xs font-extrabold tracking-wider text-white uppercase"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="flex gap-3.5 rounded-2xl border border-stone-200 bg-sand-50 p-3"
                >
                  <img
                    src={
                      item.imageUrl ||
                      'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=200&q=60'
                    }
                    alt={item.name}
                    className="h-20 w-20 shrink-0 rounded-xl object-cover bg-white"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="line-clamp-2 font-display text-xs font-extrabold text-espresso-900 uppercase hover:text-blaze-500"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId)}
                        className="text-stone-400 hover:text-rose-600"
                        title="Remove"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-stone-200 bg-white">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="p-1.5 text-stone-600 hover:text-espresso-900"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2.5 text-xs font-bold text-espresso-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          className="p-1.5 text-stone-600 hover:text-espresso-900"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="font-display text-sm font-black text-espresso-900">
                        {formatPrice(item.price * item.quantity, currency)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-stone-200 bg-sand-50 p-5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-bold text-stone-600 uppercase">Subtotal</span>
              <span className="font-display text-2xl font-black text-espresso-900">
                {formatPrice(cartTotal, currency)}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-stone-500">
              Sign in or create an account at checkout to upload your payment slip &amp; track orders.
            </p>
            <button
              type="button"
              onClick={goToCheckout}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-blaze-500 py-3.5 text-xs font-extrabold tracking-wider text-white uppercase shadow-md transition hover:bg-blaze-600"
            >
              Checkout &amp; Upload Slip
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
