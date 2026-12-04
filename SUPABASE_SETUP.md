# MAGGO OPTICS — Backend & Supabase Integration Guide

## Current Runtime Architecture

Out of the box, the application runs an Express + Vite full-stack server (`server.ts`) with:

- Server-side persistence (`data/maggo-store.json`) and media upload storage (`public/uploads/`)
- Server-side `scrypt` password hashing and HMAC-SHA256 Bearer session authentication for `/admin`
- Rate-limited, input-validated public endpoints for enquiries (`/api/enquiries`) and appointment requests (`/api/appointments`)
- Automatic Supabase integration whenever `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are configured in environment secrets

## Connecting Supabase PostgreSQL & Storage

1. Create a Supabase project and open the **SQL Editor**.
2. Execute the complete migration script in `supabase/schema.sql`. This provisions:
   - `profiles`, `collections`, `categories`, `brands`, `products`, `gallery_images`, `testimonials`, `enquiries`, `appointment_requests`, `site_settings`
   - Relational foreign keys, catalogue indexes, and Row Level Security (RLS) policies
3. Create a public Storage bucket named `maggo-media` (or set `SUPABASE_STORAGE_BUCKET`).
4. Set the following server-only environment variables (never prefix with `VITE_`):
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_EMAIL`
   - `ADMIN_PASSWORD`

## Administrator Access

- If `ADMIN_PASSWORD` is configured in environment variables, sign in at `/admin` using `ADMIN_EMAIL` (defaults to `admin@maggooptics.com`) and `ADMIN_PASSWORD`.
- If `ADMIN_PASSWORD` is not yet configured in environment variables, `/admin` presents a secure one-time **First-Run Administrator Setup** form that hashes and locks your chosen password on the server.
