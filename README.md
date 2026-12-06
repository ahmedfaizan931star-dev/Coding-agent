# Soul Restaurant and Faizan Dental

A fictional Lisbon restaurant site built with Next.js 16.5 and React 19. The website includes a filterable menu, responsive navigation, a reservation request form, and a local SQLite database.

The GitHub Pages deployment serves [Soul Restaurant](https://ahmedfaizan931star-dev.github.io/Coding-agent/) at the homepage and the [Faizan Dental client demo](https://ahmedfaizan931star-dev.github.io/Coding-agent/dental/) on its own route.

## Development

Use Node.js 24 or later.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. To check types and run a production build, use `npm run typecheck` and `npm run build`. To serve the production build, use `npm run start`.

## Restaurant details and reservation requests

Edit the menu in `app/menu.ts`, restaurant details in `app/page.tsx`, seating rules in `app/reservation.ts`, and images in `public/images`.
Set `SITE_URL` to the public site URL at build time to enable its social sharing image.

Requests are stored in `.restaurant-data/reservations.sqlite`. To deploy on a single Node.js server, set `RESERVATION_DB_PATH` to an absolute path on a private, persistent writeable volume. The database contains names and email addresses and must be kept out of public directories and source control.

The form stores requests and returns reference numbers. It has no table inventory, staff dashboard, or email integration. Connect a live booking provider or a staff workflow before accepting reservations for a real restaurant.

## GitHub Pages

Set **Settings → Pages → Source** to **GitHub Actions**. The workflow in `.github/workflows/pages.yml` deploys the static export after pushes to `main` and can also be run manually under **Actions**.

The Pages build keeps the menu and visit information and turns off reservations because GitHub Pages serves static files. Run the normal Next.js server to use the SQLite reservation form.

## Faizan Dental

Open `/dental/` to explore treatment categories, the first-visit guide, and the client appointment demo. Customize the treatment information and FAQs in `app/dental/content.ts`, page content in `app/dental/site.tsx`, and styling in `app/dental/dental.css`. The appointment preview runs in the browser without collecting personal information or making bookings.

The dental stock photographs are sourced from the [Lumen Dental Lite stock-photo collection](https://github.com/aivnaov123/lumen-dental-lite/tree/main/public/images) under the [Unsplash License](https://unsplash.com/license).
