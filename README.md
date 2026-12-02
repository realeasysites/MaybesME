# Maybe's (Saco, ME)

Front site for Maybe's (flowers, plants, gifts, 209 Main St, Saco). Online ordering stays on their **Floranext** store, and every "Order" button deep-links to the matching Floranext product page.

- `SHOP_URL`: where the Floranext store lives. Today `https://maybesmaine.com`; after the domain split something like `https://shop.maybesmaine.com`. Product links are stored as paths, so changing this one env var moves every button.
- `/admin`: password-only dashboard (`ADMIN_PASSWORD`): wedding inquiries with inspiration photos, maker pitches, messages, "On the counter" picks, same-day pause, banner, hours note, visit counts.
- `FACEBOOK_URL` (optional) turns on the live Facebook feed. `SMTP_HOST/SMTP_USER/SMTP_PASS` + `NOTIFY_EMAIL` turn on email alerts.
- `DATA_DIR`: point at a persistent disk on a paid Render plan so requests survive deploys.

Old Floranext page paths (/about-us, /wedding, /our-vendors, /*-maine-flower-delivery…) redirect to the matching section; shop/checkout paths forward to `SHOP_URL`.

Built by [Real Easy Sites](https://getrealeasysites.com).
