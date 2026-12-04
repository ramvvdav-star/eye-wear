import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  AppointmentRequest,
  Brand,
  Category,
  Collection,
  Enquiry,
  GalleryImage,
  Product,
  PublicBootstrapPayload,
  SiteSettings,
  Testimonial,
} from '../src/types/maggo.ts';
import {
  INITIAL_BRANDS,
  INITIAL_CATEGORIES,
  INITIAL_COLLECTIONS,
  INITIAL_GALLERY,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
} from './seedData.ts';

interface LocalDatabaseState {
  collections: Collection[];
  categories: Category[];
  brands: Brand[];
  products: Product[];
  galleryImages: GalleryImage[];
  testimonials: Testimonial[];
  enquiries: Enquiry[];
  appointmentRequests: AppointmentRequest[];
  settings: SiteSettings;
}

interface AdminAuthRecord {
  email: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'maggo-store.json');
const AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json');
export const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');

function ensureDirectories() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function getSupabaseClient(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function isSupabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL?.trim() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());
}

function createInitialState(): LocalDatabaseState {
  return {
    collections: INITIAL_COLLECTIONS,
    categories: INITIAL_CATEGORIES,
    brands: INITIAL_BRANDS,
    products: INITIAL_PRODUCTS,
    galleryImages: INITIAL_GALLERY,
    testimonials: [],
    enquiries: [],
    appointmentRequests: [],
    settings: INITIAL_SETTINGS,
  };
}

function readLocalState(): LocalDatabaseState {
  ensureDirectories();
  if (!fs.existsSync(STORE_FILE)) {
    const seed = createInitialState();
    fs.writeFileSync(STORE_FILE, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<LocalDatabaseState>;
    const fallback = createInitialState();
    return {
      collections: parsed.collections ?? fallback.collections,
      categories: parsed.categories ?? fallback.categories,
      brands: parsed.brands ?? fallback.brands,
      products: parsed.products ?? fallback.products,
      galleryImages: parsed.galleryImages ?? fallback.galleryImages,
      testimonials: parsed.testimonials ?? fallback.testimonials,
      enquiries: parsed.enquiries ?? fallback.enquiries,
      appointmentRequests: parsed.appointmentRequests ?? fallback.appointmentRequests,
      settings: { ...fallback.settings, ...(parsed.settings ?? {}) },
    };
  } catch {
    const seed = createInitialState();
    fs.writeFileSync(STORE_FILE, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
}

function writeLocalState(state: LocalDatabaseState) {
  ensureDirectories();
  fs.writeFileSync(STORE_FILE, JSON.stringify(state, null, 2), 'utf-8');
}

// --- Password Hashing & Verification ---

function hashPasswordScrypt(password: string, saltHex?: string): { hash: string; salt: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash: derived, salt };
}

function verifyPasswordScrypt(password: string, expectedHash: string, salt: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

function constantTimeStringMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    // Compare against dummy buffer to avoid leaking length differences directly
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function getAdminAuthStatus(): { mode: 'env' | 'claimed' | 'needs_setup'; configuredEmail?: string } {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass) {
    return {
      mode: 'env',
      configuredEmail: process.env.ADMIN_EMAIL?.trim() || 'admin@maggooptics.com',
    };
  }
  ensureDirectories();
  if (fs.existsSync(AUTH_FILE)) {
    try {
      const record = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf-8')) as AdminAuthRecord;
      if (record.passwordHash && record.salt && record.email) {
        return { mode: 'claimed', configuredEmail: record.email };
      }
    } catch {
      // fall through to needs_setup
    }
  }
  return { mode: 'needs_setup' };
}

export function setupInitialAdmin(email: string, password: string): { ok: boolean; error?: string } {
  const status = getAdminAuthStatus();
  if (status.mode !== 'needs_setup') {
    return { ok: false, error: 'Administrator credentials are already configured.' };
  }
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail.includes('@') || cleanEmail.length < 5) {
    return { ok: false, error: 'Please provide a valid administrator email.' };
  }
  if (password.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters.' };
  }
  const { hash, salt } = hashPasswordScrypt(password);
  const record: AdminAuthRecord = {
    email: cleanEmail,
    passwordHash: hash,
    salt,
    createdAt: new Date().toISOString(),
  };
  ensureDirectories();
  fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), 'utf-8');
  return { ok: true };
}

export function verifyAdminLogin(email: string, password: string): { ok: boolean; email?: string; error?: string } {
  const cleanEmail = email.trim().toLowerCase();
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass) {
    const expectedEmail = (process.env.ADMIN_EMAIL?.trim() || 'admin@maggooptics.com').toLowerCase();
    if (!constantTimeStringMatch(cleanEmail, expectedEmail) || !constantTimeStringMatch(password, envPass)) {
      return { ok: false, error: 'Invalid email or password.' };
    }
    return { ok: true, email: expectedEmail };
  }

  ensureDirectories();
  if (!fs.existsSync(AUTH_FILE)) {
    return { ok: false, error: 'Administrator account has not been initialized yet.' };
  }
  try {
    const record = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf-8')) as AdminAuthRecord;
    if (
      !constantTimeStringMatch(cleanEmail, record.email.toLowerCase()) ||
      !verifyPasswordScrypt(password, record.passwordHash, record.salt)
    ) {
      return { ok: false, error: 'Invalid email or password.' };
    }
    return { ok: true, email: record.email };
  } catch {
    return { ok: false, error: 'Unable to verify administrator credentials.' };
  }
}

// --- Data Operations (with Supabase sync option when configured) ---

export async function getPublicBootstrap(): Promise<PublicBootstrapPayload> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const [colRes, catRes, brRes, prodRes, galRes, testRes, setRes] = await Promise.all([
        supabase.from('collections').select('*').eq('is_published', true).order('sort_order'),
        supabase.from('categories').select('*').eq('is_active', true).order('sort_order'),
        supabase.from('brands').select('*').eq('is_published', true).order('sort_order'),
        supabase.from('products').select('*').eq('is_published', true).order('created_at', { ascending: false }),
        supabase.from('gallery_images').select('*').eq('is_published', true).order('sort_order'),
        supabase.from('testimonials').select('*').eq('is_approved', true).order('created_at', { ascending: false }),
        supabase.from('site_settings').select('*').eq('id', 'default').maybeSingle(),
      ]);

      if (!colRes.error && colRes.data && colRes.data.length > 0) {
        return {
          collections: colRes.data.map(mapCollectionRow),
          categories: (catRes.data ?? []).map(mapCategoryRow),
          brands: (brRes.data ?? []).map(mapBrandRow),
          products: (prodRes.data ?? []).map(mapProductRow),
          galleryImages: (galRes.data ?? []).map(mapGalleryRow),
          testimonials: (testRes.data ?? []).map(mapTestimonialRow),
          settings: setRes.data ? mapSettingsRow(setRes.data) : INITIAL_SETTINGS,
        };
      }
    } catch {
      // Fallback to local store if Supabase schema hasn't been executed yet
    }
  }

  const state = readLocalState();
  return {
    collections: state.collections.filter((c) => c.isPublished).sort((a, b) => a.sortOrder - b.sortOrder),
    categories: state.categories.filter((c) => c.isActive).sort((a, b) => a.sortOrder - b.sortOrder),
    brands: state.brands.filter((b) => b.isPublished).sort((a, b) => a.sortOrder - b.sortOrder),
    products: state.products.filter((p) => p.isPublished),
    galleryImages: state.galleryImages.filter((g) => g.isPublished).sort((a, b) => a.sortOrder - b.sortOrder),
    testimonials: state.testimonials.filter((t) => t.isApproved),
    settings: state.settings,
  };
}

export async function getAdminOverview() {
  const state = readLocalState();
  return {
    ...state,
    storageMode: isSupabaseConfigured() ? 'supabase_configured' : 'local_server_store',
  };
}

export function saveEnquiry(input: Omit<Enquiry, 'id' | 'status' | 'createdAt'>): Enquiry {
  const state = readLocalState();
  const item: Enquiry = {
    ...input,
    id: `enq-${crypto.randomUUID()}`,
    status: 'new',
    createdAt: new Date().toISOString(),
  };
  state.enquiries.unshift(item);
  writeLocalState(state);

  const supabase = getSupabaseClient();
  if (supabase) {
    void supabase.from('enquiries').insert({
      full_name: item.fullName,
      phone: item.phone,
      email: item.email,
      product_name: item.productName,
      subject: item.subject,
      message: item.message,
      status: item.status,
    });
  }
  return item;
}

export function saveAppointmentRequest(
  input: Omit<AppointmentRequest, 'id' | 'status' | 'createdAt'>
): AppointmentRequest {
  const state = readLocalState();
  const item: AppointmentRequest = {
    ...input,
    id: `apt-${crypto.randomUUID()}`,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  state.appointmentRequests.unshift(item);
  writeLocalState(state);

  const supabase = getSupabaseClient();
  if (supabase) {
    void supabase.from('appointment_requests').insert({
      full_name: item.fullName,
      phone: item.phone,
      email: item.email,
      preferred_date: item.preferredDate,
      preferred_time: item.preferredTime,
      service_required: item.serviceRequired,
      additional_message: item.additionalMessage,
      status: item.status,
    });
  }
  return item;
}

export function upsertProduct(payload: Partial<Product> & { id?: string }): Product {
  const state = readLocalState();
  const now = new Date().toISOString();
  if (payload.id) {
    const idx = state.products.findIndex((p) => p.id === payload.id);
    if (idx !== -1) {
      const updated: Product = {
        ...state.products[idx],
        ...payload,
        updatedAt: now,
      };
      state.products[idx] = updated;
      writeLocalState(state);
      return updated;
    }
  }
  const baseSlug = slugify(payload.slug || payload.name || 'eyewear-item');
  const uniqueSlug = state.products.some((p) => p.slug === baseSlug)
    ? `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`
    : baseSlug;

  const created: Product = {
    id: `prod-${crypto.randomUUID()}`,
    slug: uniqueSlug,
    name: payload.name || 'Untitled Eyewear',
    brandName: payload.brandName || 'MAGGO Selection',
    collectionSlug: payload.collectionSlug || 'optical-eyewear',
    categoryName: payload.categoryName || 'Unisex eyewear',
    gender: payload.gender || 'Unisex',
    frameShape: payload.frameShape || 'Classic',
    frameMaterial: payload.frameMaterial || 'Acetate',
    frameColour: payload.frameColour || 'Charcoal',
    dimensions: payload.dimensions || '',
    variants: payload.variants ?? [],
    lensCompatibility: payload.lensCompatibility || 'Prescription Ready',
    priceInr: payload.priceInr ?? null,
    availabilityStatus: payload.availabilityStatus || 'Enquire in store',
    isDemo: payload.isDemo ?? false,
    isFeatured: payload.isFeatured ?? false,
    isPublished: payload.isPublished ?? true,
    description: payload.description || '',
    images:
      payload.images && payload.images.length > 0
        ? payload.images
        : ['/src/assets/images/collection_optical_frames_1796374073120.jpg'],
    createdAt: now,
    updatedAt: now,
  };
  state.products.unshift(created);
  writeLocalState(state);
  return created;
}

export function deleteProduct(id: string): boolean {
  const state = readLocalState();
  const next = state.products.filter((p) => p.id !== id);
  if (next.length === state.products.length) return false;
  state.products = next;
  writeLocalState(state);
  return true;
}

export function addCategory(input: { name: string; collectionSlug: string; description?: string }): Category {
  const state = readLocalState();
  const cat: Category = {
    id: `cat-${crypto.randomUUID()}`,
    slug: slugify(`${input.collectionSlug}-${input.name}`),
    name: input.name,
    collectionSlug: input.collectionSlug,
    description: input.description || '',
    sortOrder: state.categories.length + 1,
    isActive: true,
  };
  state.categories.push(cat);
  writeLocalState(state);
  return cat;
}

export function deleteCategory(id: string): boolean {
  const state = readLocalState();
  const next = state.categories.filter((c) => c.id !== id);
  if (next.length === state.categories.length) return false;
  state.categories = next;
  writeLocalState(state);
  return true;
}

export function upsertBrand(payload: Partial<Brand> & { id?: string }): Brand {
  const state = readLocalState();
  if (payload.id) {
    const idx = state.brands.findIndex((b) => b.id === payload.id);
    if (idx !== -1) {
      const updated = { ...state.brands[idx], ...payload };
      state.brands[idx] = updated;
      writeLocalState(state);
      return updated;
    }
  }
  const created: Brand = {
    id: `br-${crypto.randomUUID()}`,
    slug: slugify(payload.name || 'brand'),
    name: payload.name || 'New Brand',
    brandType: payload.brandType || 'eyewear',
    originNote: payload.originNote || '',
    description: payload.description || '',
    availabilityNote: payload.availabilityNote || 'Enquire for current in-store availability',
    isFeatured: payload.isFeatured ?? true,
    isPublished: payload.isPublished ?? true,
    sortOrder: state.brands.length + 1,
  };
  state.brands.push(created);
  writeLocalState(state);
  return created;
}

export function deleteBrand(id: string): boolean {
  const state = readLocalState();
  const next = state.brands.filter((b) => b.id !== id);
  if (next.length === state.brands.length) return false;
  state.brands = next;
  writeLocalState(state);
  return true;
}

export function updateCollection(id: string, patch: Partial<Collection>): Collection | null {
  const state = readLocalState();
  const idx = state.collections.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  state.collections[idx] = { ...state.collections[idx], ...patch };
  writeLocalState(state);
  return state.collections[idx];
}

export function addGalleryImage(input: Omit<GalleryImage, 'id' | 'sortOrder'>): GalleryImage {
  const state = readLocalState();
  const created: GalleryImage = {
    ...input,
    id: `gal-${crypto.randomUUID()}`,
    sortOrder: state.galleryImages.length + 1,
  };
  state.galleryImages.unshift(created);
  writeLocalState(state);
  return created;
}

export function deleteGalleryImage(id: string): boolean {
  const state = readLocalState();
  const next = state.galleryImages.filter((g) => g.id !== id);
  if (next.length === state.galleryImages.length) return false;
  state.galleryImages = next;
  writeLocalState(state);
  return true;
}

export function upsertTestimonial(payload: Partial<Testimonial> & { id?: string }): Testimonial {
  const state = readLocalState();
  if (payload.id) {
    const idx = state.testimonials.findIndex((t) => t.id === payload.id);
    if (idx !== -1) {
      state.testimonials[idx] = { ...state.testimonials[idx], ...payload };
      writeLocalState(state);
      return state.testimonials[idx];
    }
  }
  const created: Testimonial = {
    id: `test-${crypto.randomUUID()}`,
    customerName: payload.customerName || 'Verified Customer',
    contextLabel: payload.contextLabel || 'Store Visitor',
    quote: payload.quote || '',
    rating: payload.rating ?? null,
    source: payload.source || 'Verified Google Review',
    isApproved: payload.isApproved ?? true,
    createdAt: new Date().toISOString(),
  };
  state.testimonials.unshift(created);
  writeLocalState(state);
  return created;
}

export function deleteTestimonial(id: string): boolean {
  const state = readLocalState();
  const next = state.testimonials.filter((t) => t.id !== id);
  if (next.length === state.testimonials.length) return false;
  state.testimonials = next;
  writeLocalState(state);
  return true;
}

export function updateEnquiryStatus(id: string, status: Enquiry['status']): Enquiry | null {
  const state = readLocalState();
  const idx = state.enquiries.findIndex((e) => e.id === id);
  if (idx === -1) return null;
  state.enquiries[idx].status = status;
  writeLocalState(state);
  return state.enquiries[idx];
}

export function deleteEnquiry(id: string): boolean {
  const state = readLocalState();
  const next = state.enquiries.filter((e) => e.id !== id);
  if (next.length === state.enquiries.length) return false;
  state.enquiries = next;
  writeLocalState(state);
  return true;
}

export function updateAppointmentStatus(
  id: string,
  status: AppointmentRequest['status']
): AppointmentRequest | null {
  const state = readLocalState();
  const idx = state.appointmentRequests.findIndex((a) => a.id === id);
  if (idx === -1) return null;
  state.appointmentRequests[idx].status = status;
  writeLocalState(state);
  return state.appointmentRequests[idx];
}

export function deleteAppointment(id: string): boolean {
  const state = readLocalState();
  const next = state.appointmentRequests.filter((a) => a.id !== id);
  if (next.length === state.appointmentRequests.length) return false;
  state.appointmentRequests = next;
  writeLocalState(state);
  return true;
}

export function updateSiteSettings(patch: Partial<SiteSettings>): SiteSettings {
  const state = readLocalState();
  state.settings = { ...state.settings, ...patch };
  writeLocalState(state);
  return state.settings;
}

export async function saveUploadedImage(
  base64DataUrl: string,
  originalName: string
): Promise<{ ok: boolean; url?: string; error?: string }> {
  const match = /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(base64DataUrl);
  if (!match) {
    return { ok: false, error: 'Only PNG, JPEG, or WebP images are permitted.' };
  }
  const mime = match[1];
  const ext = mime === 'image/png' ? '.png' : mime === 'image/webp' ? '.webp' : '.jpg';
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.byteLength > 4 * 1024 * 1024) {
    return { ok: false, error: 'Image size exceeds the 4 MB upload limit.' };
  }

  const safeBase = slugify(path.basename(originalName, path.extname(originalName))).slice(0, 40) || 'image';
  const filename = `${safeBase}-${crypto.randomUUID().slice(0, 8)}${ext}`;

  const supabase = getSupabaseClient();
  if (supabase) {
    const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || 'maggo-media';
    const { error } = await supabase.storage.from(bucket).upload(filename, buffer, {
      contentType: mime,
      upsert: false,
    });
    if (!error) {
      const { data } = supabase.storage.from(bucket).getPublicUrl(filename);
      if (data?.publicUrl) {
        return { ok: true, url: data.publicUrl };
      }
    }
  }

  ensureDirectories();
  const resolvedPath = path.resolve(UPLOADS_DIR, filename);
  if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
    return { ok: false, error: 'Invalid upload destination.' };
  }
  fs.writeFileSync(resolvedPath, buffer);
  return { ok: true, url: `/uploads/${filename}` };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// --- Supabase Row Mappers ---
function mapCollectionRow(row: Record<string, unknown>): Collection {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    subtitle: String(row.subtitle ?? ''),
    description: String(row.description ?? ''),
    heroImage: String(row.hero_image ?? ''),
    sortOrder: Number(row.sort_order ?? 0),
    isPublished: Boolean(row.is_published ?? true),
  };
}

function mapCategoryRow(row: Record<string, unknown>): Category {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    collectionSlug: String(row.collection_slug),
    description: String(row.description ?? ''),
    sortOrder: Number(row.sort_order ?? 0),
    isActive: Boolean(row.is_active ?? true),
  };
}

function mapBrandRow(row: Record<string, unknown>): Brand {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    brandType: row.brand_type === 'optical_lens' ? 'optical_lens' : 'eyewear',
    originNote: String(row.origin_note ?? ''),
    description: String(row.description ?? ''),
    availabilityNote: String(row.availability_note ?? ''),
    isFeatured: Boolean(row.is_featured ?? true),
    isPublished: Boolean(row.is_published ?? true),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

function mapProductRow(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    brandName: String(row.brand_name),
    collectionSlug: String(row.collection_slug),
    categoryName: String(row.category_name),
    gender: (row.gender as Product['gender']) || 'Unisex',
    frameShape: String(row.frame_shape ?? ''),
    frameMaterial: String(row.frame_material ?? ''),
    frameColour: String(row.frame_colour ?? ''),
    dimensions: String(row.dimensions ?? ''),
    variants: Array.isArray(row.variants) ? (row.variants as Product['variants']) : [],
    lensCompatibility: String(row.lens_compatibility ?? ''),
    priceInr: row.price_inr !== null && row.price_inr !== undefined ? Number(row.price_inr) : null,
    availabilityStatus: (row.availability_status as Product['availabilityStatus']) || 'Enquire in store',
    isDemo: Boolean(row.is_demo ?? false),
    isFeatured: Boolean(row.is_featured ?? false),
    isPublished: Boolean(row.is_published ?? true),
    description: String(row.description ?? ''),
    images: Array.isArray(row.images) ? (row.images as string[]) : [],
    createdAt: String(row.created_at ?? new Date().toISOString()),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
  };
}

function mapGalleryRow(row: Record<string, unknown>): GalleryImage {
  return {
    id: String(row.id),
    title: String(row.title),
    caption: String(row.caption ?? ''),
    category: (row.category as GalleryImage['category']) || 'Showroom',
    imageUrl: String(row.image_url),
    isPlaceholder: Boolean(row.is_placeholder ?? false),
    sortOrder: Number(row.sort_order ?? 0),
    isPublished: Boolean(row.is_published ?? true),
  };
}

function mapTestimonialRow(row: Record<string, unknown>): Testimonial {
  return {
    id: String(row.id),
    customerName: String(row.customer_name),
    contextLabel: String(row.context_label ?? ''),
    quote: String(row.quote),
    rating: row.rating !== null && row.rating !== undefined ? Number(row.rating) : null,
    source: String(row.source ?? ''),
    isApproved: Boolean(row.is_approved ?? false),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

function mapSettingsRow(row: Record<string, unknown>): SiteSettings {
  return {
    ...INITIAL_SETTINGS,
    businessName: String(row.business_name ?? INITIAL_SETTINGS.businessName),
    brandDisplay: String(row.brand_display ?? INITIAL_SETTINGS.brandDisplay),
    addressLine1: String(row.address_line_1 ?? INITIAL_SETTINGS.addressLine1),
    addressLine2: String(row.address_line_2 ?? INITIAL_SETTINGS.addressLine2),
    primaryPhone: String(row.primary_phone ?? INITIAL_SETTINGS.primaryPhone),
    whatsappNumber: String(row.whatsapp_number ?? INITIAL_SETTINGS.whatsappNumber),
    landlinePhone: String(row.landline_phone ?? INITIAL_SETTINGS.landlinePhone),
    email: String(row.email ?? INITIAL_SETTINGS.email),
    websiteUrl: String(row.website_url ?? INITIAL_SETTINGS.websiteUrl),
    businessHours: String(row.business_hours ?? INITIAL_SETTINGS.businessHours),
    googleMapsUrl: String(row.google_maps_url ?? INITIAL_SETTINGS.googleMapsUrl),
    instagramUrl: String(row.instagram_url ?? INITIAL_SETTINGS.instagramUrl),
    heroHeadline: String(row.hero_headline ?? INITIAL_SETTINGS.heroHeadline),
    heroSubheadline: String(row.hero_subheadline ?? INITIAL_SETTINGS.heroSubheadline),
    seoDefaultTitle: String(row.seo_default_title ?? INITIAL_SETTINGS.seoDefaultTitle),
    seoDefaultDescription: String(row.seo_default_description ?? INITIAL_SETTINGS.seoDefaultDescription),
  };
}
