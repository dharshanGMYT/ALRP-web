# Afterlife RolePlay website
Plain HTML/CSS/JS (no build step) + Supabase.

public/   index.html, admin.html, app.js, admin.js, common.js, config.js, style.css
supabase/ schema.sql (tables, RLS, storage, original rules)

## Supabase
1. Create a free project. Run supabase/schema.sql in the SQL Editor.
2. Authentication settings: turn off new user sign-ups.
3. Authentication > Users > Add user (email + password, auto-confirm).
4. First admin, in SQL Editor:
   insert into admins select id from auth.users where email='you@example.com';
5. Put the Project URL and anon/publishable key in public/config.js. These are public by design; RLS protects data. Never use the service_role key.
No environment variables are needed, as there is no build.

## Cloudflare Pages
Workers & Pages > Create > Pages > Upload assets, and upload the `public` folder.
With Git instead: framework "None", build command empty, output directory `public`.

## Test before launch
- Every menu link, on phone and desktop
- admin.html: correct login, wrong password, a non-admin account
- Add, edit, delete staff (with photo); toggle show_ids
- Edit and reorder rules (position number)
- Publish and unpublish an announcement

## Notes
- Free tiers have storage and bandwidth limits, and Supabase may pause inactive free projects.
- Server status is text you type; there is no live FiveM query.
- Deleting or replacing a staff photo leaves the old file in Storage; remove it there.
- The logo loads from Discord's CDN and will break if the server icon changes. Saving a copy into public/ avoids that.
