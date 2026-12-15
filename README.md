# OUERGHA — Premium Streetwear

A responsive French / Arabic streetwear shop for the OUERGHA brand. The live storefront is the static site in `index.html`, styled by `styles.css` and powered by `app.js`.

## Included in the repository
- Black / cream streetwear storefront with French and Arabic language switch
- Product cards populated from Supabase
- Product size selector (XS, S, M, L, XL, XXL)
- Shopping cart and Cash on Delivery checkout
- Server-side Supabase RPC for order creation and stock deduction
- Admin sign-in using Supabase Auth and the `admin_users` allow-list
- Dedicated `admin.html` page with admin sign-in, product creation, visibility controls, deletion, stock setup, and order status updates

## Required setup before testing orders

1. Create a Supabase project.
2. In Supabase SQL Editor, run `supabase/schema.sql`.
3. Then run `supabase/migrations/002_sizes_stock_checkout.sql`.
4. In Supabase Authentication, create the store owner's user with a private email and a strong unique password.
5. Copy that user's UUID and allow-list it:
   ```sql
   insert into public.admin_users (user_id) values ('YOUR_AUTH_USER_UUID');
   ```
6. In `app.js`, replace `YOUR_SUPABASE_PROJECT_URL` and `YOUR_SUPABASE_ANON_KEY` with the project's Project URL and anon/public key.
7. Deploy as a static site. On Vercel choose **Other** / no framework and set the output directory to the repository root. Do not configure a Next.js build for this static storefront.

## Important security and launch notes
- Never put a Supabase service-role key, admin password, or private API key in `app.js`.
- The short password `212121` is not safe for a public admin account. Use a strong password in Supabase Auth instead.
- The browser anon key is designed to be public; database Row Level Security and the admin allow-list must remain enabled.
- Test product visibility, stock deduction, admin permissions, and checkout before accepting real customer orders.
- Customer phone/address details are private. Do not share them in public issues or screenshots.
- Delivery fees, order tracking, image uploads, verified reviews, promo codes, and full editing of existing products are not included yet.
