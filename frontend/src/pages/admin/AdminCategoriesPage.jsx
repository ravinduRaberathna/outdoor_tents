import { useState } from 'react';
import { Plus, Pencil, Trash2, Upload, Loader2 } from 'lucide-react';
import api from '../../api/client';
import { useSite } from '../../context/SiteContext';
import { uploadToCloudinary } from '../../utils/cloudinaryUpload';

export default function AdminCategoriesPage() {
  const { categories, refreshSite } = useSite();
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [sortOrder, setSortOrder] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function resetForm() {
    setEditingId(null);
    setName('');
    setDescription('');
    setImageUrl('');
    setSortOrder(0);
    setError('');
  }

  function startEdit(cat) {
    setEditingId(cat._id);
    setName(cat.name);
    setDescription(cat.description || '');
    setImageUrl(cat.imageUrl || '');
    setSortOrder(cat.sortOrder || 0);
    setError('');
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const res = await uploadToCloudinary(file, 'image');
      setImageUrl(res.url);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed — paste an image URL instead.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { name, description, imageUrl, sortOrder: Number(sortOrder) || 0 };
      if (editingId) {
        await api.put(`/categories/${editingId}`, payload);
      } else {
        await api.post('/categories', payload);
      }
      await refreshSite();
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save category');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(cat) {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    setError('');
    try {
      await api.delete(`/categories/${cat._id}`);
      await refreshSite();
    } catch (err) {
      setError(err.response?.data?.message || 'Cannot delete category');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-stone-900">Categories</h1>
        <p className="text-sm text-stone-600">
          Organize air tents, inflatable sofas, mattresses, and camping gear.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs lg:col-span-1"
        >
          <h2 className="font-display text-base font-bold text-stone-900">
            {editingId ? 'Edit Category' : 'New Category'}
          </h2>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase">
              Category Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Inflatable Air Tents"
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-stone-700 uppercase">
                Cover Image URL
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-forest-800 hover:underline">
                {uploading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
                Upload
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
            </div>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase">
              Sort Order
            </label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-forest-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-forest-800 disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {editingId ? 'Update' : 'Add Category'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-stone-200 px-3 py-2.5 text-xs font-semibold text-stone-600"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="space-y-3 lg:col-span-2">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="flex items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs"
            >
              <div className="flex items-center gap-3.5">
                {cat.imageUrl ? (
                  <img
                    src={cat.imageUrl}
                    alt=""
                    className="h-14 w-16 rounded-xl object-cover bg-stone-100"
                  />
                ) : (
                  <div className="h-14 w-16 rounded-xl bg-stone-100" />
                )}
                <div>
                  <h3 className="font-display text-base font-bold text-stone-900">{cat.name}</h3>
                  <p className="text-xs text-stone-500">
                    {cat.productCount || 0} products • Order: {cat.sortOrder || 0}
                  </p>
                </div>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => startEdit(cat)}
                  className="rounded-lg border border-stone-200 p-2 text-stone-600 hover:bg-stone-100"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cat)}
                  className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
          {categories.length === 0 && (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
              No categories yet. Add one on the left!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
