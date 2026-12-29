# Database

The database lives in the Supabase project `ksestokarisma` (Frankfurt).
Migrations applied so far:
1. initial_schema: towns, categories, admins, shops, products, RLS, photo bucket
2. move_helpers_to_private_schema: helper and trigger functions kept off the public API
3. admins_self_read_and_discount_column
4. photo_path_checks: photo paths must sit in the shop's own folder

Rules enforced in the database (not just the website):
- new shops start "pending"; shops can't approve themselves
- first 30 approved shops get 3 free months (set on first approval)
- max 30 live offers per shop
- new price < old price; end date in the future and at most 90 days away
- shops only touch their own shop, offers and photo folder
- shoppers only see approved shops and live offers

5. `free_period_two_months`: founding shops now get 2 months free from approval (was 3). Existing founding shops recalculated.

Photos: each upload is stored twice, `<shop>/p-<uuid>.webp` (full, 1600 px) and `<shop>/p-<uuid>-t.webp` (small, 480 px shortest side) for lists. Only the full path is saved in the database. Photos from before 29 Dec 2026 have no small version and lists fall back to the full one. Any clean-up job must delete both files.
