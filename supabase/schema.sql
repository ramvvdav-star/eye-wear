-- MAGGO OPTICS — Supabase PostgreSQL Schema & Row-Level Security Policies
-- Apply this schema inside your Supabase SQL Editor when connecting a live Supabase project.

create extension if not exists "pgcrypto";

-- 1. Admin & Staff Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  role text not null default 'viewer' check (role in ('admin', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Collections (Eyewear, Sunglasses, Contact Lenses, Optical Lenses)
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  subtitle text not null default '',
  description text not null default '',
  hero_image text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  collection_slug text not null references public.collections(slug) on delete cascade,
  description text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4. Brands
create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  brand_type text not null check (brand_type in ('eyewear', 'optical_lens')),
  origin_note text not null default '',
  description text not null default '',
  availability_note text not null default 'Enquire for current in-store availability',
  is_featured boolean not null default true,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 5. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  brand_name text not null,
  collection_slug text not null references public.collections(slug) on delete restrict,
  category_name text not null,
  gender text not null default 'Unisex' check (gender in ('Men', 'Women', 'Unisex', 'Kids')),
  frame_shape text not null default '',
  frame_material text not null default '',
  frame_colour text not null default '',
  dimensions text not null default '',
  variants jsonb not null default '[]'::jsonb,
  lens_compatibility text not null default '',
  price_inr numeric(10, 2),
  availability_status text not null default 'Enquire in store' check (availability_status in ('In Store', 'Enquire in store', 'Made to order', 'Showcase Demo', 'Out of stock')),
  is_demo boolean not null default true,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  description text not null default '',
  images jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Gallery Images
create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  caption text not null default '',
  category text not null default 'Showroom',
  image_url text not null,
  is_placeholder boolean not null default true,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- 7. Testimonials (Verified & Admin-Approved Only)
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  context_label text not null default 'Verified Store Visitor',
  quote text not null,
  rating integer check (rating between 1 and 5),
  source text not null default 'In-Store / Google',
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);

-- 8. Enquiries
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  email text not null default '',
  product_id uuid references public.products(id) on delete set null,
  product_name text not null default '',
  subject text not null default 'General Enquiry',
  message text not null,
  status text not null default 'new' check (status in ('new', 'contacted', 'resolved')),
  created_at timestamptz not null default now()
);

-- 9. Appointment Requests
create table if not exists public.appointment_requests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  email text not null default '',
  preferred_date date not null,
  preferred_time text not null,
  service_required text not null,
  additional_message text not null default '',
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- 10. Site Settings (Singleton row id = 'default')
create table if not exists public.site_settings (
  id text primary key default 'default',
  business_name text not null default 'MAGGO OPTICS',
  brand_display text not null default 'MAGGO',
  address_line_1 text not null default 'A-148, A-Block, Vikaspuri',
  address_line_2 text not null default 'New Delhi, Delhi – 110018, India',
  primary_phone text not null default '+91 97170 01091',
  whatsapp_number text not null default '919717001091',
  landline_phone text not null default '011-25511655',
  email text not null default 'info@maggooptics.com',
  website_url text not null default 'www.maggooptics.com',
  business_hours text not null default '10:00 AM – 9:00 PM',
  google_maps_url text not null default 'https://maps.google.com/?q=A-148+A-Block+Vikaspuri+New+Delhi+110018',
  instagram_url text not null default '',
  hero_headline text not null default 'See Better. Look Beyond.',
  hero_subheadline text not null default 'Discover eyewear that brings together vision, individuality and timeless style.',
  seo_default_title text not null default 'Maggo Optics | Premium Eyewear & Optical Store in Vikaspuri, Delhi',
  seo_default_description text not null default 'Discover Maggo Optics in Vikaspuri, West Delhi. Explore spectacles, sunglasses, contact lenses and optical solutions with personalised assistance and an established eyewear retail experience.',
  updated_at timestamptz not null default now()
);

-- Indexes for fast catalogue filtering & admin queues
create index if not exists idx_products_collection on public.products(collection_slug);
create index if not exists idx_products_brand on public.products(brand_name);
create index if not exists idx_products_published on public.products(is_published, is_featured);
create index if not exists idx_enquiries_status on public.enquiries(status, created_at desc);
create index if not exists idx_appointments_status on public.appointment_requests(status, preferred_date);

-- Enable Row Level Security across all tables
alter table public.profiles enable row level security;
alter table public.collections enable row level security;
alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.products enable row level security;
alter table public.gallery_images enable row level security;
alter table public.testimonials enable row level security;
alter table public.enquiries enable row level security;
alter table public.appointment_requests enable row level security;
alter table public.site_settings enable row level security;

-- Helper function to check admin role
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Public Read Policies (Approved & Published Content Only)
create policy "Public read published collections" on public.collections for select using (is_published = true);
create policy "Public read active categories" on public.categories for select using (is_active = true);
create policy "Public read published brands" on public.brands for select using (is_published = true);
create policy "Public read published products" on public.products for select using (is_published = true);
create policy "Public read published gallery" on public.gallery_images for select using (is_published = true);
create policy "Public read approved testimonials" on public.testimonials for select using (is_approved = true);
create policy "Public read site settings" on public.site_settings for select using (true);

-- Public Insert Policies (Validated via server routes; anon inserts allowed only on enquiries & appointment_requests)
create policy "Public submit enquiry" on public.enquiries for insert with check (true);
create policy "Public submit appointment" on public.appointment_requests for insert with check (true);

-- Admin Full Management Policies
create policy "Admin manage profiles" on public.profiles for all using (public.is_admin());
create policy "Admin manage collections" on public.collections for all using (public.is_admin());
create policy "Admin manage categories" on public.categories for all using (public.is_admin());
create policy "Admin manage brands" on public.brands for all using (public.is_admin());
create policy "Admin manage products" on public.products for all using (public.is_admin());
create policy "Admin manage gallery" on public.gallery_images for all using (public.is_admin());
create policy "Admin manage testimonials" on public.testimonials for all using (public.is_admin());
create policy "Admin manage enquiries" on public.enquiries for all using (public.is_admin());
create policy "Admin manage appointments" on public.appointment_requests for all using (public.is_admin());
create policy "Admin manage settings" on public.site_settings for all using (public.is_admin());
