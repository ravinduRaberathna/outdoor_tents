import { useEffect, useState } from 'react';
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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 24);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const whatsappUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    brandName: settings.brandName,
    currencySymbol: settings.currencySymbol,
  });

  const navLinkClass = ({ isActive }) =>
    `text-xs font-medium tracking-wide transition-all duration-200 hover:-translate-y-0.5 ${
      isActive ? 'text-[#D96B43] font-semibold' : 'text-[#F7F5F0]/90 hover:text-white'
    }`;

  function handleSearchSubmit(e) {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products');
  }

  return (
    <header className="pointer-events-none sticky top-3 z-40 px-3 sm:px-6">
      {/* Floating Pill Navbar (solid at top, frosted glass when scrolled) */}
      <div
        className={`pointer-events-auto relative mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full p-1.5 text-white transition-all duration-300 ${
          scrolled
            ? 'border border-white/20 bg-[#1C1F1D]/65 shadow-[0_14px_38px_rgba(28,31,29,0.22),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-xl backdrop-saturate-150'
            : 'border border-transparent bg-[#1C1F1D] shadow-[0_10px_24px_rgba(28,31,29,0.16)]'
        }`}
      >
        {/* Left White Circle Logo + Brand */}
        <Link to="/" className="flex items-center gap-2.5 pr-2">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F7F5F0] text-[#1E3A2F] shadow-xs transition-transform duration-200 hover:scale-105">
            <Tent className="h-5 w-5" />
          </div>
          <span className="font-display text-sm font-black tracking-tight text-white uppercase sm:text-base">
            {settings.brandName || 'KovaAir'}
          </span>
        </Link>

        {/* Center Nav Links (perfectly centered in pill) */}
        <nav className="hidden items-center gap-5 whitespace-nowrap lg:absolute lg:left-1/2 lg:flex lg:-translate-x-1/2 xl:gap-7">
          <NavLink to="/products?category=inflatable-air-tents" className={navLinkClass}>
            Air Tents
          </NavLink>
          <NavLink to="/products?category=inflatable-sofas-couches" className={navLinkClass}>
            Sofas &amp; Beds
          </NavLink>
          <NavLink to="/products" end className={navLinkClass}>
            All Gear
          </NavLink>
          <NavLink to="/track-order" className={navLinkClass}>
            Track Order
          </NavLink>
        </nav>

        {/* Right Actions + White Pill CTA */}
        <div className="hidden items-center gap-1.5 md:flex">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="rounded-full p-2 text-[#F7F5F0]/80 transition hover:bg-white/10 hover:text-white"
            aria-label="Search products"
          >
            <Search className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative rounded-full p-2 text-[#F7F5F0]/80 transition hover:bg-white/10 hover:text-white"
            aria-label="Open order cart"
          >
            <ShoppingBag className="h-4 w-4" />
            {cartCount > 0 && (
              <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D96B43] px-1 text-[10px] font-extrabold text-white">
                {cartCount}
              </span>
            )}
          </button>

          {user ? (
            <Link
              to={user.role === 'admin' ? '/admin' : '/my-orders'}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <User className="h-3.5 w-3.5 text-[#D96B43]" />
              <span className="max-w-[80px] truncate">
                {user.role === 'admin' ? 'Admin' : user.name.split(' ')[0]}
              </span>
            </Link>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <User className="h-3.5 w-3.5" />
              Sign In
            </Link>
          )}

          <Link
            to="/admin"
            className="inline-flex items-center justify-center rounded-full p-2 text-white/60 transition hover:bg-white/10 hover:text-white"
            title="Admin Console"
          >
            <ShieldCheck className="h-4 w-4" />
          </Link>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-1 inline-flex items-center gap-2 rounded-full bg-[#F7F5F0] px-4 py-2.5 text-xs font-bold text-[#1C1F1D] shadow-xs transition hover:bg-[#D96B43] hover:text-white"
          >
            <WhatsAppIcon className="h-4 w-4" variant="color" />
            <span>WhatsApp Us</span>
          </a>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-1 pr-1 md:hidden">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="rounded-full p-2 text-white/85 hover:bg-white/10"
            aria-label="Search products"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative rounded-full p-2 text-white hover:bg-white/10"
            aria-label="Open order cart"
          >
            <ShoppingBag className="h-4 w-4" />
            {cartCount > 0 && (
              <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D96B43] px-1 text-[10px] font-extrabold text-white">
                {cartCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F7F5F0] text-[#1C1F1D]"
            aria-label="Toggle menu"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Expandable Floating Search Bar */}
      {searchOpen && (
        <div className="pointer-events-auto mx-auto mt-2 max-w-2xl rounded-2xl border border-white/20 bg-[#1C1F1D]/70 p-3 shadow-[0_14px_34px_rgba(28,31,29,0.25),inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-xl backdrop-saturate-150">
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search inflatable air tents, sofas, pumps..."
              className="flex-1 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white placeholder-white/50 outline-none focus:border-[#D96B43]"
            />
            <button
              type="submit"
              className="rounded-full bg-[#D96B43] px-5 py-2 text-xs font-bold tracking-wider text-white uppercase hover:bg-[#C25A34]"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Floating Mobile Drawer */}
      {open && (
        <div className="pointer-events-auto mx-auto mt-2 max-w-md rounded-3xl border border-white/20 bg-[#1C1F1D]/75 p-5 shadow-[0_18px_40px_rgba(28,31,29,0.28),inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-xl backdrop-saturate-150 md:hidden">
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
              Sofas &amp; Beds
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
              className="text-xs font-medium text-white/60"
            >
              Admin Console
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#F7F5F0] px-4 py-2.5 text-xs font-bold text-[#1C1F1D]"
            >
              <WhatsAppIcon className="h-4 w-4" variant="color" />
              WhatsApp ({settings.displayPhone})
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
