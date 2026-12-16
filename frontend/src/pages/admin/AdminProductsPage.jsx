import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search, Video } from 'lucide-react';
import api from '../../api/client';
import { useSite } from '../../context/SiteContext';
import { formatPrice } from '../../utils/whatsapp';
import ProductFormModal from '../../components/admin/ProductFormModal';

export default function AdminProductsPage() {
  const { settings, categories, refreshSite } = useSite();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  async function loadProducts() {
    setLoading(true);
    try {
      const res = await api.get('/products?limit=100');
      setProducts(res.data?.items || []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  async function toggleStock(product) {
    setErrorMsg('');
    try {
      await api.put(`/products/${product._id}`, {
        ...product,
        category: product.category?._id || product.category,
        inStock: !product.inStock,
      });
      loadProducts();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Could not update stock status.');
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    setErrorMsg('');
    try {
      await api.delete(`/products/${product._id}`);
      setStatusMsg(`Deleted "${product.name}"`);
      loadProducts();
      refreshSite();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Could not delete product.');
    }
  }

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-stone-900">Products</h1>
          <p className="text-sm text-stone-600">
            Add tents, inflatable furniture, prices, photos, and demo videos.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingProduct(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-forest-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-forest-800"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter products..."
          className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pr-4 pl-10 text-sm outline-none focus:border-forest-700"
        />
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {errorMsg}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold text-stone-600 uppercase">
            <tr>
              <th className="px-4 py-3.5">Product</th>
              <th className="px-4 py-3.5">Category</th>
              <th className="px-4 py-3.5">Price</th>
              <th className="px-4 py-3.5">Stock</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-stone-500">
                  Loading products...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-stone-500">
                  No products found.
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={item._id} className="hover:bg-stone-50/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          item.images?.[0]?.url ||
                          'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=150&q=60'
                        }
                        alt=""
                        className="h-11 w-14 shrink-0 rounded-lg object-cover bg-stone-100"
                      />
                      <div>
                        <p className="font-bold text-stone-900">{item.name}</p>
                        <div className="flex items-center gap-2 text-xs text-stone-500">
                          {item.isFeatured && (
                            <span className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-800">
                              Featured
                            </span>
                          )}
                          {item.video?.url && (
                            <span className="inline-flex items-center gap-1 text-forest-800">
                              <Video className="h-3 w-3" /> Video
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-stone-600">{item.category?.name || '—'}</td>
                  <td className="px-4 py-3 font-bold text-forest-900">
                    {formatPrice(item.price, settings.currencySymbol)}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleStock(item)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        item.inStock
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-rose-100 text-rose-700 hover:bg-rose-200'
                      }`}
                    >
                      {item.inStock ? 'In Stock' : 'Out of Stock'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(item);
                          setModalOpen(true);
                        }}
                        className="rounded-lg border border-stone-200 p-2 text-stone-600 hover:bg-stone-100"
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ProductFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={(message) => {
          setStatusMsg(message || 'Product saved!');
          loadProducts();
          refreshSite();
        }}
        categories={categories}
        editingProduct={editingProduct}
      />
    </div>
  );
}
