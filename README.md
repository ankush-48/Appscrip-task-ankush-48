# Mettā Muse · Product listing

A responsive product listing page for the Appscrip full-stack assignment. The storefront follows the supplied desktop and mobile Figma frames. The repository includes a Next.js storefront, a NestJS API, a PostgreSQL database with Prisma migrations and a static HTML/CSS version of the design.

## Submission links

| Deliverable | Link |
| --- | --- |
| GitHub repository | https://github.com/ankush-48/Appscrip-task-ankush-48 |
| Live frontend | https://appscrip-task-ankush-48.vercel.app |
| Live API | https://metta-muse-api.onrender.com/products |
| Swagger docs | https://metta-muse-api.onrender.com/docs |

The API runs on Render's free plan and sleeps when idle, so the first request can take 50 seconds or more. If the storefront shows that the catalog is unavailable, open the API link, wait for it to respond and reload.

## Stack and why

- **Next.js 15 (App Router), React 19 and TypeScript:** server rendering for each catalog URL, with client-side navigation for filters, sorting and pagination.
- **NestJS and TypeScript:** clear module structure, DTO validation, consistent errors and generated Swagger documentation.
- **PostgreSQL and Prisma 6:** relational data for categories, products, images and facets, with typed queries and versioned migrations.
- **Plain CSS and inline SVG icons:** no UI kit, which keeps dependencies small and the design easy to match.
- **Vercel and Render:** Vercel hosts the storefront; Render hosts the API and database.

## Architecture

~~~text
Browser ──> Next.js on Vercel ──> NestJS API on Render ──> PostgreSQL
~~~

The Next.js server fetches the API for each catalog URL. Client navigation updates the query string and Next.js retrieves the next server-rendered result. The repository also includes a same-origin /api proxy. Wishlist and bag contents are stored in the browser.

Indexes support category and price filtering, each sort order and facet lookups.

## Project structure

~~~text
frontend/app/        App Router page, loading and error views, interactions, CSS and API proxy
frontend/lib/        Catalog types and server-side API client
frontend/public/     Local WebP product images
backend/src/         NestJS routes, DTOs, error handling and catalog repositories
backend/prisma/      Prisma schema, migrations and repeatable seed
backend/test/        Catalog unit tests
static/              Static HTML/CSS version with inline SVG icons
design/              Supplied design frames
docs/assignment.pdf  Assignment brief
scripts/             Development, integration and smoke tests
render.yaml          API and PostgreSQL deployment blueprint
~~~

## Local setup

Use Node.js 22 or newer and npm. Install PostgreSQL and create a local database with UTF-8 encoding.

~~~sh
npm ci
~~~

Copy .env.example to .env and set DATABASE_URL to your local PostgreSQL connection string. Keep .env private.

| Variable | Purpose | Default |
| --- | --- | --- |
| DATABASE_URL | PostgreSQL connection string | none |
| API_URL | API origin used by the storefront | http://localhost:4000 |
| SITE_URL | Public storefront origin, used for canonical URLs | http://localhost:3000 |
| CORS_ORIGIN | Comma-separated browser origins allowed to call the API | http://localhost:3000 |

~~~sh
npm run migrate
npm run seed
npm run dev
~~~

Open http://localhost:3000 for the storefront, http://localhost:4000/products for the API and http://localhost:4000/docs for Swagger. The seed can be run again without duplicating rows.

For a preview without a database, run `npm run dev -- --demo`, which uses the bundled sample catalog.

The static version is at static/index.html. Run `node scripts/generate-static.mjs` after changing the sample catalog or the generator. Its extra styles are in static/static.css, and it shares the storefront stylesheet.

## API

Swagger is at /docs and the OpenAPI document is at /openapi.json.

| Endpoint | Purpose |
| --- | --- |
| GET /products | Paginated, filtered and sorted catalog |
| GET /products/:id | Product details, with 404 for unknown IDs |
| GET /categories | Category list |
| GET /health | Process health |

GET /products accepts page, limit, category, min, max, q and sort. The default page is 1 and the default limit is 12, with a maximum of 50. Sort values are recommended, newest, popular, price-desc and price-asc. Optional facet parameters are idealFor, occasion, work, fabric, segment, suitableFor, rawMaterials, pattern and customizable.

~~~sh
curl "https://metta-muse-api.onrender.com/products?category=bags&min=40&max=100&sort=price-asc&page=1&limit=2"
~~~

Invalid input returns 400. Errors include statusCode, error, message and path.

## SSR and SEO decisions

- The product list is rendered on the server, so page source contains product content.
- Filter, sort and page state live in the URL, and pagination uses real links.
- Category and paginated URLs get their own titles and descriptions.
- Pages include canonical URLs, Open Graph metadata, and BreadcrumbList and ItemList/Product JSON-LD.
- There is one H1, an H2 for the product list and an H3 for each product name.
- Images are WebP with descriptive filenames and alternative text, and are lazy-loaded below the first row.
- The App Router provides loading and error views, a status message shows during catalog navigation, and clearing filters resets the price fields.

## Dependencies

| Dependency | Why it is used |
| --- | --- |
| next, react, react-dom | Routing, server rendering and interaction state |
| @nestjs/common, core, platform-express | API structure and HTTP handling |
| @nestjs/swagger | API documentation |
| class-validator, class-transformer | Query validation and type conversion |
| reflect-metadata, rxjs | Required by NestJS |
| @prisma/client, prisma | Typed database access and migrations |
| typescript | Static types |
| embedded-postgres, playwright-core (development) | Temporary test database and viewport checks |

## Testing

~~~sh
npm test
npm run build
npm run smoke
~~~

`npm test` builds the application, then runs unit tests and an integration suite on a temporary PostgreSQL 17 cluster. It applies migrations, runs the seed twice and checks validation, missing products, filters, search, sorting and pagination. It also checks production HTML, metadata and headings. Chromium checks horizontal overflow and header layout at 320, 375, 768, 1024 and 1440 pixels, plus catalog navigation.

The browser tests need an installed Chrome or Chromium. Set BROWSER_PATH if it is not found automatically, or run `npx playwright-core install chromium`. The temporary PostgreSQL binaries require a supported non-root environment.

## Deployment

1. Deploy render.yaml as a Render Blueprint. Startup applies migrations and seeds the catalog.
2. Deploy the frontend directory on Vercel with API_URL set to the API origin.
3. Set SITE_URL on Vercel and CORS_ORIGIN on Render to the frontend origin, then redeploy.

## AI usage

- **OpenAI Codex** helped with implementation, design interpretation, tests and documentation.
- **Claude** was used to review the work against the assignment, write the CORS change and guide deployment.

**Example of correcting AI output:** the first version Codex produced used a storefront design of its own because it had not seen the Figma file. I exported the Figma frames and had the interface rebuilt to match them. A later review also found that CORS was still missing and that images in the static page were badly cropped, and both were fixed.

## Known limitations and improvements

- Render's free plan sleeps when idle, and its free database expires after a limited period.
- Wishlist and bag are local to the browser. Accounts, checkout and email delivery are not implemented.
- Product descriptions and facet values are sample data based on the design frames.
- Filter choices are defined in the frontend and allow one value per group. With more time, the API would supply them with counts and allow multiple selections.
- Products open in a panel rather than on their own pages. Product pages would improve crawlability.
- Images are served at one size. A managed image pipeline would add responsive sizes.
- With more time: automated CORS tests, broader accessibility testing and Lighthouse tuning.
