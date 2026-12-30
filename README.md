# Aarogya Pharmacy

Use Node 24 and Corepack. Run `corepack pnpm install --frozen-lockfile` then `corepack pnpm dev`. The root redirects to /en. Switch to /hi from the header.

For a production preview run `corepack pnpm build` and `corepack pnpm start`. The scripts use Webpack for compatibility with Windows loopback restrictions.

## Verification

- Run `corepack pnpm lint`, `corepack pnpm typecheck` and `corepack pnpm build`.
- Run `corepack pnpm exec playwright test` with Chrome installed. This starts a local production server on port 3198.
- Run `node tests/audit.mjs` for the mobile Lighthouse report in preview/lighthouse.html. Keep ports 3221 and 9422 available.

## Rebranding

Edit src/config/pharmacy.ts. Set the name, localized descriptor, colours, default locale, verified credentials, services, category and inventory records. Keep category IDs contiguous and unique starting at zero. Product records reference these IDs. Provide phone numbers including country code and a trusted directions URL. Use an approved embed URL for the optional map. Replace the branded hero artwork as well as the logo. The live model draws labels from the name and palette.

The demo uses fictional stock, illustrative generated photographs and sample enquiry feedback. Use sample files only. Prescription files stay in browser memory, with no backend, analytics or order processing. Do not accept patient records through this demo. A real service needs a separate secure intake workflow, pharmacist review, and appropriate privacy and operational review.

The demo flag keeps the site noindex, suppresses local structured data and disables outbound contact links. Set a verified domain, real address and telephone before enabling business metadata. Review the bilingual copy, legal pages and sample catalogue before publication. Changing the flag alone does not enable prescription processing or real stock enquiries.

## Asset manifest

- public/cross.svg is the vector identity.
- art/hero.png supplies the branded hero and closing poster. The interactive model in src/components/Studio.tsx uses procedural geometry, canvas labels and local lighting.
- art/products.png supplies six category still lifes. art/catalogue.png supplies 24 individual product photographs.
- art/store.png supplies the interior, consultation, counter and exterior scenes. pharmacy-source.png supplies the staff portrait.
- Optimized versions live in public/images. The fictional prescription sheet is drawn in CSS.
