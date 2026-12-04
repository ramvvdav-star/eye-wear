import { ArrowLeft, Check, MessageCircle } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { PageShellTransition } from '../components/MotionPrimitives';
import { PageMeta } from '../components/PageMeta';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { buildProductWhatsappMessage, buildWhatsappUrl } from '../utils/whatsapp';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data, loading } = useStore();
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);

  // In-page enquiry form state
  const [showEnquiryForm, setShowEnquiryForm] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<{ ok?: boolean; text?: string }>({});

  useEffect(() => {
    setActiveImgIdx(0);
    setSelectedVariantIdx(0);
    setShowEnquiryForm(false);
    setSubmitState({});
  }, [slug]);

  const product = data?.products.find((p) => p.slug === slug);
  const settings = data?.settings;
  const whatsapp = settings?.whatsappNumber || '919717001091';

  if (loading) {
    return (
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-20">
        <div className="h-[500px] bg-[#F4F0E8] animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <PageShellTransition>
        <PageMeta
          title="Product Not Found | Maggo Optics"
          description="The requested eyewear item could not be located in our current showcase."
        />
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-28 text-center space-y-5">
          <h1 className="font-editorial text-4xl text-[#111111]">Piece Not Found</h1>
          <p className="text-sm text-[#85817B]">
            This eyewear piece may have been archived or updated. Explore our current collections.
          </p>
          <Link
            to="/eyewear"
            className="inline-block px-6 py-3 bg-[#191919] text-[#FCFBF8] text-xs tracking-[0.14em] uppercase"
          >
            Return to Eyewear
          </Link>
        </div>
      </PageShellTransition>
    );
  }

  const productUrl =
    typeof window !== 'undefined' ? window.location.href : `/product/${product.slug}`;
  const selectedVariant = product.variants[selectedVariantIdx];
  const enquiryTitle = selectedVariant
    ? `${product.name} (${selectedVariant.label})`
    : product.name;
  const waHref = buildWhatsappUrl(
    whatsapp,
    buildProductWhatsappMessage(enquiryTitle, productUrl)
  );

  const collectionRoute =
    product.collectionSlug === 'optical-eyewear'
      ? '/eyewear'
      : product.collectionSlug === 'sunglasses'
      ? '/sunglasses'
      : product.collectionSlug === 'contact-lenses'
      ? '/contact-lenses'
      : '/optical-lenses';

  const related = (data?.products ?? [])
    .filter((p) => p.collectionSlug === product.collectionSlug && p.id !== product.id)
    .slice(0, 3);

  async function handleEnquirySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return;
    setSubmitting(true);
    setSubmitState({});
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          phone,
          email,
          productId: product.id,
          productName: enquiryTitle,
          subject: `Product Enquiry: ${enquiryTitle}`,
          message:
            message.trim() ||
            `I would like to check in-store availability and lens options for ${enquiryTitle}.`,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setSubmitState({ ok: false, text: json.error || 'Could not submit enquiry.' });
      } else {
        setSubmitState({
          ok: true,
          text: 'Your enquiry has been received by our Vikaspuri showroom team.',
        });
        setFullName('');
        setPhone('');
        setEmail('');
        setMessage('');
      }
    } catch {
      setSubmitState({ ok: false, text: 'Network error. Please reach us directly on WhatsApp.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageShellTransition>
      <PageMeta
        title={`${product.name} | Maggo Optics Vikaspuri`}
        description={product.description || `${product.name} by ${product.brandName} at Maggo Optics, Vikaspuri.`}
      />

      <section className="py-10 sm:py-16 bg-[#FCFBF8]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
          {/* Breadcrumb */}
          <div className="mb-8 flex items-center gap-3 text-xs tracking-[0.08em] uppercase text-[#85817B]">
            <Link
              to={collectionRoute}
              className="inline-flex items-center gap-1.5 text-[#191919] hover:text-[#B59A75] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Collection</span>
            </Link>
            <span aria-hidden="true">/</span>
            <span>{product.categoryName}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Sticky Gallery Left */}
            <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
              <div className="aspect-[4/3] bg-[#F4F0E8] border border-[#D9D0C3]/80 overflow-hidden">
                <ImageWithFallback
                  src={product.images[activeImgIdx] || product.images[0]}
                  alt={`${product.name} view ${activeImgIdx + 1}`}
                  fallbackTitle={product.name}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </div>

              {product.images.length > 1 && (
                <div className="grid grid-cols-4 gap-3">
                  {product.images.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setActiveImgIdx(idx)}
                      className={`aspect-[4/3] border overflow-hidden transition-colors ${
                        activeImgIdx === idx ? 'border-[#191919]' : 'border-[#D9D0C3] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <ImageWithFallback
                        src={img}
                        alt={`${product.name} thumbnail ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Contiguous Detail Module Right */}
            <div className="lg:col-span-5 space-y-7 bg-[#F4F0E8] border border-[#D9D0C3] p-7 sm:p-9">
              <div className="space-y-2 border-b border-[#D9D0C3] pb-6">
                <div className="flex flex-wrap items-center gap-2 text-xs tracking-[0.14em] uppercase text-[#85817B]">
                  <span>{product.brandName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#191919]">
                    {product.isDemo ? 'Showcase Demonstration Item' : product.availabilityStatus}
                  </span>
                </div>
                <h1 className="font-editorial text-3xl sm:text-4xl text-[#111111]">
                  {product.name}
                </h1>
                <div className="pt-2 text-lg text-[#191919] tabular-nums">
                  {product.priceInr !== null ? (
                    <span className="font-medium">₹{product.priceInr.toLocaleString('en-IN')}</span>
                  ) : (
                    <span className="text-sm text-[#85817B]">
                      Pricing &amp; lens package confirmed on store or WhatsApp enquiry
                    </span>
                  )}
                </div>
              </div>

              <p className="text-[15px] leading-relaxed text-[#191919]/85">
                {product.description}
              </p>

              {/* Variant Selection */}
              {product.variants.length > 0 && (
                <div className="space-y-3">
                  <div className="text-xs tracking-[0.12em] uppercase text-[#85817B]">
                    Finish:{' '}
                    <span className="text-[#191919]">
                      {selectedVariant?.label || product.frameColour}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {product.variants.map((variant, idx) => (
                      <button
                        key={variant.label}
                        type="button"
                        onClick={() => setSelectedVariantIdx(idx)}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs border transition-colors ${
                          selectedVariantIdx === idx
                            ? 'border-[#191919] bg-[#FCFBF8] text-[#111111]'
                            : 'border-[#D9D0C3] bg-transparent text-[#85817B] hover:border-[#B59A75]'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: variant.colourHex }}
                        />
                        <span>{variant.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Specifications Table */}
              <div className="border-t border-[#D9D0C3] pt-5 space-y-2.5 text-sm">
                {[
                  { label: 'Category', value: product.categoryName },
                  { label: 'Target Fit', value: product.gender },
                  { label: 'Shape / Style', value: product.frameShape },
                  { label: 'Material', value: product.frameMaterial },
                  { label: 'Colour', value: product.frameColour },
                  { label: 'Dimensions', value: product.dimensions || 'Fitted in store' },
                  { label: 'Lens Compatibility', value: product.lensCompatibility },
                ].map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-start justify-between gap-4 py-1.5 border-b border-[#D9D0C3]/50 last:border-b-0"
                  >
                    <span className="text-[#85817B] text-xs uppercase tracking-[0.08em] shrink-0">
                      {spec.label}
                    </span>
                    <span className="text-right text-[#191919] tabular-nums">{spec.value}</span>
                  </div>
                ))}
              </div>

              {/* Primary Discovery & Enquiry Actions (No Fake Cart/Checkout) */}
              <div className="space-y-3 pt-2">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-4 px-6 bg-[#191919] text-[#FCFBF8] text-xs tracking-[0.14em] uppercase font-medium flex items-center justify-center gap-2.5 hover:bg-[#B59A75] hover:text-[#111111] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Enquire on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => setShowEnquiryForm((v) => !v)}
                  className="w-full py-3.5 px-6 border border-[#191919] text-[#191919] text-xs tracking-[0.14em] uppercase hover:bg-[#FCFBF8] transition-colors"
                >
                  {showEnquiryForm ? 'Close Enquiry Form' : 'Request In-Store Viewing'}
                </button>
              </div>

              {/* Inline Enquiry Form */}
              {showEnquiryForm && (
                <form
                  onSubmit={handleEnquirySubmit}
                  className="pt-4 border-t border-[#D9D0C3] space-y-4"
                >
                  <h2 className="font-editorial text-2xl text-[#111111]">
                    Send Store Enquiry
                  </h2>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full Name *"
                    className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
                  />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone / WhatsApp Number *"
                    className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm tabular-nums"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email (optional)"
                    className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
                  />
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Preferred frame colour, prescription notes, or questions..."
                    className="w-full px-3.5 py-2.5 bg-[#FCFBF8] border border-[#D9D0C3] text-sm"
                  />
                  {submitState.text && (
                    <div
                      className={`p-3 text-xs flex items-center gap-2 border ${
                        submitState.ok
                          ? 'bg-[#FCFBF8] border-[#B59A75] text-[#191919]'
                          : 'bg-[#FCFBF8] border-red-700/50 text-red-900'
                      }`}
                    >
                      {submitState.ok && <Check className="w-4 h-4 text-[#B59A75] shrink-0" />}
                      <span>{submitState.text}</span>
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 bg-[#111111] text-[#FCFBF8] text-xs tracking-[0.14em] uppercase disabled:opacity-60"
                  >
                    {submitting ? 'Sending...' : 'Submit Store Enquiry'}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Related Pieces */}
          {related.length > 0 && (
            <div className="mt-20 pt-14 border-t border-[#D9D0C3]">
              <h2 className="font-editorial text-3xl text-[#111111] mb-8">
                More From This Collection
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
                {related.map((item) => (
                  <ProductCard
                    key={item.id}
                    product={item}
                    whatsappNumber={whatsapp}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </PageShellTransition>
  );
}
