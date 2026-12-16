import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Search, Tent, ShieldCheck, ShoppingBag, User } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon';
import { useSite } from '../context/SiteContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export default function Navbar() {
  const { settings } = useSite();
  const { cartCount, setCartOpen } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const whatsappUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    brandName: settings.brandName,
    currencySymbol: settings.currencySymbol,
  });

  const navLinkClass = ({ isActive }) =>
    `text-xs font-bold tracking-wider uppercase transition-colors ${
      isActive ? 'text-blaze-500' : 'text-espresso-900 hover:text-blaze-500'
    }`;

  function handleSearchSubmit(e) {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products');
  }

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-espresso-900 text-white">
            <Tent className="h-5 w-5" />
          </div>
          <span className="font-display text-lg font-black tracking-tight text-espresso-900 uppercase">
            {settings.brandName || 'SPARK AIR'}
          </span>
        </Link>

        {/* Center Nav Links */}
        <nav className="hidden items-center gap-6 lg:flex">
          <NavLink to="/products?category=inflatable-air-tents" className={navLinkClass}>
            Air Tents
          </NavLink>
          <NavLink to="/products?category=inflatable-sofas-couches" className={navLinkClass}>
            Sofas &amp; Loungers
          </NavLink>
          <NavLink to="/products?category=air-mattresses-beds" className={navLinkClass}>
            Air Beds
          </NavLink>
          <NavLink to="/products?category=pumps-accessories" className={navLinkClass}>
            Accessories
          </NavLink>
          <NavLink to="/products" end className={navLinkClass}>
            All Gear
          </NavLink>
          <NavLink to="/track-order" className={navLinkClass}>
            Track Order
          </NavLink>
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="rounded-lg p-2 text-espresso-900 transition hover:bg-sand-100"
            aria-label="Search products"
          >
            <Search className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative rounded-lg p-2 text-espresso-900 transition hover:bg-sand-100"
            aria-label="Open order cart"
          >
            <ShoppingBag className="h-4 w-4" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-blaze-500 px-1 text-[10px] font-extrabold text-white">
                {cartCount}
              </span>
            )}
          </button>

          {user ? (
            <Link
              to={user.role === 'admin' ? '/admin' : '/my-orders'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-bold text-espresso-900 transition hover:bg-sand-100"
            >
              <User className="h-3.5 w-3.5 text-blaze-500" />
              <span className="max-w-[90px] truncate">
                {user.role === 'admin' ? 'Admin' : user.name.split(' ')[0]}
              </span>
            </Link>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-bold text-espresso-900 uppercase transition hover:bg-sand-100"
            >
              <User className="h-3.5 w-3.5" />
              Sign In
            </Link>
          )}

          <Link
            to="/admin"
            className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-bold text-stone-500 transition hover:bg-sand-100 hover:text-espresso-900"
            title="Admin Console"
          >
            <ShieldCheck className="h-4 w-4" />
          </Link>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md bg-blaze-500 px-4 py-2 text-xs font-extrabold tracking-wider text-white uppercase shadow-xs transition hover:bg-blaze-600"
          >
            <WhatsAppIcon className="h-4 w-4" variant="mono" />
            WhatsApp Us
          </a>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-1.5 md:hidden">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative rounded-lg p-2 text-espresso-900 hover:bg-sand-100"
            aria-label="Open order cart"
          >
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-blaze-500 px-1 text-[10px] font-extrabold text-white">
                {cartCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center justify-center rounded-lg p-2 text-espresso-900 hover:bg-sand-100"
            aria-label="Toggle menu"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-stone-200 bg-sand-50 px-4 py-3">
          <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-2xl gap-2">
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search inflatable air tents, sofas, pumps..."
              className="flex-1 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm outline-none focus:border-espresso-900"
            />
            <button
              type="submit"
              className="rounded-lg bg-espresso-900 px-5 py-2 text-xs font-bold tracking-wider text-white uppercase"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Menu */}
      {open && (
        <div className="border-t border-stone-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink to="/" end onClick={() => setOpen(false)} className={navLinkClass}>
              Home
            </NavLink>
            <NavLink
              to="/products?category=inflatable-air-tents"
              onClick={() => setOpen(false)}
              className={navLinkClass}
            >
              Air Tents
            </NavLink>
            <NavLink
              to="/products?category=inflatable-sofas-couches"
              onClick={() => setOpen(false)}
              className={navLinkClass}
            >
              Sofas &amp; Loungers
            </NavLink>
            <NavLink to="/products" onClick={() => setOpen(false)} className={navLinkClass}>
              All Gear
            </NavLink>
            <NavLink to="/track-order" onClick={() => setOpen(false)} className={navLinkClass}>
              Track Order
            </NavLink>
            {user ? (
              <NavLink to="/my-orders" onClick={() => setOpen(false)} className={navLinkClass}>
                My Orders ({user.name.split(' ')[0]})
              </NavLink>
            ) : (
              <>
                <NavLink to="/login" onClick={() => setOpen(false)} className={navLinkClass}>
                  Sign In
                </NavLink>
                <NavLink to="/register" onClick={() => setOpen(false)} className={navLinkClass}>
                  Create Account
                </NavLink>
              </>
            )}
            <Link
              to="/admin"
              onClick={() => setOpen(false)}
              className="text-xs font-bold tracking-wider text-stone-600 uppercase"
            >
              Admin Panel
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 text-xs font-extrabold tracking-wider text-white uppercase"
            >
              <WhatsAppIcon className="h-4 w-4" variant="mono" />
              WhatsApp ({settings.displayPhone})
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
