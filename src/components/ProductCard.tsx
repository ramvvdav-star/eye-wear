import { Link } from 'react-router-dom';
import type { Product } from '../types/maggo';
import { buildProductWhatsappMessage, buildWhatsappUrl } from '../utils/whatsapp';
import { ImageWithFallback } from './ImageWithFallback';

interface ProductCardProps {
  product: Product;
  whatsappNumber: string;
}

export function ProductCard({ product, whatsappNumber }: ProductCardProps) {
  const productUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/product/${product.slug}`
      : `/product/${product.slug}`;
  const waHref = buildWhatsappUrl(
    whatsappNumber,
    buildProductWhatsappMessage(product.name, productUrl)
  );

  const primaryImage = product.images[0];

  return (
    <article className="group flex flex-col bg-[#F4F0E8] border border-[#D9D0C3]/70 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B59A75]">
      <Link
        to={`/product/${product.slug}`}
        className="block aspect-[4/3] overflow-hidden bg-[#EAE4D8]"
      >
        <ImageWithFallback
          src={primaryImage}
          alt={`${product.name} — ${product.brandName}`}
          fallbackTitle={product.name}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </Link>

      <div className="p-6 flex flex-col flex-1 justify-between gap-5">
        <div className="space-y-2">
          {/* Clean unboxed metadata with typographic separators */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] tracking-[0.1em] uppercase text-[#85817B]">
            <span>{product.brandName}</span>
            <span aria-hidden="true">·</span>
            <span>{product.isDemo ? 'Showcase Demo' : product.availabilityStatus}</span>
          </div>

          <Link to={`/product/${product.slug}`} className="block">
            <h3 className="font-editorial text-[22px] leading-snug text-[#191919] group-hover:text-[#111111]">
              {product.name}
            </h3>
          </Link>

          <p className="text-[13px] text-[#85817B] line-clamp-1">
            {product.frameMaterial} · {product.frameColour}
          </p>
        </div>

        <div className="pt-4 border-t border-[#D9D0C3] flex items-center justify-between gap-4">
          <div className="text-[14px] text-[#191919] font-medium tabular-nums">
            {product.priceInr !== null ? (
              <span>₹{product.priceInr.toLocaleString('en-IN')}</span>
            ) : (
              <span className="text-[12px] tracking-[0.04em] text-[#85817B] font-normal">
                Price on Enquiry
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 text-[11px] tracking-[0.12em] uppercase shrink-0">
            <Link
              to={`/product/${product.slug}`}
              className="text-[#191919] hover:text-[#B59A75] transition-colors whitespace-nowrap"
            >
              Details
            </Link>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#111111] font-medium underline underline-offset-4 decoration-[#B59A75] hover:text-[#B59A75] transition-colors whitespace-nowrap"
            >
              Enquire
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
