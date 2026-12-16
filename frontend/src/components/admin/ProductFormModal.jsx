import { useEffect, useState } from 'react';
import {
  X,
  Upload,
  Video,
  ImagePlus,
  Plus,
  Trash2,
  Sparkles,
  Loader2,
  Star,
} from 'lucide-react';
import api from '../../api/client';
import { uploadToCloudinary } from '../../utils/cloudinaryUpload';

const AIR_TENT_SPEC_PRESETS = [
  { label: 'Capacity', value: '4 – 6 Persons' },
  { label: 'Setup Time', value: '5 Minutes (Air Pump)' },
  { label: 'Dimensions', value: '300 x 210 x 200 cm' },
  { label: 'Waterproof Rating', value: 'PU 3000mm+' },
  { label: 'Weight', value: '22 kg' },
];

export default function ProductFormModal({
  open,
  onClose,
  onSaved,
  categories,
  editingProduct,
}) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [badge, setBadge] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [inStock, setInStock] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);

  const [images, setImages] = useState([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [video, setVideo] = useState(null);
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [specs, setSpecs] = useState([]);

  const [uploadingImg, setUploadingImg] = useState(false);
  const [imgProgress, setImgProgress] = useState(0);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [cloudinaryReady, setCloudinaryReady] = useState(true);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    api
      .get('/upload/status')
      .then((res) => setCloudinaryReady(Boolean(res.data?.cloudinaryConfigured)))
      .catch(() => setCloudinaryReady(false));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (editingProduct) {
      setName(editingProduct.name || '');
      setCategory(editingProduct.category?._id || editingProduct.category || categories[0]?._id || '');
      setPrice(editingProduct.price !== undefined ? String(editingProduct.price) : '');
      setCompareAtPrice(
        editingProduct.compareAtPrice !== null && editingProduct.compareAtPrice !== undefined
          ? String(editingProduct.compareAtPrice)
          : ''
      );
      setBadge(editingProduct.badge || '');
      setShortDescription(editingProduct.shortDescription || '');
      setDescription(editingProduct.description || '');
      setInStock(editingProduct.inStock ?? true);
      setIsFeatured(editingProduct.isFeatured ?? false);
      setImages(editingProduct.images || []);
      setVideo(editingProduct.video?.url ? editingProduct.video : null);
      setVideoUrlInput(editingProduct.video?.url || '');
      setSpecs(editingProduct.specs || []);
    } else {
      setName('');
      setCategory(categories[0]?._id || '');
      setPrice('');
      setCompareAtPrice('');
      setBadge('');
      setShortDescription('');
      setDescription('');
      setInStock(true);
      setIsFeatured(false);
      setImages([]);
      setVideo(null);
      setVideoUrlInput('');
      setSpecs([]);
    }
    setImageUrlInput('');
    setError('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editingProduct]);

  if (!open) return null;

  async function handleImageFiles(e) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setError('');
    setUploadingImg(true);
    try {
      for (const file of files) {
        setImgProgress(0);
        const uploaded = await uploadToCloudinary(file, 'image', setImgProgress);
        setImages((prev) => [...prev, uploaded]);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Image upload failed. Make sure Cloudinary keys are configured in backend .env, or paste an image URL below.'
      );
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  }

  async function handleVideoFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploadingVideo(true);
    setVideoProgress(0);
    try {
      const uploaded = await uploadToCloudinary(file, 'video', setVideoProgress);
      setVideo(uploaded);
      setVideoUrlInput(uploaded.url);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Video upload failed. Make sure Cloudinary keys are configured in backend .env, or paste a video URL.'
      );
    } finally {
      setUploadingVideo(false);
      e.target.value = '';
    }
  }

  function addImageByUrl() {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, { url: trimmed, publicId: '' }]);
    setImageUrlInput('');
  }

  function setAsThumbnail(idx) {
    if (idx === 0) return;
    setImages((prev) => {
      const chosen = prev[idx];
      if (!chosen) return prev;
      return [chosen, ...prev.filter((_, i) => i !== idx)];
    });
  }

  function applyVideoUrl() {
    const trimmed = videoUrlInput.trim();
    if (!trimmed) {
      setVideo(null);
      return;
    }
    setVideo({ url: trimmed, publicId: video?.url === trimmed ? video.publicId : '' });
  }

  function addSpecRow() {
    setSpecs((prev) => [...prev, { label: '', value: '' }]);
  }

  function updateSpec(idx, key, val) {
    setSpecs((prev) => prev.map((s, i) => (i === idx ? { ...s, [key]: val } : s)));
  }

  function removeSpec(idx) {
    setSpecs((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!category) {
      setError('Please create or select a category first.');
      return;
    }
    setSaving(true);
    try {
      const pendingImg = imageUrlInput.trim();
      const finalImages = pendingImg
        ? [...images, { url: pendingImg, publicId: '' }]
        : images;

      const payload = {
        name,
        category,
        price: Number(price),
        compareAtPrice: compareAtPrice !== '' ? Number(compareAtPrice) : null,
        badge,
        shortDescription,
        description,
        inStock,
        isFeatured,
        images: finalImages,
        video: videoUrlInput.trim()
          ? {
              url: videoUrlInput.trim(),
              publicId: video?.url === videoUrlInput.trim() ? video.publicId : '',
            }
          : null,
        specs: specs.filter((s) => s.label.trim() && s.value.trim()),
      };

      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, payload);
      } else {
        await api.post('/products', payload);
      }
      onSaved(editingProduct ? 'Product updated successfully!' : 'Product created successfully!');
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          'Failed to save product. Please check your connection and login session.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <h2 className="font-display text-xl font-extrabold text-stone-900">
            {editingProduct ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto p-6">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {!cloudinaryReady && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              <strong>Cloudinary not configured yet:</strong> File upload requires{' '}
              <code>CLOUDINARY_*</code> keys in backend <code>.env</code>. Meanwhile you can still
              paste direct image &amp; video URLs below!
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 uppercase">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., SPARK AIR Villa 6.3 Glamping Air Tent"
                className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase">
                Category *
              </label>
              <select
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase">
                Badge (Optional)
              </label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="Best Seller / New Arrival / Heavy Duty"
                className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase">
                Price (USD $) *
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="690"
                className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase">
                Compare-At Original Price ($)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={compareAtPrice}
                onChange={(e) => setCompareAtPrice(e.target.value)}
                placeholder="780 (optional)"
                className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-stone-800">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => setInStock(e.target.checked)}
                className="h-4 w-4 accent-emerald-600"
              />
              In Stock
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-stone-800">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-amber-600"
              />
              Show on Home Page (Featured)
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase">
              Short Summary
            </label>
            <input
              type="text"
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="One-line highlight shown on product cards"
              className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase">
              Full Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed features, materials, pump info, warranty..."
              className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>

          {/* Product Images */}
          <div className="rounded-2xl border border-stone-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-bold text-stone-900">
                <ImagePlus className="h-4 w-4 text-forest-800" />
                Product Photos
              </h3>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-forest-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-800">
                {uploadingImg ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Uploading {imgProgress}%
                  </>
                ) : (
                  <>
                    <Upload className="h-3.5 w-3.5" />
                    Upload Photos
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploadingImg}
                  onChange={handleImageFiles}
                  className="hidden"
                />
              </label>
            </div>

            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="Or paste an image URL (https://...)"
                className="flex-1 rounded-xl border border-stone-200 px-3 py-2 text-xs outline-none focus:border-forest-700"
              />
              <button
                type="button"
                onClick={addImageByUrl}
                className="rounded-xl border border-stone-200 bg-stone-100 px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-200"
              >
                Add URL
              </button>
            </div>

            {images.length > 0 && (
              <>
                <div className="mt-3 flex flex-wrap gap-3">
                  {images.map((img, idx) => {
                    const isThumb = idx === 0;
                    return (
                      <div
                        key={`${img.url}-${idx}`}
                        className={`group relative h-24 w-28 overflow-hidden rounded-xl border-2 transition ${
                          isThumb
                            ? 'border-amber-500 ring-2 ring-amber-400/30'
                            : 'border-stone-200 hover:border-stone-400'
                        }`}
                      >
                        <img src={img.url} alt="" className="h-full w-full object-cover" />

                        {isThumb ? (
                          <span className="absolute top-1 left-1 inline-flex items-center gap-1 rounded-md bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-stone-950 shadow-xs">
                            <Star className="h-2.5 w-2.5 fill-current" />
                            Thumbnail
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setAsThumbnail(idx)}
                            className="absolute inset-x-1 bottom-1 inline-flex items-center justify-center gap-1 rounded-lg bg-black/75 px-1.5 py-1 text-[10px] font-semibold text-white backdrop-blur-xs transition hover:bg-amber-500 hover:text-stone-950"
                          >
                            <Star className="h-2.5 w-2.5" />
                            Set Thumbnail
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute top-1 right-1 rounded-full bg-black/70 p-1 text-white opacity-90 hover:bg-rose-600"
                          title="Remove photo"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
                <p className="mt-2 text-[11px] text-stone-500">
                  The photo marked <strong>Thumbnail</strong> appears on product cards and search
                  results. Click <strong>Set Thumbnail</strong> on any photo to switch it.
                </p>
              </>
            )}
          </div>

          {/* Product Demo Video */}
          <div className="rounded-2xl border border-stone-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-bold text-stone-900">
                <Video className="h-4 w-4 text-amber-600" />
                Product Reel / Setup Video (Optional)
              </h3>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-forest-900 hover:bg-amber-400">
                {uploadingVideo ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Uploading {videoProgress}%
                  </>
                ) : (
                  <>
                    <Upload className="h-3.5 w-3.5" />
                    Upload Video (MP4)
                  </>
                )}
                <input
                  type="file"
                  accept="video/*"
                  disabled={uploadingVideo}
                  onChange={handleVideoFile}
                  className="hidden"
                />
              </label>
            </div>

            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={videoUrlInput}
                onChange={(e) => setVideoUrlInput(e.target.value)}
                onBlur={applyVideoUrl}
                placeholder="Or paste MP4/Cloudinary video URL"
                className="flex-1 rounded-xl border border-stone-200 px-3 py-2 text-xs outline-none focus:border-forest-700"
              />
              {videoUrlInput && (
                <button
                  type="button"
                  onClick={() => {
                    setVideo(null);
                    setVideoUrlInput('');
                  }}
                  className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  Clear
                </button>
              )}
            </div>

            {(video?.url || videoUrlInput) && (
              <video
                src={video?.url || videoUrlInput}
                controls
                className="mt-3 max-h-48 w-full rounded-xl bg-black"
              />
            )}
          </div>

          {/* Specifications */}
          <div className="rounded-2xl border border-stone-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-stone-900">Specifications</h3>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setSpecs((prev) => (prev.length === 0 ? AIR_TENT_SPEC_PRESETS : [...prev, ...AIR_TENT_SPEC_PRESETS]))
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Air Tent Presets
                </button>
                <button
                  type="button"
                  onClick={addSpecRow}
                  className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-100 px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-200"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Row
                </button>
              </div>
            </div>

            <div className="mt-3 space-y-2">
              {specs.map((spec, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={spec.label}
                    onChange={(e) => updateSpec(idx, 'label', e.target.value)}
                    placeholder="Label (e.g., Capacity)"
                    className="w-2/5 rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                  />
                  <input
                    type="text"
                    value={spec.value}
                    onChange={(e) => updateSpec(idx, 'value', e.target.value)}
                    placeholder="Value (e.g., 4–6 Persons)"
                    className="flex-1 rounded-lg border border-stone-200 px-3 py-2 text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeSpec(idx)}
                    className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {specs.length === 0 && (
                <p className="text-xs text-stone-500">
                  No specs added yet. Click &quot;Air Tent Presets&quot; or &quot;Add Row&quot;.
                </p>
              )}
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-stone-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-stone-200 px-5 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploadingImg || uploadingVideo}
              className="rounded-xl bg-forest-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-forest-800 disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
