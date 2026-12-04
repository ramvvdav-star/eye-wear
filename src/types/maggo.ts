export type GenderTarget = 'Men' | 'Women' | 'Unisex' | 'Kids';

export type AvailabilityStatus =
  | 'In Store'
  | 'Enquire in store'
  | 'Made to order'
  | 'Showcase Demo'
  | 'Out of stock';

export interface Collection {
  id: string;
  slug: 'optical-eyewear' | 'sunglasses' | 'contact-lenses' | 'optical-lenses' | string;
  name: string;
  subtitle: string;
  description: string;
  heroImage: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  collectionSlug: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Brand {
  id: string;
  slug: string;
  name: string;
  brandType: 'eyewear' | 'optical_lens';
  originNote: string;
  description: string;
  availabilityNote: string;
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export interface ProductVariant {
  label: string;
  colourHex: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brandName: string;
  collectionSlug: string;
  categoryName: string;
  gender: GenderTarget;
  frameShape: string;
  frameMaterial: string;
  frameColour: string;
  dimensions: string;
  variants: ProductVariant[];
  lensCompatibility: string;
  priceInr: number | null;
  availabilityStatus: AvailabilityStatus;
  isDemo: boolean;
  isFeatured: boolean;
  isPublished: boolean;
  description: string;
  images: string[];
  createdAt: string;
  updatedAt: string;
}

export interface GalleryImage {
  id: string;
  title: string;
  caption: string;
  category: 'Showroom' | 'Display' | 'Testing Area' | 'Editorial';
  imageUrl: string;
  isPlaceholder: boolean;
  sortOrder: number;
  isPublished: boolean;
}

export interface Testimonial {
  id: string;
  customerName: string;
  contextLabel: string;
  quote: string;
  rating: number | null;
  source: string;
  isApproved: boolean;
  createdAt: string;
}

export interface Enquiry {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  productId: string | null;
  productName: string;
  subject: string;
  message: string;
  status: 'new' | 'contacted' | 'resolved';
  createdAt: string;
}

export interface AppointmentRequest {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  preferredDate: string;
  preferredTime: string;
  serviceRequired: string;
  additionalMessage: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface SiteSettings {
  businessName: string;
  brandDisplay: string;
  addressLine1: string;
  addressLine2: string;
  primaryPhone: string;
  whatsappNumber: string;
  landlinePhone: string;
  email: string;
  websiteUrl: string;
  businessHours: string;
  googleMapsUrl: string;
  instagramUrl: string;
  heroHeadline: string;
  heroSubheadline: string;
  introHeading: string;
  introBody: string;
  philosophyHeading: string;
  storeExperienceHeading: string;
  seoDefaultTitle: string;
  seoDefaultDescription: string;
}

export interface PublicBootstrapPayload {
  collections: Collection[];
  categories: Category[];
  brands: Brand[];
  products: Product[];
  galleryImages: GalleryImage[];
  testimonials: Testimonial[];
  settings: SiteSettings;
}
