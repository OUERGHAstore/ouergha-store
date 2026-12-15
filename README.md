# OUERGHA — Premium Streetwear

A bilingual French / Arabic storefront foundation for the OUERGHA clothing brand.

## Included
- Responsive black-and-cream streetwear storefront
- French / Arabic language switch
- Product listing from Supabase
- Cart and cash-on-delivery order submission
- Supabase database schema with row-level security
- Admin sign-in based on Supabase Auth and an allow-listed `admin_users` table

## Important security notes
- Never put an admin password, Supabase service-role key, or private API key in `app.js`.
- The requested short password `212121` is not suitable for a public store. Use a unique, strong password in Supabase Auth instead.
- Do not add customer data to screenshots, public issues, or public commits.
- This is a foundation, not a production-ready shop yet. Inventory by size, image uploads, delivery pricing, customer order tracking, reviews, promo codes, and full admin product/order management still need to be completed and tested.

## Setup
1. Create a Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. Create an administrator user in Supabase Authentication using a private email and a strong password.
4. Copy that user's UUID and add it to the allow-list:
   `insert into public.admin_users (user_id) values ('YOUR_AUTH_USER_UUID');`
5. Put the Supabase project URL and anon/public key into the two configuration constants at the top of `app.js`. The anon key is intended for browser use; RLS policies protect the database.
6. Deploy this repository as a static site with Vercel or another static host. Set the output/root directory to the repository root.

## Local preview
Open `index.html` with a local static server. Supabase features remain disabled until the project URL and anon key are configured.

## Next milestones
- Add per-size stock and size selection
- Add secure admin product creation/editing and image storage
- Add order management and delivery-fee configuration
- Add privacy-safe order tracking via a server-verified phone/order reference
- Add verified reviews and promotional codes
- Test RLS policies and order flows before accepting real orders
