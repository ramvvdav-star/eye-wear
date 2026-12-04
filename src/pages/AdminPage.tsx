import {
  Check,
  ImagePlus,
  Lock,
  LogOut,
  Plus,
  Trash2,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { PageMeta } from '../components/PageMeta';
import { useStore } from '../context/StoreContext';
import type {
  AppointmentRequest,
  AvailabilityStatus,
  Brand,
  Category,
  Collection,
  Enquiry,
  GalleryImage,
  GenderTarget,
  Product,
  SiteSettings,
  Testimonial,
} from '../types/maggo';

interface AdminOverviewData {
  collections: Collection[];
  categories: Category[];
  brands: Brand[];
  products: Product[];
  galleryImages: GalleryImage[];
  testimonials: Testimonial[];
  enquiries: Enquiry[];
  appointmentRequests: AppointmentRequest[];
  settings: SiteSettings;
  storageMode: 'supabase_configured' | 'local_server_store';
}

type AdminTab =
  | 'products'
  | 'catalogue'
  | 'gallery'
  | 'enquiries'
  | 'appointments'
  | 'testimonials'
  | 'settings';

export function AdminPage() {
  const { refresh } = useStore();

  // In-memory auth token only (never persisted to localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [authMode, setAuthMode] = useState<'loading' | 'needs_setup' | 'env' | 'claimed'>('loading');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<AdminTab>('products');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [notice, setNotice] = useState<string>('');

  // Product Form State
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [pName, setPName] = useState('');
  const [pBrand, setPBrand] = useState('Curated Studio Showcase');
  const [pCollection, setPCollection] = useState('optical-eyewear');
  const [pCategory, setPCategory] = useState('Acetate frames');
  const [pGender, setPGender] = useState<GenderTarget>('Unisex');
  const [pShape, setPShape] = useState('Square');
  const [pMaterial, setPMaterial] = useState('Cellulose Acetate');
  const [pColour, setPColour] = useState('Warm Tortoiseshell');
  const [pDimensions, setPDimensions] = useState('50 □ 19 – 145');
  const [pLensCompat, setPLensCompat] = useState('Single Vision, Progressive, Blue-Filter');
  const [pPrice, setPPrice] = useState('');
  const [pStatus, setPStatus] = useState<AvailabilityStatus>('In Store');
  const [pIsDemo, setPIsDemo] = useState(false);
  const [pIsFeatured, setPIsFeatured] = useState(true);
  const [pIsPublished, setPIsPublished] = useState(true);
  const [pDesc, setPDesc] = useState('');
  const [pImages, setPImages] = useState<string[]>([]);

  // Quick add states
  const [newCatName, setNewCatName] = useState('');
  const [newCatCol, setNewCatCol] = useState('optical-eyewear');
  const [newBrandName, setNewBrandName] = useState('');
  const [newBrandType, setNewBrandType] = useState<'eyewear' | 'optical_lens'>('eyewear');
  const [newBrandOrigin, setNewBrandOrigin] = useState('');
  const [newBrandDesc, setNewBrandDesc] = useState('');

  // Gallery add state
  const [galTitle, setGalTitle] = useState('');
  const [galCaption, setGalCaption] = useState('');
  const [galCategory, setGalCategory] = useState<GalleryImage['category']>('Showroom');
  const [galUrl, setGalUrl] = useState('');
  const [galPlaceholder, setGalPlaceholder] = useState(false);

  // Testimonial add state
  const [testName, setTestName] = useState('');
  const [testContext, setTestContext] = useState('Verified Google Review');
  const [testQuote, setTestQuote] = useState('');
  const [testRating, setTestRating] = useState('5');

  // Settings form state
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings | null>(null);

  useEffect(() => {
    fetch('/api/admin/auth/status')
      .then((r) => r.json())
      .then((d: { mode: 'needs_setup' | 'env' | 'claimed' }) => setAuthMode(d.mode))
      .catch(() => setAuthMode('claimed'));
  }, []);

  const loadOverview = useCallback(async (authToken: string) => {
    const res = await fetch('/api/admin/overview', {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.status === 401) {
      setToken(null);
      setOverview(null);
      return;
    }
    const json = (await res.json()) as AdminOverviewData;
    setOverview(json);
    setSettingsDraft(json.settings);
  }, []);

  useEffect(() => {
    if (token) {
      void loadOverview(token);
    }
  }, [token, loadOverview]);

  function flashNotice(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3500);
  }

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const endpoint =
        authMode === 'needs_setup' ? '/api/admin/auth/setup' : '/api/admin/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const json = (await res.json()) as { token?: string; email?: string; error?: string };
      if (!res.ok || !json.token) {
        setAuthError(json.error || 'Authentication failed.');
      } else {
        setToken(json.token);
        setAdminEmail(json.email || loginEmail);
        setLoginPassword('');
        setAuthMode('claimed');
      }
    } catch {
      setAuthError('Network error while authenticating.');
    } finally {
      setAuthBusy(false);
    }
  }

  async function uploadImageFile(file: File): Promise<string | null> {
    if (!token) return null;
    if (file.size > 4 * 1024 * 1024) {
      flashNotice('Image must be under 4 MB.');
      return null;
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Read failed'));
      reader.readAsDataURL(file);
    });
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ dataUrl, filename: file.name }),
    });
    const json = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !json.url) {
      flashNotice(json.error || 'Image upload failed.');
      return null;
    }
    return json.url;
  }

  function startEditProduct(p: Product) {
    setEditingProductId(p.id);
    setPName(p.name);
    setPBrand(p.brandName);
    setPCollection(p.collectionSlug);
    setPCategory(p.categoryName);
    setPGender(p.gender);
    setPShape(p.frameShape);
    setPMaterial(p.frameMaterial);
    setPColour(p.frameColour);
    setPDimensions(p.dimensions);
    setPLensCompat(p.lensCompatibility);
    setPPrice(p.priceInr !== null ? String(p.priceInr) : '');
    setPStatus(p.availabilityStatus);
    setPIsDemo(p.isDemo);
    setPIsFeatured(p.isFeatured);
    setPIsPublished(p.isPublished);
    setPDesc(p.description);
    setPImages(p.images);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetProductForm() {
    setEditingProductId(null);
    setPName('');
    setPBrand('Curated Studio Showcase');
    setPCollection('optical-eyewear');
    setPCategory('Acetate frames');
    setPGender('Unisex');
    setPShape('Square');
    setPMaterial('Cellulose Acetate');
    setPColour('');
    setPDimensions('');
    setPLensCompat('Single Vision, Progressive, Blue-Filter');
    setPPrice('');
    setPStatus('In Store');
    setPIsDemo(false);
    setPIsFeatured(true);
    setPIsPublished(true);
    setPDesc('');
    setPImages([]);
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    const payload = {
      name: pName,
      brandName: pBrand,
      collectionSlug: pCollection,
      categoryName: pCategory,
      gender: pGender,
      frameShape: pShape,
      frameMaterial: pMaterial,
      frameColour: pColour,
      dimensions: pDimensions,
      lensCompatibility: pLensCompat,
      priceInr: pPrice.trim() ? Number(pPrice) : null,
      availabilityStatus: pStatus,
      isDemo: pIsDemo,
      isFeatured: pIsFeatured,
      isPublished: pIsPublished,
      description: pDesc,
      images: pImages,
    };

    const url = editingProductId
      ? `/api/admin/products/${editingProductId}`
      : '/api/admin/products';
    const method = editingProductId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      resetProductForm();
      await loadOverview(token);
      await refresh();
      flashNotice(editingProductId ? 'Product updated.' : 'Product added.');
    }
  }

  async function removeProduct(id: string) {
    if (!token) return;
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      await loadOverview(token);
      await refresh();
      flashNotice('Product deleted.');
    }
  }

  if (!token) {
    return (
      <section className="min-h-[82vh] bg-[#F4F0E8] flex items-center justify-center px-5 py-16">
        <PageMeta
          title="Admin Portal | Maggo Optics"
          description="Authorised store management dashboard for Maggo Optics."
        />
        <div className="w-full max-w-md bg-[#FCFBF8] border border-[#D9D0C3] p-8 sm:p-10 space-y-6">
          <div className="space-y-2 border-b border-[#D9D0C3] pb-5">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#B59A75]">
              <Lock className="w-3.5 h-3.5" />
              <span>Maggo Optics Administration</span>
            </div>
            <h1 className="font-editorial text-3xl text-[#111111]">
              {authMode === 'needs_setup'
                ? 'Initialize Administrator Access'
                : 'Administrator Sign In'}
            </h1>
            <p className="text-xs text-[#85817B] leading-relaxed">
              {authMode === 'needs_setup'
                ? 'No administrator password is set in environment variables yet. Claim your store administrator credentials below (hashed server-side).'
                : 'Sign in with your authorised store administrator email and password.'}
            </p>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label htmlFor="adm-email" className="block text-xs uppercase tracking-[0.1em] text-[#85817B] mb-1.5">
                Administrator Email
              </label>
              <input
                id="adm-email"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@maggooptics.com"
                className="w-full px-3.5 py-2.5 bg-[#F4F0E8]/60 border border-[#D9D0C3] text-sm focus:border-[#B59A75] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="adm-pass" className="block text-xs uppercase tracking-[0.1em] text-[#85817B] mb-1.5">
                Password {authMode === 'needs_setup' ? '(min. 8 characters)' : ''}
              </label>
              <input
                id="adm-pass"
                type="password"
                required
                minLength={authMode === 'needs_setup' ? 8 : 1}
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#F4F0E8]/60 border border-[#D9D0C3] text-sm focus:border-[#B59A75] focus:outline-none"
              />
            </div>

            {authError && (
              <div className="p-3 text-xs bg-red-50 border border-red-300 text-red-900">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authBusy || authMode === 'loading'}
              className="w-full py-3.5 bg-[#191919] text-[#FCFBF8] text-xs tracking-[0.14em] uppercase hover:bg-[#B59A75] hover:text-[#111111] transition-colors disabled:opacity-60"
            >
              {authBusy
                ? 'Verifying...'
                : authMode === 'needs_setup'
                ? 'Create Admin Account'
                : 'Sign In'}
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-[#FCFBF8] py-10">
      <PageMeta
        title="Admin Dashboard | Maggo Optics"
        description="Store catalogue, showroom gallery, enquiries, and settings management."
      />
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 space-y-8">
        {/* Admin Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#D9D0C3]">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[#B59A75]">
              MAGGO OPTICS · Store Management
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl text-[#111111]">
              Admin Dashboard
            </h1>
            <p className="text-xs text-[#85817B] mt-1">
              Signed in as {adminEmail} · Storage:{' '}
              {overview?.storageMode === 'supabase_configured'
                ? 'Supabase Connected'
                : 'Local Server Store (see SUPABASE_SETUP.md to connect Supabase)'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setToken(null);
              setOverview(null);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#191919] text-xs tracking-[0.12em] uppercase hover:bg-[#191919] hover:text-[#FCFBF8] transition-colors self-start"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        {notice && (
          <div className="p-3.5 bg-[#F4F0E8] border border-[#B59A75] text-xs text-[#111111] flex items-center gap-2">
            <Check className="w-4 h-4 text-[#B59A75]" />
            <span>{notice}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#D9D0C3] pb-4">
          {(
            [
              { id: 'products', label: `Products (${overview?.products.length ?? 0})` },
              { id: 'catalogue', label: 'Collections, Categories & Brands' },
              { id: 'gallery', label: `Gallery (${overview?.galleryImages.length ?? 0})` },
              { id: 'enquiries', label: `Enquiries (${overview?.enquiries.length ?? 0})` },
              { id: 'appointments', label: `Visit Requests (${overview?.appointmentRequests.length ?? 0})` },
              { id: 'testimonials', label: `Testimonials (${overview?.testimonials.length ?? 0})` },
              { id: 'settings', label: 'Store Info, Content & SEO' },
            ] as { id: AdminTab; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2 text-xs tracking-[0.06em] border transition-colors whitespace-nowrap ${
                tab === item.id
                  ? 'bg-[#191919] text-[#FCFBF8] border-[#191919]'
                  : 'bg-[#F4F0E8] text-[#191919] border-[#D9D0C3] hover:border-[#B59A75]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* TAB 1: PRODUCTS */}
        {tab === 'products' && overview && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <form
              onSubmit={saveProduct}
              className="lg:col-span-5 bg-[#F4F0E8] border border-[#D9D0C3] p-6 space-y-4 self-start"
            >
              <div className="flex items-center justify-between border-b border-[#D9D0C3] pb-3">
                <h2 className="font-editorial text-2xl text-[#111111]">
                  {editingProductId ? 'Edit Product' : 'Add Product'}
                </h2>
                {editingProductId && (
                  <button
                    type="button"
                    onClick={resetProductForm}
                    className="text-xs underline text-[#85817B]"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <input
                type="text"
                required
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                placeholder="Product Name *"
                className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
              />

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={pBrand}
                  onChange={(e) => setPBrand(e.target.value)}
                  placeholder="Brand *"
                  className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
                />
                <select
                  value={pCollection}
                  onChange={(e) => setPCollection(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
                >
                  {overview.collections.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={pCategory}
                  onChange={(e) => setPCategory(e.target.value)}
                  placeholder="Category"
                  className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
                />
                <select
                  value={pGender}
                  onChange={(e) => setPGender(e.target.value as GenderTarget)}
                  className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
                >
                  <option value="Unisex">Unisex</option>
                  <option value="Men">Men</option>
                  <option value="Women">Women</option>
                  <option value="Kids">Kids</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={pShape}
                  onChange={(e) => setPShape(e.target.value)}
                  placeholder="Frame Shape"
                  className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
                />
                <input
                  type="text"
                  value={pMaterial}
                  onChange={(e) => setPMaterial(e.target.value)}
                  placeholder="Material"
                  className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={pColour}
                  onChange={(e) => setPColour(e.target.value)}
                  placeholder="Colour"
                  className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
                />
                <input
                  type="text"
                  value={pDimensions}
                  onChange={(e) => setPDimensions(e.target.value)}
                  placeholder="Size (e.g. 50 □ 19 – 145)"
                  className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min={0}
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  placeholder="Price INR (optional)"
                  className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm tabular-nums"
                />
                <select
                  value={pStatus}
                  onChange={(e) => setPStatus(e.target.value as AvailabilityStatus)}
                  className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
                >
                  <option value="In Store">In Store</option>
                  <option value="Enquire in store">Enquire in store</option>
                  <option value="Made to order">Made to order</option>
                  <option value="Showcase Demo">Showcase Demo</option>
                  <option value="Out of stock">Out of stock</option>
                </select>
              </div>

              <input
                type="text"
                value={pLensCompat}
                onChange={(e) => setPLensCompat(e.target.value)}
                placeholder="Lens Compatibility"
                className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
              />

              <textarea
                rows={3}
                value={pDesc}
                onChange={(e) => setPDesc(e.target.value)}
                placeholder="Product Description"
                className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
              />

              {/* Photo Upload */}
              <div className="space-y-2">
                <label className="block text-xs uppercase tracking-[0.1em] text-[#85817B]">
                  Product Photographs
                </label>
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#FCFBF8] border border-[#D9D0C3] text-xs cursor-pointer hover:border-[#B59A75]">
                  <ImagePlus className="w-4 h-4 text-[#B59A75]" />
                  <span>Upload Image (PNG/JPG/WebP)</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await uploadImageFile(file);
                      if (url) {
                        setPImages((prev) => [...prev, url]);
                        flashNotice('Product photograph uploaded.');
                      }
                    }}
                  />
                </label>
                {pImages.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {pImages.map((img, i) => (
                      <div key={`${img}-${i}`} className="relative w-16 h-16 border border-[#D9D0C3]">
                        <img src={img} alt="" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setPImages((prev) => prev.filter((_, idx) => idx !== i))}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[#111111] text-white text-[10px]"
                          aria-label="Remove image"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-4 text-xs text-[#191919] pt-1">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={pIsPublished}
                    onChange={(e) => setPIsPublished(e.target.checked)}
                  />
                  <span>Published</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={pIsFeatured}
                    onChange={(e) => setPIsFeatured(e.target.checked)}
                  />
                  <span>Featured</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={pIsDemo}
                    onChange={(e) => setPIsDemo(e.target.checked)}
                  />
                  <span>Showcase Demo Label</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-[#191919] text-[#FCFBF8] text-xs tracking-[0.14em] uppercase hover:bg-[#B59A75] hover:text-[#111111] transition-colors"
              >
                {editingProductId ? 'Save Changes' : 'Create Product'}
              </button>
            </form>

            {/* Existing Products List */}
            <div className="lg:col-span-7 space-y-3">
              {overview.products.map((p) => (
                <div
                  key={p.id}
                  className="bg-[#FCFBF8] border border-[#D9D0C3] p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-16 h-12 bg-[#F4F0E8] shrink-0 overflow-hidden">
                      <ImageWithFallback src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-editorial text-xl text-[#111111] truncate">{p.name}</div>
                      <div className="text-xs text-[#85817B] truncate">
                        {p.brandName} · {p.collectionSlug} · {p.availabilityStatus}
                        {p.priceInr !== null ? ` · ₹${p.priceInr.toLocaleString('en-IN')}` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditProduct(p)}
                      className="text-xs uppercase tracking-[0.1em] underline text-[#191919]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => removeProduct(p.id)}
                      aria-label={`Delete ${p.name}`}
                      className="p-2 text-[#85817B] hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: COLLECTIONS, CATEGORIES & BRANDS */}
        {tab === 'catalogue' && overview && (
          <div className="space-y-12">
            {/* Collections */}
            <div className="space-y-4">
              <h2 className="font-editorial text-2xl text-[#111111]">Collections</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {overview.collections.map((col) => (
                  <div key={col.id} className="bg-[#F4F0E8] border border-[#D9D0C3] p-5 space-y-3">
                    <div className="font-editorial text-2xl text-[#111111]">{col.name}</div>
                    <input
                      type="text"
                      defaultValue={col.subtitle}
                      onBlur={async (e) => {
                        await fetch(`/api/admin/collections/${col.id}`, {
                          method: 'PUT',
                          headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`,
                          },
                          body: JSON.stringify({ subtitle: e.target.value }),
                        });
                        await refresh();
                        flashNotice(`Updated ${col.name} subtitle.`);
                      }}
                      className="w-full px-3 py-2 bg-[#FCFBF8] border border-[#D9D0C3] text-xs"
                    />
                    <textarea
                      rows={2}
                      defaultValue={col.description}
                      onBlur={async (e) => {
                        await fetch(`/api/admin/collections/${col.id}`, {
                          method: 'PUT',
                          headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`,
                          },
                          body: JSON.stringify({ description: e.target.value }),
                        });
                        await refresh();
                        flashNotice(`Updated ${col.name} description.`);
                      }}
                      className="w-full px-3 py-2 bg-[#FCFBF8] border border-[#D9D0C3] text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Categories */}
            <div className="space-y-4">
              <h2 className="font-editorial text-2xl text-[#111111]">Categories</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch('/api/admin/categories', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ name: newCatName, collectionSlug: newCatCol }),
                  });
                  if (res.ok) {
                    setNewCatName('');
                    await loadOverview(token);
                    await refresh();
                    flashNotice('Category added.');
                  }
                }}
                className="flex flex-wrap gap-3"
              >
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="New Category Name"
                  className="px-3.5 py-2 bg-[#F4F0E8] border border-[#D9D0C3] text-sm"
                />
                <select
                  value={newCatCol}
                  onChange={(e) => setNewCatCol(e.target.value)}
                  className="px-3.5 py-2 bg-[#F4F0E8] border border-[#D9D0C3] text-sm"
                >
                  {overview.collections.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#191919] text-[#FCFBF8] text-xs uppercase tracking-[0.12em]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Category</span>
                </button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {overview.categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="bg-[#FCFBF8] border border-[#D9D0C3] px-4 py-3 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-medium text-[#111111]">{cat.name}</span>
                      <span className="text-[#85817B] block">{cat.collectionSlug}</span>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/categories/${cat.id}`, {
                          method: 'DELETE',
                          headers: { Authorization: `Bearer ${token}` },
                        });
                        await loadOverview(token);
                        await refresh();
                      }}
                      className="text-[#85817B] hover:text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Brands */}
            <div className="space-y-4">
              <h2 className="font-editorial text-2xl text-[#111111]">Brands</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch('/api/admin/brands', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                      name: newBrandName,
                      brandType: newBrandType,
                      originNote: newBrandOrigin,
                      description: newBrandDesc,
                    }),
                  });
                  if (res.ok) {
                    setNewBrandName('');
                    setNewBrandOrigin('');
                    setNewBrandDesc('');
                    await loadOverview(token);
                    await refresh();
                    flashNotice('Brand added.');
                  }
                }}
                className="bg-[#F4F0E8] border border-[#D9D0C3] p-5 grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <input
                  type="text"
                  required
                  value={newBrandName}
                  onChange={(e) => setNewBrandName(e.target.value)}
                  placeholder="Brand Name"
                  className="px-3 py-2 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
                />
                <select
                  value={newBrandType}
                  onChange={(e) => setNewBrandType(e.target.value as 'eyewear' | 'optical_lens')}
                  className="px-3 py-2 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
                >
                  <option value="eyewear">Eyewear House</option>
                  <option value="optical_lens">Optical Lens Brand</option>
                </select>
                <input
                  type="text"
                  value={newBrandOrigin}
                  onChange={(e) => setNewBrandOrigin(e.target.value)}
                  placeholder="Origin / Position Note"
                  className="px-3 py-2 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
                />
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#191919] text-[#FCFBF8] text-xs uppercase tracking-[0.12em]"
                >
                  Add Brand
                </button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {overview.brands.map((b) => (
                  <div
                    key={b.id}
                    className="bg-[#FCFBF8] border border-[#D9D0C3] p-4 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-editorial text-xl text-[#111111]">{b.name}</div>
                      <div className="text-[11px] text-[#85817B] uppercase">{b.brandType}</div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/brands/${b.id}`, {
                          method: 'DELETE',
                          headers: { Authorization: `Bearer ${token}` },
                        });
                        await loadOverview(token);
                        await refresh();
                      }}
                      className="text-[#85817B] hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: GALLERY */}
        {tab === 'gallery' && overview && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch('/api/admin/gallery', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                  },
                  body: JSON.stringify({
                    title: galTitle,
                    caption: galCaption,
                    category: galCategory,
                    imageUrl: galUrl,
                    isPlaceholder: galPlaceholder,
                  }),
                });
                if (res.ok) {
                  setGalTitle('');
                  setGalCaption('');
                  setGalUrl('');
                  await loadOverview(token);
                  await refresh();
                  flashNotice('Gallery photograph added.');
                }
              }}
              className="lg:col-span-5 bg-[#F4F0E8] border border-[#D9D0C3] p-6 space-y-4 self-start"
            >
              <h2 className="font-editorial text-2xl text-[#111111]">
                Upload Showroom Photo
              </h2>
              <input
                type="text"
                required
                value={galTitle}
                onChange={(e) => setGalTitle(e.target.value)}
                placeholder="Photo Title *"
                className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
              />
              <select
                value={galCategory}
                onChange={(e) => setGalCategory(e.target.value as GalleryImage['category'])}
                className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
              >
                <option value="Showroom">Showroom</option>
                <option value="Display">Display</option>
                <option value="Testing Area">Testing Area</option>
                <option value="Editorial">Editorial</option>
              </select>
              <textarea
                rows={2}
                value={galCaption}
                onChange={(e) => setGalCaption(e.target.value)}
                placeholder="Editorial Caption"
                className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
              />
              <div className="space-y-2">
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#FCFBF8] border border-[#D9D0C3] text-xs cursor-pointer">
                  <ImagePlus className="w-4 h-4 text-[#B59A75]" />
                  <span>Choose Photograph File</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await uploadImageFile(file);
                      if (url) setGalUrl(url);
                    }}
                  />
                </label>
                <input
                  type="text"
                  required
                  value={galUrl}
                  onChange={(e) => setGalUrl(e.target.value)}
                  placeholder="Uploaded image URL *"
                  className="w-full px-3.5 py-2 bg-[#FCFBF8] border border-[#D9D0C3] text-xs"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-[#191919]">
                <input
                  type="checkbox"
                  checked={galPlaceholder}
                  onChange={(e) => setGalPlaceholder(e.target.checked)}
                />
                <span>Mark as Concept Placeholder</span>
              </label>
              <button
                type="submit"
                className="w-full py-3 bg-[#191919] text-[#FCFBF8] text-xs uppercase tracking-[0.14em]"
              >
                Add to Store Gallery
              </button>
            </form>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {overview.galleryImages.map((g) => (
                <div key={g.id} className="bg-[#FCFBF8] border border-[#D9D0C3] overflow-hidden">
                  <div className="aspect-[16/10] bg-[#F4F0E8]">
                    <ImageWithFallback src={g.imageUrl} alt={g.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-4 flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] uppercase text-[#B59A75]">{g.category}</div>
                      <div className="font-editorial text-lg text-[#111111]">{g.title}</div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/gallery/${g.id}`, {
                          method: 'DELETE',
                          headers: { Authorization: `Bearer ${token}` },
                        });
                        await loadOverview(token);
                        await refresh();
                      }}
                      className="text-[#85817B] hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: ENQUIRIES */}
        {tab === 'enquiries' && overview && (
          <div className="space-y-4">
            <h2 className="font-editorial text-2xl text-[#111111]">Customer Enquiries</h2>
            {overview.enquiries.length === 0 ? (
              <p className="text-sm text-[#85817B] bg-[#F4F0E8] border border-[#D9D0C3] p-8">
                No customer enquiries submitted yet.
              </p>
            ) : (
              <div className="space-y-3">
                {overview.enquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="bg-[#F4F0E8] border border-[#D9D0C3] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="text-xs uppercase tracking-[0.1em] text-[#B59A75]">
                        {enq.subject} · {new Date(enq.createdAt).toLocaleString()}
                      </div>
                      <div className="font-editorial text-2xl text-[#111111]">
                        {enq.fullName}{' '}
                        <span className="font-sans text-sm text-[#85817B] tabular-nums">
                          ({enq.phone})
                        </span>
                      </div>
                      <p className="text-sm text-[#191919]/85">{enq.message}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <select
                        value={enq.status}
                        onChange={async (e) => {
                          await fetch(`/api/admin/enquiries/${enq.id}`, {
                            method: 'PATCH',
                            headers: {
                              'Content-Type': 'application/json',
                              Authorization: `Bearer ${token}`,
                            },
                            body: JSON.stringify({ status: e.target.value }),
                          });
                          await loadOverview(token);
                        }}
                        className="px-3 py-2 bg-[#FCFBF8] border border-[#D9D0C3] text-xs"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="resolved">Resolved</option>
                      </select>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/enquiries/${enq.id}`, {
                            method: 'DELETE',
                            headers: { Authorization: `Bearer ${token}` },
                          });
                          await loadOverview(token);
                        }}
                        className="text-[#85817B] hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: APPOINTMENTS */}
        {tab === 'appointments' && overview && (
          <div className="space-y-4">
            <h2 className="font-editorial text-2xl text-[#111111]">
              Optical Visit &amp; Eye Testing Requests
            </h2>
            {overview.appointmentRequests.length === 0 ? (
              <p className="text-sm text-[#85817B] bg-[#F4F0E8] border border-[#D9D0C3] p-8">
                No appointment requests submitted yet.
              </p>
            ) : (
              <div className="space-y-3">
                {overview.appointmentRequests.map((apt) => (
                  <div
                    key={apt.id}
                    className="bg-[#F4F0E8] border border-[#D9D0C3] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="text-xs uppercase tracking-[0.1em] text-[#B59A75] tabular-nums">
                        {apt.serviceRequired} · {apt.preferredDate} ({apt.preferredTime})
                      </div>
                      <div className="font-editorial text-2xl text-[#111111]">
                        {apt.fullName}{' '}
                        <span className="font-sans text-sm text-[#85817B] tabular-nums">
                          ({apt.phone})
                        </span>
                      </div>
                      {apt.additionalMessage && (
                        <p className="text-sm text-[#191919]/85">{apt.additionalMessage}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <select
                        value={apt.status}
                        onChange={async (e) => {
                          await fetch(`/api/admin/appointments/${apt.id}`, {
                            method: 'PATCH',
                            headers: {
                              'Content-Type': 'application/json',
                              Authorization: `Bearer ${token}`,
                            },
                            body: JSON.stringify({ status: e.target.value }),
                          });
                          await loadOverview(token);
                        }}
                        className="px-3 py-2 bg-[#FCFBF8] border border-[#D9D0C3] text-xs"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/appointments/${apt.id}`, {
                            method: 'DELETE',
                            headers: { Authorization: `Bearer ${token}` },
                          });
                          await loadOverview(token);
                        }}
                        className="text-[#85817B] hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 6: TESTIMONIALS */}
        {tab === 'testimonials' && overview && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch('/api/admin/testimonials', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                  },
                  body: JSON.stringify({
                    customerName: testName,
                    contextLabel: testContext,
                    quote: testQuote,
                    rating: Number(testRating),
                    isApproved: true,
                  }),
                });
                if (res.ok) {
                  setTestName('');
                  setTestQuote('');
                  await loadOverview(token);
                  await refresh();
                  flashNotice('Verified testimonial published.');
                }
              }}
              className="lg:col-span-5 bg-[#F4F0E8] border border-[#D9D0C3] p-6 space-y-4 self-start"
            >
              <h2 className="font-editorial text-2xl text-[#111111]">
                Add Verified Customer Review
              </h2>
              <p className="text-xs text-[#85817B]">
                Only publish authentic customer reviews verified by the store owner.
              </p>
              <input
                type="text"
                required
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                placeholder="Customer Name *"
                className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
              />
              <input
                type="text"
                value={testContext}
                onChange={(e) => setTestContext(e.target.value)}
                placeholder="Source / Context (e.g. Verified Google Review)"
                className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
              />
              <select
                value={testRating}
                onChange={(e) => setTestRating(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
              >
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
              </select>
              <textarea
                rows={3}
                required
                value={testQuote}
                onChange={(e) => setTestQuote(e.target.value)}
                placeholder="Exact verified review text *"
                className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
              />
              <button
                type="submit"
                className="w-full py-3 bg-[#191919] text-[#FCFBF8] text-xs uppercase tracking-[0.14em]"
              >
                Publish Verified Review
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {overview.testimonials.length === 0 ? (
                <p className="text-sm text-[#85817B] bg-[#F4F0E8] border border-[#D9D0C3] p-8">
                  No testimonials added yet.
                </p>
              ) : (
                overview.testimonials.map((t) => (
                  <div
                    key={t.id}
                    className="bg-[#FCFBF8] border border-[#D9D0C3] p-5 flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="font-editorial text-xl text-[#111111]">{t.customerName}</div>
                      <p className="text-sm text-[#191919]/85 italic">&ldquo;{t.quote}&rdquo;</p>
                      <div className="text-xs text-[#85817B]">{t.contextLabel}</div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/testimonials/${t.id}`, {
                          method: 'DELETE',
                          headers: { Authorization: `Bearer ${token}` },
                        });
                        await loadOverview(token);
                        await refresh();
                      }}
                      className="text-[#85817B] hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 7: SETTINGS & SEO */}
        {tab === 'settings' && settingsDraft && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await fetch('/api/admin/settings', {
                method: 'PUT',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(settingsDraft),
              });
              if (res.ok) {
                await loadOverview(token);
                await refresh();
                flashNotice('Store information, content & SEO settings saved.');
              }
            }}
            className="bg-[#F4F0E8] border border-[#D9D0C3] p-7 sm:p-10 space-y-8"
          >
            <h2 className="font-editorial text-3xl text-[#111111]">
              Store Details, Website Copy &amp; SEO Metadata
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {(
                [
                  { key: 'businessName', label: 'Business Name' },
                  { key: 'brandDisplay', label: 'Brand Wordmark' },
                  { key: 'primaryPhone', label: 'Primary Phone' },
                  { key: 'whatsappNumber', label: 'WhatsApp Number (digits with country code)' },
                  { key: 'landlinePhone', label: 'Landline Phone' },
                  { key: 'email', label: 'Business Email' },
                  { key: 'addressLine1', label: 'Address Line 1' },
                  { key: 'addressLine2', label: 'Address Line 2' },
                  { key: 'businessHours', label: 'Opening Hours' },
                  { key: 'googleMapsUrl', label: 'Google Maps Directions URL' },
                  { key: 'instagramUrl', label: 'Verified Instagram URL (blank hides link)' },
                  { key: 'heroHeadline', label: 'Homepage Hero Headline' },
                  { key: 'heroSubheadline', label: 'Homepage Hero Subheadline' },
                  { key: 'introHeading', label: 'Brand Intro Heading' },
                  { key: 'philosophyHeading', label: 'Philosophy Heading' },
                  { key: 'storeExperienceHeading', label: 'Store Experience Heading' },
                  { key: 'seoDefaultTitle', label: 'Default SEO Title' },
                  { key: 'seoDefaultDescription', label: 'Default SEO Meta Description' },
                ] as { key: keyof SiteSettings; label: string }[]
              ).map((field) => (
                <div key={field.key}>
                  <label className="block text-[11px] uppercase tracking-[0.12em] text-[#85817B] mb-1.5">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    value={settingsDraft[field.key]}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, [field.key]: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
                  />
                </div>
              ))}
            </div>

            <button
              type="submit"
              className="px-8 py-4 bg-[#191919] text-[#FCFBF8] text-xs tracking-[0.14em] uppercase hover:bg-[#B59A75] hover:text-[#111111] transition-colors"
            >
              Save All Store Settings
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
