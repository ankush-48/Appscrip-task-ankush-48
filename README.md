# Mettā Muse · Product listing

A responsive product listing for the Appscrip full-stack assignment. The storefront follows the supplied desktop and mobile design frames. The repository includes a Next.js storefront, a NestJS API, Prisma migrations and a static HTML/CSS preview.

## Submission links

| Deliverable | Status |
| --- | --- |
| GitHub repository | Local repository prepared. A public URL has not been created. |
| Live frontend | Not deployed. |
| Live API and Swagger | Not deployed. |

The assignment requires publicly accessible links. Add the actual URLs here after publishing and verifying the deployments.

## Stack and architecture

- Next.js 15 App Router and React 19 render the catalog on the server and handle interactive filters, sorting, wishlist and navigation.
- NestJS and TypeScript provide the REST API, DTO validation, consistent error responses and Swagger documentation.
- Prisma 6 connects to PostgreSQL. Versioned migrations create categories, products, product images and facets. Indexes support category and price filtering, ordering and facet lookups.
- Native controls, CSS and inline SVG icons keep the interface independent of a UI kit.
- Product photos are WebP crops from the supplied design exports. The original frames and assignment are included under design/ and docs/.

The server fetches the API for each catalog URL. Client navigation updates the query string and Next.js retrieves the next server-rendered result. Browser requests to /api use the Next.js proxy. Wishlist and bag contents are stored locally in the browser.

## Local setup

Use Node.js 22 or newer and npm. Install PostgreSQL and create a local database with a UTF-8 encoding.

~~~sh
npm ci
~~~

Copy .env.example to .env and set DATABASE_URL to your local PostgreSQL connection string. Keep .env private. API_URL defaults to http://localhost:4000 and SITE_URL defaults to http://localhost:3000.

~~~sh
npm run migrate
npm run seed
npm run dev
~~~

Open http://localhost:3000 for the storefront, http://localhost:4000/products for the API and http://localhost:4000/docs for Swagger. The seed can be run again without duplicating catalog rows.

For a database-free visual preview, run npm run dev -- --demo. This uses the bundled sample catalog. Open static/index.html for the static design preview. Run node scripts/generate-static.mjs after changing the sample catalog or static markup generator. Static styles live in static/static.css and share the storefront stylesheet.

## Project structure

~~~text
frontend/app/        App Router page, loading and error views, interactions, CSS and API proxy
frontend/lib/        Catalog types and server-side API client
frontend/public/     Local WebP product images
backend/src/         NestJS routes, DTOs, error handling and catalog repositories
backend/prisma/      Prisma schema, migrations and repeatable seed
backend/test/        Catalog unit tests
static/              Static HTML/CSS preview with inline SVG icons
design/              Supplied design frames
docs/assignment.pdf  Assignment brief
scripts/             Development, integration and smoke tests
render.yaml          API and PostgreSQL deployment blueprint
~~~

## API

Swagger is at /docs and the OpenAPI document is at /openapi.json.

| Endpoint | Purpose |
| --- | --- |
| GET /products | Paginated catalog |
| GET /products/:id | Product details, with 404 for unknown IDs |
| GET /categories | Category list |
| GET /health | Process health |

The product endpoint accepts page, limit, category, min, max, q and sort. The default page is 1 and the default limit is 12, with a maximum of 50. Sort values are recommended, newest, popular, price-desc and price-asc. Optional facet parameters are idealFor, occasion, work, fabric, segment, suitableFor, rawMaterials, pattern and customizable.

~~~sh
curl "http://localhost:4000/products?category=bags&min=40&max=100&sort=price-asc&page=1&limit=2"
~~~

Invalid input returns 400. Errors include statusCode, error, message and path.

## Rendering and SEO

The page is server-rendered from the API. Filter and sort selections are reflected in the URL, and pagination uses real links. Category and paginated URLs receive corresponding titles and descriptions. The page includes canonical URLs, Open Graph image metadata, BreadcrumbList and ItemList/Product JSON-LD. The product list uses an H2 and product names use H3 headings. Product images have descriptive filenames and alternative text, with lazy loading below the first row. The App Router provides loading and error views. A status message indicates pending catalog navigation, and clearing filters also resets the price fields.

## Dependencies

Next.js supplies routing and server rendering. React manages interaction state. NestJS supplies the API module and request lifecycle, while class-validator and class-transformer validate and transform query DTOs. Swagger generates the API reference. Prisma supplies typed database access and migrations. Embedded PostgreSQL and Playwright Core are development dependencies for disposable integration and viewport tests.

## Verification

~~~sh
npm test
npm run build
npm run smoke
~~~

npm test first builds the application, then runs unit tests and an integration suite using a temporary PostgreSQL 17 cluster. It applies migrations, runs the seed twice and checks validation, missing products, filters, search, sorting and pagination. It also checks production HTML, category metadata and headings. Chromium checks horizontal overflow and header layout at 320, 375, 768, 1024 and 1440 pixels, the tablet Sort by label, the static mobile preview and catalog navigation behavior.

The browser tests use an installed Chrome or Chromium. Set BROWSER_PATH to its executable if it is not found automatically. Alternatively, install the Playwright Chromium browser with npx playwright-core install chromium. The temporary PostgreSQL binaries require a supported non-root environment. The smoke command checks production rendering and the sample API path.

## Hosting

The assignment calls for a public GitHub repository named `Appscrip-task-<your-name>`, a public frontend and a public API with PostgreSQL.

1. Publish the repository and its commit history to GitHub.
2. Deploy render.yaml as a Render Blueprint. Review the service and database plan before provisioning. The API build compiles NestJS and startup applies migrations and seeds the catalog.
3. Deploy the frontend workspace on Vercel. Set API_URL to the deployed API origin and SITE_URL to the deployed frontend origin.
4. Check /health, /products, /docs and a direct filtered frontend URL. Add the verified public links to the submission table.

## AI usage

OpenAI Codex assisted with implementation, design interpretation, test creation and documentation. The first temporary PostgreSQL test used the Windows default locale and failed when seeding the macron in Mettā. The test cluster was corrected to initialize with UTF-8, and the migration, repeated seed and integration suite were rerun successfully. Review the code and be prepared to explain the API, data model and rendering flow.

## Limitations and improvements

- Public hosting and repository links remain to be created and verified.
- Wishlist and bag state are local to the browser. Account synchronization, checkout and actual email subscription delivery are outside this preview.
- Facet values and product descriptions are sample catalog data inferred from the supplied frames.
- The storefront uses the same-origin Next.js proxy. Set CORS_ORIGIN (comma-separated, default http://localhost:3000) to allow other browser origins to call the API.
- With more time, add a managed image pipeline, broader accessibility testing and additional catalog interaction tests.
