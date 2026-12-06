# المصفاة | Al-Masfah Storefront

Bilingual (Arabic / English) e-commerce storefront for **المصفاة**, connected to **Supabase** and synchronized with the Admin Dashboard via Realtime.

## Stack

- React 19 + Vite + TypeScript
- Tailwind CSS v4
- Supabase (`products`, `site_content`, `contact_settings`)
- React Router DOM + Context API (`Cart`, `Language`, `Toast`, `StoreData`)

## Setup

1. Copy environment variables:

```bash
cp .env.example .env
```

2. Fill `.env`:

```env
VITE_SUPABASE_URL=https://wzlmjchzjijxivdqokzr.supabase.co
VITE_SUPABASE_ANON_KEY=your_publishable_key
VITE_SUPABASE_STORAGE_BUCKET=al-masfah-media
```

3. Install & run:

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

## Data sources

| Table | Used for |
|-------|----------|
| `products` | Catalog, featured grid, filters, cart lines, product modal |
| `site_content` | Home hero + About mission/vision/values |
| `contact_settings` | Contact cards, footer, WhatsApp checkout number |

The catalog starts empty until products are added from the Admin Dashboard. Realtime `postgres_changes` subscriptions refresh the UI immediately.

## Architecture

```
src/
  config/contactConfig.ts   # Local fallbacks
  context/StoreDataContext  # Supabase fetch + realtime
  lib/supabase.ts           # Client + media URL helper
  services/                 # Repository layer + mappers
  pages/                    # 5 storefront routes
```

## WhatsApp checkout

Uses `contact_settings.order_whatsapp_number` (default `218914296764` / `091-4296764`) and opens `https://wa.me/<number>?text=...`.
