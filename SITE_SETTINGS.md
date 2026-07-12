# Site Settings

Site settings are atomic key/value strings that control text, content, and links across the site. They are stored in the database (`SiteSetting` table) and managed by administrators via the `/admin/site` dashboard. 

The site accesses these settings via a wrapper (such as `getSiteSettings()` or `site.ts`) with sensible fallbacks if the settings are missing or accidentally deleted.

## Groups and Keys

The settings are categorized into the following groups:

### General
Basic strings related to the gallery identity.
- **`site.name`**: Full name of the site (e.g., "Galerie Antoine El Haibe").
- **`site.shortName`**: Short, punchy variation (e.g., "El Haibe").
- **`site.tagline`**: Small subtitle or tagline (e.g., "Furniture · Since 1956").
- **`site.founder`**: The original founder’s name.
- **`site.founded`**: The year founded.
- **`site.owner1` / `site.owner2`**: Current owner names (used in emails and signatures).
- **`site.footerIntro`**: Short introduction paragraph shown in the footer.

### Address
Information for visitors or automated shipping receipts.
- **`address.line1`**: Primary building/street address.
- **`address.line2`**: Secondary details (e.g., "Tariq el 3am").
- **`address.full`**: Single-line concatenated address text.

### Hours
Information regarding operating times for the gallery.
- **`hours.label`**: Time format (e.g., "9:00 — 19:00").
- **`hours.days`**: Working days (e.g., "Open daily").
- **`hours.full`**: Single-line text used in the footer.

### Contact
Customer-facing contact information.
- **`contact.phone`**: The public-facing phone number.
- **`contact.phoneNote`**: Any qualifier (e.g., "During gallery hours").
- **`contact.email`**: Primary contact email shown on site. Falls back to `EMAIL_ADMIN` for transactional emails if set.
- **`contact.emailNote`**: Usually a response-time expectation.

### Social
Links to external profiles.
- **`social.instagram`**: Full URL to the Instagram page.
- **`social.facebook`**: Full URL to the Facebook page.
- **`social.pinterest`**: Full URL to the Pinterest page.

## Adding New Settings
To introduce a new global site setting string:
1. Seed the default layout in `prisma/seed-content.ts` (under `siteSettings`).
2. Make sure it's accessible within the `getSiteSettings()` access patterns.
3. It will automatically show up in `/admin/site` for admins to manage.