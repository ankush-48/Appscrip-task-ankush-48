# Form & Field · Product Listing Page

A responsive apparel catalog built for the Appscrip full-stack assignment. The repository includes a plain HTML/CSS design preview, a Next.js server-rendered storefront, a Node.js REST API and PostgreSQL migrations and seed data.

## Submission status

The source and local verification are included. Public GitHub, frontend, API and database deployments have not been created. No live URLs are available yet. See the deployment instructions below.

## Stack and architecture

- **Next.js 15 and React 19** render the first catalog response on the server. The browser updates filters, sorting and pagination through the same-origin API route and the History API.
- **Node.js** serves the catalog over HTTP. Its built-in HTTP server keeps the runtime dependency count small.
- **PostgreSQL and pg** store and query categories and products. SQL migrations create the schema and indexes. Seed data is repeatable.
- **PGlite** is a development-only PostgreSQL-compatible runtime used to test migrations and repository queries without a separate database server.
- Product illustrations are original SVG assets generated from the catalog. No external image service is required.

The flow is browser → Next.js → catalog API → PostgreSQL. Browser interactions use Next.js as a same-origin proxy. The API remains independently accessible.

## Project structure

~~~text
frontend/
  app/                 Pages, styles, client interactions and API proxy
  lib/                 Server-side catalog client
  public/images/       Original product illustrations
backend/
  src/                 HTTP server, validation and catalog repository
  migrations/          PostgreSQL schema and indexes
  scripts/             Migration and seed commands
  test/                Query and PostgreSQL-compatible tests
  openapi.json         OpenAPI specification
static/index.html      Plain HTML/CSS design preview
scripts/               Development, asset generation and smoke tests
render.yaml            Render database and API blueprint
~~~

## Run locally

Use Node.js 22 or newer and npm. For the full database workflow, install PostgreSQL and create a database named `form_field`.

~~~sh
npm ci
~~~

Copy `.env.example` to `.env` and set `DATABASE_URL` to your PostgreSQL connection string. Set `API_URL` to the API address. Keep the environment file local. The migration and seed commands below load `.env` through Node when it exists.

~~~sh
npm run migrate
npm run seed
npm run dev
~~~

Open http://localhost:3000. The API listens on http://localhost:4000.

For a database-free visual preview, run `npm run dev -- --demo`. This explicitly selects the in-memory sample catalog. The normal mode requires PostgreSQL.

## Verification

~~~sh
npm test
npm run build
npm run smoke
~~~

The tests exercise validation, filtering, sorting, pagination and the PostgreSQL-compatible migration and repository. The smoke test starts the production build and checks server-rendered HTML, the proxy, query errors and image delivery using sample data. The smoke test uses ports 3100 and 4100.

## API

The OpenAPI document is available at `/openapi.json`.

| Endpoint | Description |
| --- | --- |
| `GET /products` | Paginated catalog |
| `GET /products/:id` | Single product or 404 |
| `GET /categories` | Category list |
| `GET /health` | Service status |

Product query parameters include `page` (default 1), `limit` (default 8, maximum 50), `category`, `min`, `max`, `q` and `sort`. Sort values are `featured`, `price-asc`, `price-desc`, `rating` and `name`. Invalid parameters return 400 with details.

~~~sh
curl "http://localhost:4000/products?category=tops&min=20&max=80&sort=price-asc&page=1&limit=4"
~~~

## SSR and SEO

The initial page fetches catalog data on the server for each URL. Filter and sort selections are represented in the query string, so a direct visit renders the selected results. The page includes a descriptive title and description, a single H1, semantic sections, Open Graph metadata, a canonical collection URL and ItemList/Product JSON-LD. Product illustrations have descriptive filenames and alternative text. Below-the-fold images load lazily.

## Dependencies

Next.js supplies routing and SSR. React manages interactive state. pg provides PostgreSQL connections. PGlite is used only by tests. The interface uses native controls, CSS and inline SVG icons without a UI kit.

## Deployment

1. Create a public GitHub repository using the assignment naming convention `Appscrip-task-<your-name>` and push the source, including the lockfile.
2. In Render, create a Blueprint from `render.yaml` to provision the API and PostgreSQL database. The service runs migrations and seeds on startup. Review the selected plan and its limits before provisioning.
3. Import the repository into Vercel with the `frontend` root directory. Set `API_URL` to the public Render API URL and `SITE_URL` to the frontend's public URL. Deploy and confirm a direct visit to a filtered URL contains product content in the HTML.
4. Verify `/health`, `/products` and `/openapi.json` on the API. Submit the public repository, frontend and API documentation links.

## AI usage

OpenAI Codex assisted with implementation, original SVG generation, documentation and test creation. The implementation was checked with a production build, query tests and PostgreSQL-compatible tests. During implementation, the initial featured sort used creation timestamps. Seeded rows can share a timestamp, so the implementation was corrected to use an explicit sort order. Original illustrations were chosen because the linked Figma canvas did not load in the available browser. The exact visual match remains unverified.

## Known limitations

- The linked Figma design could not be inspected successfully, so the visual treatment is an original interpretation.
- Saved items and the shopping bag are stored in the browser. Checkout and account synchronization are outside the listing scope.
- Public deployment and a live PostgreSQL service still need to be established. The local database tests use PGlite.
- The canonical URL points to the collection root. Filtered URLs remain directly renderable and shareable.
- For production, consider a managed image pipeline, additional integration coverage and a deployment process that runs migrations separately from application startup.
