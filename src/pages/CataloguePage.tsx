import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageShellTransition } from '../components/MotionPrimitives';
import { PageMeta } from '../components/PageMeta';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

interface CataloguePageProps {
  collectionSlug: 'optical-eyewear' | 'sunglasses' | 'contact-lenses' | 'optical-lenses';
  pageTitle: string;
  metaTitle: string;
  metaDescription: string;
}

const ITEMS_PER_PAGE = 9;

export function CataloguePage({
  collectionSlug,
  pageTitle,
  metaTitle,
  metaDescription,
}: CataloguePageProps) {
  const { data, loading } = useStore();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [selectedGender, setSelectedGender] = useState('all');
  const [selectedShape, setSelectedShape] = useState('all');
  const [selectedMaterial, setSelectedMaterial] = useState('all');
  const [selectedColour, setSelectedColour] = useState('all');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [sortBy, setSortBy] = useState<'featured' | 'name-asc' | 'price-asc' | 'price-desc'>('featured');
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Reset filters when switching collection route
  useEffect(() => {
    setSearch('');
    setSelectedCategory('all');
    setSelectedBrand('all');
    setSelectedGender('all');
    setSelectedShape('all');
    setSelectedMaterial('all');
    setSelectedColour('all');
    setMaxPrice('');
    setSortBy('featured');
    setPage(1);
  }, [collectionSlug]);

  const collection = data?.collections.find((c) => c.slug === collectionSlug);
  const categories = useMemo(
    () => (data?.categories ?? []).filter((c) => c.collectionSlug === collectionSlug),
    [data?.categories, collectionSlug]
  );

  const collectionProducts = useMemo(
    () => (data?.products ?? []).filter((p) => p.collectionSlug === collectionSlug),
    [data?.products, collectionSlug]
  );

  const filterOptions = useMemo(() => {
    const brands = Array.from(new Set(collectionProducts.map((p) => p.brandName))).sort();
    const shapes = Array.from(new Set(collectionProducts.map((p) => p.frameShape).filter(Boolean))).sort();
    const materials = Array.from(new Set(collectionProducts.map((p) => p.frameMaterial).filter(Boolean))).sort();
    const colours = Array.from(new Set(collectionProducts.map((p) => p.frameColour).filter(Boolean))).sort();
    const hasPrices = collectionProducts.some((p) => p.priceInr !== null);
    return { brands, shapes, materials, colours, hasPrices };
  }, [collectionProducts]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const maxP = maxPrice.trim() ? Number(maxPrice) : null;

    const list = collectionProducts.filter((p) => {
      if (q) {
        const hay = `${p.name} ${p.brandName} ${p.categoryName} ${p.frameMaterial} ${p.frameColour} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selectedCategory !== 'all' && p.categoryName.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }
      if (selectedBrand !== 'all' && p.brandName !== selectedBrand) return false;
      if (selectedGender !== 'all' && p.gender !== selectedGender) return false;
      if (selectedShape !== 'all' && p.frameShape !== selectedShape) return false;
      if (selectedMaterial !== 'all' && p.frameMaterial !== selectedMaterial) return false;
      if (selectedColour !== 'all' && p.frameColour !== selectedColour) return false;
      if (maxP !== null && !Number.isNaN(maxP) && p.priceInr !== null && p.priceInr > maxP) {
        return false;
      }
      return true;
    });

    if (sortBy === 'name-asc') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => (a.priceInr ?? Number.MAX_SAFE_INTEGER) - (b.priceInr ?? Number.MAX_SAFE_INTEGER));
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => (b.priceInr ?? -1) - (a.priceInr ?? -1));
    }
    return [...list].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }, [
    collectionProducts,
    search,
    selectedCategory,
    selectedBrand,
    selectedGender,
    selectedShape,
    selectedMaterial,
    selectedColour,
    maxPrice,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const hasActiveFilter =
    search !== '' ||
    selectedCategory !== 'all' ||
    selectedBrand !== 'all' ||
    selectedGender !== 'all' ||
    selectedShape !== 'all' ||
    selectedMaterial !== 'all' ||
    selectedColour !== 'all' ||
    maxPrice !== '';

  const resetFilters = () => {
    setSearch('');
    setSelectedCategory('all');
    setSelectedBrand('all');
    setSelectedGender('all');
    setSelectedShape('all');
    setSelectedMaterial('all');
    setSelectedColour('all');
    setMaxPrice('');
    setPage(1);
  };

  const whatsapp = data?.settings?.whatsappNumber || '919717001091';

  return (
    <PageShellTransition>
      <PageMeta title={metaTitle} description={metaDescription} />

      {/* Editorial Collection Header */}
      <section className="bg-[#F4F0E8] border-b border-[#D9D0C3] py-14 sm:py-20">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs tracking-[0.2em] uppercase text-[#B59A75]">
              MAGGO OPTICS · Collection
            </p>
            <h1 className="font-editorial text-4xl sm:text-6xl text-[#111111]">
              {collection?.name || pageTitle}
            </h1>
            <p className="text-base text-[#191919]/80 leading-relaxed">
              {collection?.description || metaDescription}
            </p>
            <p className="text-xs text-[#85817B] pt-1">
              Proposed catalogue categories &amp; demonstration items are shown below; current in-store
              availability is managed by our showroom team and confirmed on enquiry.
            </p>
          </div>

          {/* Interactive Category Quick-Tabs */}
          {categories.length > 0 && (
            <div className="mt-8 flex items-center gap-2 overflow-x-auto pb-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setPage(1);
                }}
                className={`px-4 py-2 text-xs tracking-[0.06em] whitespace-nowrap shrink-0 border transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-[#191919] text-[#FCFBF8] border-[#191919]'
                    : 'bg-[#FCFBF8] text-[#191919] border-[#D9D0C3] hover:border-[#B59A75]'
                }`}
              >
                All {pageTitle}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.name);
                    setPage(1);
                  }}
                  className={`px-4 py-2 text-xs tracking-[0.06em] whitespace-nowrap shrink-0 border transition-colors ${
                    selectedCategory === cat.name
                      ? 'bg-[#191919] text-[#FCFBF8] border-[#191919]'
                      : 'bg-[#FCFBF8] text-[#191919] border-[#D9D0C3] hover:border-[#B59A75]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Search, Filters & Product Grid */}
      <section className="py-12 sm:py-16 bg-[#FCFBF8]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 space-y-8">
          {/* Control Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#D9D0C3]">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative flex-1 min-w-[240px] max-w-md">
                <Search className="w-4 h-4 text-[#85817B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder={`Search ${pageTitle.toLowerCase()}...`}
                  aria-label={`Search ${pageTitle}`}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#F4F0E8] border border-[#D9D0C3] text-sm text-[#191919] placeholder:text-[#85817B] focus:border-[#B59A75] focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => setFiltersOpen((v) => !v)}
                className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#D9D0C3] bg-[#FCFBF8] text-xs tracking-[0.1em] uppercase text-[#191919] hover:border-[#B59A75] transition-colors whitespace-nowrap"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{filtersOpen ? 'Hide Filters' : 'Filter Specs'}</span>
              </button>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 text-xs text-[#85817B] hover:text-[#111111] underline underline-offset-4"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div className="flex items-center justify-between md:justify-end gap-5 text-xs text-[#85817B]">
              <span className="tabular-nums">
                {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                aria-label="Sort products"
                className="bg-[#F4F0E8] border border-[#D9D0C3] px-3 py-2 text-xs text-[#191919] focus:border-[#B59A75] focus:outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="name-asc">Sort: Name A–Z</option>
                <option value="price-asc">Sort: Price Low to High</option>
                <option value="price-desc">Sort: Price High to Low</option>
              </select>
            </div>
          </div>

          {/* Expandable Filter Panel */}
          {filtersOpen && (
            <div className="bg-[#F4F0E8] border border-[#D9D0C3] p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.12em] text-[#85817B] mb-1.5">
                  Brand / Line
                </label>
                <select
                  value={selectedBrand}
                  onChange={(e) => {
                    setSelectedBrand(e.target.value);
                    setPage(1);
                  }}
                  className="w-full bg-[#FCFBF8] border border-[#D9D0C3] px-3 py-2 text-xs text-[#191919]"
                >
                  <option value="all">All Brands</option>
                  {filterOptions.brands.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.12em] text-[#85817B] mb-1.5">
                  Fit / Gender
                </label>
                <select
                  value={selectedGender}
                  onChange={(e) => {
                    setSelectedGender(e.target.value);
                    setPage(1);
                  }}
                  className="w-full bg-[#FCFBF8] border border-[#D9D0C3] px-3 py-2 text-xs text-[#191919]"
                >
                  <option value="all">All Fits</option>
                  <option value="Men">Men</option>
                  <option value="Women">Women</option>
                  <option value="Unisex">Unisex</option>
                  <option value="Kids">Kids</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.12em] text-[#85817B] mb-1.5">
                  Shape / Type
                </label>
                <select
                  value={selectedShape}
                  onChange={(e) => {
                    setSelectedShape(e.target.value);
                    setPage(1);
                  }}
                  className="w-full bg-[#FCFBF8] border border-[#D9D0C3] px-3 py-2 text-xs text-[#191919]"
                >
                  <option value="all">All Shapes</option>
                  {filterOptions.shapes.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.12em] text-[#85817B] mb-1.5">
                  Material
                </label>
                <select
                  value={selectedMaterial}
                  onChange={(e) => {
                    setSelectedMaterial(e.target.value);
                    setPage(1);
                  }}
                  className="w-full bg-[#FCFBF8] border border-[#D9D0C3] px-3 py-2 text-xs text-[#191919]"
                >
                  <option value="all">All Materials</option>
                  {filterOptions.materials.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.12em] text-[#85817B] mb-1.5">
                  Colour
                </label>
                <select
                  value={selectedColour}
                  onChange={(e) => {
                    setSelectedColour(e.target.value);
                    setPage(1);
                  }}
                  className="w-full bg-[#FCFBF8] border border-[#D9D0C3] px-3 py-2 text-xs text-[#191919]"
                >
                  <option value="all">All Colours</option>
                  {filterOptions.colours.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.12em] text-[#85817B] mb-1.5">
                  {filterOptions.hasPrices ? 'Max Price (₹)' : 'Pricing'}
                </label>
                {filterOptions.hasPrices ? (
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={maxPrice}
                    onChange={(e) => {
                      setMaxPrice(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Any price"
                    className="w-full bg-[#FCFBF8] border border-[#D9D0C3] px-3 py-2 text-xs text-[#191919] tabular-nums"
                  />
                ) : (
                  <div className="px-3 py-2 text-xs text-[#85817B] bg-[#FCFBF8] border border-[#D9D0C3]/70">
                    Price on Enquiry
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Product Grid / States */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-96 bg-[#F4F0E8] animate-pulse" />
              ))}
            </div>
          ) : paginatedProducts.length === 0 ? (
            <div className="bg-[#F4F0E8] border border-[#D9D0C3] p-12 text-center space-y-4">
              <h2 className="font-editorial text-3xl text-[#111111]">
                No Matching Pieces Found
              </h2>
              <p className="text-sm text-[#85817B] max-w-md mx-auto">
                No pieces match your current filter selection. Clear your filters or contact our
                Vikaspuri showroom directly for personalised frame recommendations.
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-4">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-6 py-3 bg-[#191919] text-[#FCFBF8] text-xs tracking-[0.12em] uppercase hover:bg-[#B59A75] hover:text-[#111111] transition-colors"
                >
                  Clear Filters
                </button>
                <Link
                  to="/contact"
                  className="px-6 py-3 border border-[#191919] text-[#191919] text-xs tracking-[0.12em] uppercase hover:bg-[#191919] hover:text-[#FCFBF8] transition-colors"
                >
                  Ask Our Opticians
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {paginatedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    whatsappNumber={whatsapp}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pt-8 border-t border-[#D9D0C3] flex items-center justify-center gap-2">
                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        setPage(n);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`w-10 h-10 text-xs tabular-nums border transition-colors ${
                        currentPage === n
                          ? 'bg-[#191919] text-[#FCFBF8] border-[#191919]'
                          : 'bg-[#FCFBF8] text-[#191919] border-[#D9D0C3] hover:border-[#B59A75]'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </PageShellTransition>
  );
}
