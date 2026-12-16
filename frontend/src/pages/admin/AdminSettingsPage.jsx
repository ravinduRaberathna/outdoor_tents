import { useEffect, useState } from 'react';
import { Save, Upload, Loader2, KeyRound } from 'lucide-react';
import api from '../../api/client';
import { useSite } from '../../context/SiteContext';
import { uploadToCloudinary } from '../../utils/cloudinaryUpload';

export default function AdminSettingsPage() {
  const { settings, refreshSite } = useSite();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [uploadingHeroVideo, setUploadingHeroVideo] = useState(false);
  const [msg, setMsg] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwMsg, setPwMsg] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  function updateField(key, val) {
    setForm((prev) => ({ ...prev, [key]: val }));
  }

  async function handleHeroUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingHero(true);
    try {
      const res = await uploadToCloudinary(file, 'image');
      updateField('heroImageUrl', res.url);
    } catch {
      setMsg('Cloudinary upload unavailable — paste a hero image URL directly.');
    } finally {
      setUploadingHero(false);
      e.target.value = '';
    }
  }

  async function handleHeroVideoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingHeroVideo(true);
    try {
      const res = await uploadToCloudinary(file, 'video');
      updateField('heroVideoUrl', res.url);
    } catch {
      setMsg('Cloudinary upload unavailable — paste a hero video URL directly.');
    } finally {
      setUploadingHeroVideo(false);
      e.target.value = '';
    }
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      await api.put('/settings', form);
      await refreshSite();
      setMsg('Store settings saved!');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setPwMsg('');
    try {
      await api.put('/auth/password', { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setPwMsg('Password updated successfully!');
    } catch (err) {
      setPwMsg(err.response?.data?.message || 'Could not update password.');
    }
  }

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-stone-900">
          Store &amp; WhatsApp Settings
        </h1>
        <p className="text-sm text-stone-600">
          Update the owner WhatsApp number, brand details, currency symbol, and hero banner.
        </p>
      </div>

      <form
        onSubmit={handleSaveSettings}
        className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs"
      >
        {msg && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
            {msg}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase">
              Brand Name
            </label>
            <input
              type="text"
              value={form.brandName || ''}
              onChange={(e) => updateField('brandName', e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase">
              Currency Symbol
            </label>
            <input
              type="text"
              value={form.currencySymbol || '$'}
              onChange={(e) => updateField('currencySymbol', e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase">
              WhatsApp Number (with country code)
            </label>
            <input
              type="text"
              value={form.whatsappNumber || ''}
              onChange={(e) => updateField('whatsappNumber', e.target.value)}
              placeholder="94787657034"
              className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase">
              Display Phone Number
            </label>
            <input
              type="text"
              value={form.displayPhone || ''}
              onChange={(e) => updateField('displayPhone', e.target.value)}
              placeholder="078 765 7034"
              className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase">Email</label>
            <input
              type="email"
              value={form.email || ''}
              onChange={(e) => updateField('email', e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase">
              Location / Address
            </label>
            <input
              type="text"
              value={form.address || ''}
              onChange={(e) => updateField('address', e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-stone-700 uppercase">
              Hero Headline
            </label>
            <input
              type="text"
              value={form.heroTitle || ''}
              onChange={(e) => updateField('heroTitle', e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-stone-700 uppercase">
              Hero Subtitle
            </label>
            <textarea
              rows={2}
              value={form.heroSubtitle || ''}
              onChange={(e) => updateField('heroSubtitle', e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-stone-700 uppercase">
                Hero Banner Image URL
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-forest-800 hover:underline">
                {uploadingHero ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                Upload Hero Image
                <input type="file" accept="image/*" onChange={handleHeroUpload} className="hidden" />
              </label>
            </div>
            <input
              type="url"
              value={form.heroImageUrl || ''}
              onChange={(e) => updateField('heroImageUrl', e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-stone-700 uppercase">
                Hero Background Video URL (optional)
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-forest-800 hover:underline">
                {uploadingHeroVideo ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                Upload Hero Video
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleHeroVideoUpload}
                  className="hidden"
                />
              </label>
            </div>
            <input
              type="text"
              value={form.heroVideoUrl ?? '/videos/spark_air_hero.mp4'}
              onChange={(e) => updateField('heroVideoUrl', e.target.value)}
              placeholder="/videos/spark_air_hero.mp4 (or type 'none' for image only)"
              className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-stone-700 uppercase">
              About Text
            </label>
            <textarea
              rows={3}
              value={form.aboutText || ''}
              onChange={(e) => updateField('aboutText', e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <div className="border-t border-stone-200 pt-4 sm:col-span-2">
            <h2 className="font-display text-base font-bold text-stone-900">
              Bank Transfer Details (Displayed at Checkout)
            </h2>
            <p className="text-xs text-stone-500">
              Customers transfer funds here and upload their payment slip on checkout.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase">
              Bank Name
            </label>
            <input
              type="text"
              value={form.bankName || ''}
              onChange={(e) => updateField('bankName', e.target.value)}
              placeholder="Wise Business / Chase Bank (USD)"
              className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase">
              SWIFT / IBAN / Routing / Branch
            </label>
            <input
              type="text"
              value={form.bankBranch || ''}
              onChange={(e) => updateField('bankBranch', e.target.value)}
              placeholder="SWIFT: CHASUS33 • Routing: 021000021"
              className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase">
              Account Holder Name
            </label>
            <input
              type="text"
              value={form.bankAccountName || ''}
              onChange={(e) => updateField('bankAccountName', e.target.value)}
              placeholder="SPARK AIR Outdoor LLC"
              className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase">
              Account / IBAN Number
            </label>
            <input
              type="text"
              value={form.bankAccountNumber || ''}
              onChange={(e) => updateField('bankAccountNumber', e.target.value)}
              placeholder="4092817365"
              className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-stone-700 uppercase">
              Checkout Transfer Instructions
            </label>
            <textarea
              rows={2}
              value={form.bankInstructions || ''}
              onChange={(e) => updateField('bankInstructions', e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-forest-900 px-6 py-3 text-sm font-bold text-white hover:bg-forest-800 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>

      {/* Change Password */}
      <form
        onSubmit={handleChangePassword}
        className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs"
      >
        <h2 className="flex items-center gap-2 font-display text-base font-bold text-stone-900">
          <KeyRound className="h-4 w-4 text-amber-600" />
          Change Admin Password
        </h2>
        {pwMsg && <p className="text-xs font-semibold text-forest-800">{pwMsg}</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Current password"
            className="rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
          />
          <input
            type="password"
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 6 chars)"
            className="rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-forest-700"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl border border-stone-300 bg-stone-100 px-5 py-2.5 text-xs font-bold text-stone-800 hover:bg-stone-200"
        >
          Update Password
        </button>
      </form>
    </div>
  );
}
