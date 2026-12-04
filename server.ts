import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  UPLOADS_DIR,
  addCategory,
  addGalleryImage,
  deleteAppointment,
  deleteBrand,
  deleteCategory,
  deleteEnquiry,
  deleteGalleryImage,
  deleteProduct,
  deleteTestimonial,
  getAdminAuthStatus,
  getAdminOverview,
  getPublicBootstrap,
  saveAppointmentRequest,
  saveEnquiry,
  saveUploadedImage,
  setupInitialAdmin,
  updateAppointmentStatus,
  updateCollection,
  updateEnquiryStatus,
  updateSiteSettings,
  upsertBrand,
  upsertProduct,
  upsertTestimonial,
  verifyAdminLogin,
} from './server/store.ts';

dotenv.config();

const PORT = 3000;
const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

interface SessionPayload {
  email: string;
  role: 'admin';
  exp: number;
}

function signToken(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as SessionPayload;
    if (!parsed.exp || parsed.exp < Date.now() || parsed.role !== 'admin') return null;
    return parsed;
  } catch {
    return null;
  }
}

// Simple in-memory rate limiter for public submissions and auth attempts
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const existing = rateBuckets.get(key);
  if (!existing || existing.resetAt < now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (existing.count >= maxRequests) {
    return false;
  }
  existing.count += 1;
  return true;
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Administrator authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  (req as Request & { adminEmail?: string }).adminEmail = payload.email;
  next();
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Baseline security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '6mb' }));

  // Serve uploaded media safely
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d' }));

  // --- Health & SEO Routes ---
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'maggo-optics' });
  });

  app.get('/sitemap.xml', async (req, res) => {
    try {
      const origin = process.env.APP_URL?.replace(/\/$/, '') || `${req.protocol}://${req.get('host')}`;
      const data = await getPublicBootstrap();
      const staticPaths = [
        '/',
        '/eyewear',
        '/sunglasses',
        '/contact-lenses',
        '/optical-lenses',
        '/brands',
        '/our-story',
        '/services',
        '/our-store',
        '/contact',
        '/privacy-policy',
        '/terms',
      ];
      const productPaths = data.products.map((p) => `/product/${encodeURIComponent(p.slug)}`);
      const allUrls = [...staticPaths, ...productPaths];

      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (p) => `  <url>
    <loc>${origin}${p}</loc>
    <changefreq>${p === '/' ? 'weekly' : 'monthly'}</changefreq>
  </url>`
  )
  .join('\n')}
</urlset>`;
      res.header('Content-Type', 'application/xml');
      res.send(xml);
    } catch {
      res.status(500).send('Unable to generate sitemap');
    }
  });

  // --- Public Catalogue & Form APIs ---
  app.get('/api/bootstrap', async (_req, res) => {
    try {
      const payload = await getPublicBootstrap();
      res.json(payload);
    } catch {
      res.status(500).json({ error: 'Unable to load store catalogue.' });
    }
  });

  app.post('/api/enquiries', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`enq:${ip}`, 10, 60 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many enquiries submitted. Please try again later or reach us on WhatsApp.' });
      return;
    }
    // Simple honeypot check
    if (typeof req.body?.website === 'string' && req.body.website.trim().length > 0) {
      res.status(200).json({ ok: true });
      return;
    }

    const fullName = sanitizeText(req.body?.fullName, 120);
    const phone = sanitizeText(req.body?.phone, 32);
    const email = sanitizeText(req.body?.email, 160);
    const productId = sanitizeText(req.body?.productId, 80) || null;
    const productName = sanitizeText(req.body?.productName, 160);
    const subject = sanitizeText(req.body?.subject, 120) || 'General Enquiry';
    const message = sanitizeText(req.body?.message, 1500);

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!/^[+\d\s()-]{7,25}$/.test(phone)) {
      res.status(400).json({ error: 'Please enter a valid contact phone number.' });
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (message.length < 5) {
      res.status(400).json({ error: 'Please include a short message regarding your enquiry.' });
      return;
    }

    const saved = saveEnquiry({
      fullName,
      phone,
      email,
      productId,
      productName,
      subject,
      message,
    });
    res.status(201).json({ ok: true, enquiry: saved });
  });

  app.post('/api/appointments', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`apt:${ip}`, 8, 60 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many appointment requests. Please call +91 97170 01091 directly.' });
      return;
    }
    if (typeof req.body?.website === 'string' && req.body.website.trim().length > 0) {
      res.status(200).json({ ok: true });
      return;
    }

    const fullName = sanitizeText(req.body?.fullName, 120);
    const phone = sanitizeText(req.body?.phone, 32);
    const email = sanitizeText(req.body?.email, 160);
    const preferredDate = sanitizeText(req.body?.preferredDate, 20);
    const preferredTime = sanitizeText(req.body?.preferredTime, 40);
    const serviceRequired = sanitizeText(req.body?.serviceRequired, 120);
    const additionalMessage = sanitizeText(req.body?.additionalMessage, 1500);

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Please provide your full name.' });
      return;
    }
    if (!/^[+\d\s()-]{7,25}$/.test(phone)) {
      res.status(400).json({ error: 'Please provide a valid phone number.' });
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) {
      res.status(400).json({ error: 'Please select a preferred visit date.' });
      return;
    }
    if (!preferredTime) {
      res.status(400).json({ error: 'Please select a preferred time window.' });
      return;
    }
    if (!serviceRequired) {
      res.status(400).json({ error: 'Please select the service you are inquiring about.' });
      return;
    }

    const saved = saveAppointmentRequest({
      fullName,
      phone,
      email,
      preferredDate,
      preferredTime,
      serviceRequired,
      additionalMessage,
    });
    res.status(201).json({ ok: true, appointment: saved });
  });

  // --- Admin Authentication APIs ---
  app.get('/api/admin/auth/status', (_req, res) => {
    const status = getAdminAuthStatus();
    res.json({ mode: status.mode });
  });

  app.post('/api/admin/auth/setup', (req, res) => {
    const email = sanitizeText(req.body?.email, 160);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const result = setupInitialAdmin(email, password);
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    const token = signToken({
      email: email.trim().toLowerCase(),
      role: 'admin',
      exp: Date.now() + 12 * 60 * 60 * 1000,
    });
    res.status(201).json({ ok: true, token, email: email.trim().toLowerCase() });
  });

  app.post('/api/admin/auth/login', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`login:${ip}`, 15, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many sign-in attempts. Please wait a few minutes.' });
      return;
    }
    const email = sanitizeText(req.body?.email, 160);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const verified = verifyAdminLogin(email, password);
    if (!verified.ok || !verified.email) {
      res.status(401).json({ error: verified.error || 'Authentication failed.' });
      return;
    }
    const token = signToken({
      email: verified.email,
      role: 'admin',
      exp: Date.now() + 12 * 60 * 60 * 1000,
    });
    res.json({ ok: true, token, email: verified.email });
  });

  app.get('/api/admin/auth/me', requireAdmin, (req, res) => {
    res.json({ ok: true, email: (req as Request & { adminEmail?: string }).adminEmail });
  });

  // --- Protected Admin Management APIs ---
  app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
    const overview = await getAdminOverview();
    res.json(overview);
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const body = req.body ?? {};
    const product = upsertProduct({
      name: sanitizeText(body.name, 160),
      slug: sanitizeText(body.slug, 160),
      brandName: sanitizeText(body.brandName, 100),
      collectionSlug: sanitizeText(body.collectionSlug, 60),
      categoryName: sanitizeText(body.categoryName, 80),
      gender: body.gender,
      frameShape: sanitizeText(body.frameShape, 60),
      frameMaterial: sanitizeText(body.frameMaterial, 80),
      frameColour: sanitizeText(body.frameColour, 80),
      dimensions: sanitizeText(body.dimensions, 60),
      variants: Array.isArray(body.variants) ? body.variants : [],
      lensCompatibility: sanitizeText(body.lensCompatibility, 200),
      priceInr: body.priceInr === '' || body.priceInr === null || body.priceInr === undefined ? null : Number(body.priceInr),
      availabilityStatus: body.availabilityStatus,
      isDemo: Boolean(body.isDemo),
      isFeatured: Boolean(body.isFeatured),
      isPublished: body.isPublished !== false,
      description: sanitizeText(body.description, 1500),
      images: Array.isArray(body.images) ? body.images.filter((i: unknown) => typeof i === 'string') : [],
    });
    res.status(201).json({ ok: true, product });
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const body = req.body ?? {};
    const product = upsertProduct({
      ...body,
      id: req.params.id,
      priceInr: body.priceInr === '' || body.priceInr === null || body.priceInr === undefined ? null : Number(body.priceInr),
    });
    res.json({ ok: true, product });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const deleted = deleteProduct(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/categories', requireAdmin, (req, res) => {
    const name = sanitizeText(req.body?.name, 80);
    const collectionSlug = sanitizeText(req.body?.collectionSlug, 60);
    if (!name || !collectionSlug) {
      res.status(400).json({ error: 'Category name and collection are required.' });
      return;
    }
    const category = addCategory({
      name,
      collectionSlug,
      description: sanitizeText(req.body?.description, 240),
    });
    res.status(201).json({ ok: true, category });
  });

  app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const ok = deleteCategory(req.params.id);
    res.json({ ok });
  });

  app.post('/api/admin/brands', requireAdmin, (req, res) => {
    const name = sanitizeText(req.body?.name, 80);
    if (!name) {
      res.status(400).json({ error: 'Brand name is required.' });
      return;
    }
    const brand = upsertBrand({
      name,
      brandType: req.body?.brandType === 'optical_lens' ? 'optical_lens' : 'eyewear',
      originNote: sanitizeText(req.body?.originNote, 80),
      description: sanitizeText(req.body?.description, 400),
      availabilityNote: sanitizeText(req.body?.availabilityNote, 240),
      isPublished: req.body?.isPublished !== false,
    });
    res.status(201).json({ ok: true, brand });
  });

  app.put('/api/admin/brands/:id', requireAdmin, (req, res) => {
    const brand = upsertBrand({ ...req.body, id: req.params.id });
    res.json({ ok: true, brand });
  });

  app.delete('/api/admin/brands/:id', requireAdmin, (req, res) => {
    const ok = deleteBrand(req.params.id);
    res.json({ ok });
  });

  app.put('/api/admin/collections/:id', requireAdmin, (req, res) => {
    const updated = updateCollection(req.params.id, {
      name: req.body?.name ? sanitizeText(req.body.name, 80) : undefined,
      subtitle: req.body?.subtitle !== undefined ? sanitizeText(req.body.subtitle, 120) : undefined,
      description: req.body?.description !== undefined ? sanitizeText(req.body.description, 500) : undefined,
      isPublished: typeof req.body?.isPublished === 'boolean' ? req.body.isPublished : undefined,
    });
    if (!updated) {
      res.status(404).json({ error: 'Collection not found.' });
      return;
    }
    res.json({ ok: true, collection: updated });
  });

  app.post('/api/admin/gallery', requireAdmin, (req, res) => {
    const title = sanitizeText(req.body?.title, 120);
    const imageUrl = sanitizeText(req.body?.imageUrl, 500);
    if (!title || !imageUrl) {
      res.status(400).json({ error: 'Title and image URL are required.' });
      return;
    }
    const item = addGalleryImage({
      title,
      caption: sanitizeText(req.body?.caption, 320),
      category: req.body?.category || 'Showroom',
      imageUrl,
      isPlaceholder: Boolean(req.body?.isPlaceholder),
      isPublished: req.body?.isPublished !== false,
    });
    res.status(201).json({ ok: true, image: item });
  });

  app.delete('/api/admin/gallery/:id', requireAdmin, (req, res) => {
    const ok = deleteGalleryImage(req.params.id);
    res.json({ ok });
  });

  app.post('/api/admin/testimonials', requireAdmin, (req, res) => {
    const customerName = sanitizeText(req.body?.customerName, 100);
    const quote = sanitizeText(req.body?.quote, 600);
    if (!customerName || !quote) {
      res.status(400).json({ error: 'Customer name and verified quote are required.' });
      return;
    }
    const testimonial = upsertTestimonial({
      customerName,
      contextLabel: sanitizeText(req.body?.contextLabel, 100) || 'Verified Visitor',
      quote,
      rating: req.body?.rating ? Number(req.body.rating) : null,
      source: sanitizeText(req.body?.source, 100) || 'Verified Google Review',
      isApproved: req.body?.isApproved !== false,
    });
    res.status(201).json({ ok: true, testimonial });
  });

  app.put('/api/admin/testimonials/:id', requireAdmin, (req, res) => {
    const testimonial = upsertTestimonial({ ...req.body, id: req.params.id });
    res.json({ ok: true, testimonial });
  });

  app.delete('/api/admin/testimonials/:id', requireAdmin, (req, res) => {
    const ok = deleteTestimonial(req.params.id);
    res.json({ ok });
  });

  app.patch('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
    const status = req.body?.status;
    if (!['new', 'contacted', 'resolved'].includes(status)) {
      res.status(400).json({ error: 'Invalid status.' });
      return;
    }
    const updated = updateEnquiryStatus(req.params.id, status);
    res.json({ ok: Boolean(updated), enquiry: updated });
  });

  app.delete('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
    const ok = deleteEnquiry(req.params.id);
    res.json({ ok });
  });

  app.patch('/api/admin/appointments/:id', requireAdmin, (req, res) => {
    const status = req.body?.status;
    if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
      res.status(400).json({ error: 'Invalid appointment status.' });
      return;
    }
    const updated = updateAppointmentStatus(req.params.id, status);
    res.json({ ok: Boolean(updated), appointment: updated });
  });

  app.delete('/api/admin/appointments/:id', requireAdmin, (req, res) => {
    const ok = deleteAppointment(req.params.id);
    res.json({ ok });
  });

  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const settings = updateSiteSettings(req.body ?? {});
    res.json({ ok: true, settings });
  });

  app.post('/api/admin/upload', requireAdmin, async (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const filename = sanitizeText(req.body?.filename, 100) || 'upload.jpg';
    const result = await saveUploadedImage(dataUrl, filename);
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.status(201).json({ ok: true, url: result.url });
  });

  // --- Vite / Static Frontend Serving ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MAGGO OPTICS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start MAGGO OPTICS server:', err);
  process.exit(1);
});
