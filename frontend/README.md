# AntFresh — Inventory Management Frontend

**Author:** Anthony Rivera  
**Course:** CSC 436 — Full-Stack Web Development, Fall 2026  
**Assignment:** Project 5 — Full-Stack Integration  
**Implemented track:** Track A — Row Level Security (RLS)

AntFresh is a responsive inventory management application for supermarkets and other businesses. Users can register, sign in, and manage their own inventory using a shared catalog of products and departments. Each account maintains its own prices, quantities, and pallet information. The React frontend connects to the Express API developed in Project 4 and extended in Project 5 to support authentication and private inventory.

## Live application

| Service | URL |
| --- | --- |
| Frontend (React website) | https://ant-fresh-api.vercel.app |
| Backend (Express API) | https://ant-fresh-api-backend.vercel.app |

Both applications are deployed as separate Vercel projects. Supabase hosts the PostgreSQL database and provides authentication.

## Features

- Public landing page with responsive navigation and application information.
- Email/password registration, email confirmation, login, and logout using Supabase Auth.
- Persistent authentication session and protected dashboard routes.
- Account page displaying the signed-in user's identity and an API session verification feature.
- Private inventory management: add products from the shared catalog, view stock, edit stock values, and remove inventory records.
- Dashboard statistics for inventory quantities, values, and pallet counts.
- Product search, department and stock-status filters, pagination, pallet view, and low-stock view.
- Loading, empty, and error states, including retry controls for unsuccessful API requests.

## Technology stack

| Technology | Purpose |
| --- | --- |
| React | Component-based user interface |
| Vite | Development server and production bundling |
| JavaScript / JSX and TypeScript / TSX | UI components, typed API services, and authentication state |
| React Router | Client-side routing and protected pages |
| Tailwind CSS and custom CSS | Layout, styling, and responsive design |
| Lucide React | Interface icons |
| Supabase JS | Authentication and session management |
| Express / Node.js | REST API and server-side authorization |
| PostgreSQL / Supabase | Persistent data storage and RLS |
| Vercel | Frontend and backend hosting |
| Postman | Manual API and security testing |

## Project structure

```text
AntFresh-API/
├── backend/                 # Express API (Project 4, extended for Project 5)
├── frontend/
│   ├── public/              # Static assets
│   ├── src/
│   │   ├── components/      # Reusable UI components and forms
│   │   ├── context/         # Authentication provider and context
│   │   ├── hooks/           # Inventory data and state management
│   │   ├── layouts/         # Public and dashboard layouts
│   │   ├── lib/             # Supabase client and inventory utilities
│   │   ├── pages/           # Application pages
│   │   ├── services/        # API requests and authentication helpers
│   │   ├── types/           # TypeScript data definitions
│   │   ├── App.tsx          # Application routes
│   │   ├── main.tsx         # React entry point
│   │   └── index.css        # Global styles
│   ├── package.json
│   ├── vercel.json          # Production routing configuration
│   ├── vite.config.ts
│   └── README.md
└── README.md                # Repository-level documentation
```

## Application routes

| Route | Description | Access |
| --- | --- | --- |
| `/` | Public homepage | Public |
| `/login` | Sign in | Public |
| `/register` | Create an account | Public |
| `/dashboard` | Inventory overview | Authenticated |
| `/dashboard/products` | My Inventory: view and manage stock | Authenticated |
| `/dashboard/departments` | Department summaries | Authenticated |
| `/dashboard/pallets` | Pallet inventory view | Authenticated |
| `/dashboard/low-stock` | Low-stock inventory view | Authenticated |
| `/dashboard/account` | Account details and session verification | Authenticated |

## Run locally

### Prerequisites

- Node.js and npm (Node.js 22 was used for local development).
- A local checkout of this repository.
- Access to a configured Supabase project containing the shared catalog, `user_inventory` table, and its RLS policies.

### Environment variables

Create `frontend/.env` with the following variable names. Configure the API address to point to the local Express server during development and use the Supabase project URL and publishable key for authentication.

| Frontend variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Base address of the Express API, without a trailing slash |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Public Supabase key used by the browser |

The backend uses its own `backend/.env` file. Its required configuration is documented here for end-to-end setup; see the backend documentation for further implementation details.

| Backend variable | Purpose |
| --- | --- |
| `PORT` | Local Express port; use 5001 to match the frontend's local API address |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SECRET_KEY` | Server-only privileged Supabase operations |
| `SUPABASE_PUBLISHABLE_KEY` | Per-request client for user-scoped inventory operations |
| `ANTFRESH_API_KEY` | Server-only key protecting legacy catalog write routes |
| `CORS_ORIGINS` | Comma-separated allowlist of approved frontend origins |

No credentials or environment variable values are included in this README. Do not commit `.env` or `.env.local` files. Vite exposes `VITE_` variables to the browser; never place the Supabase secret key or the private AntFresh API key in a `VITE_` variable.

### Start the backend

From the repository root, open a terminal:

```bash
cd backend
npm ci
npm run dev
```

With the local port configured as 5001, the backend health endpoint is available at `http://localhost:5001/`. Include the local frontend origin `http://localhost:5173` in the backend CORS allowlist.

### Start the frontend

From the repository root, open a second terminal:

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173/` in your browser (or the address printed by Vite). Register or log into a test account, open the dashboard, and add a product from the shared catalog.

### Production build

Run from `frontend/`:

```bash
npm run build
npm run preview
```

The build runs TypeScript checks and creates the optimized Vite `dist/` directory. Preview is optional and serves the local production build. If preview uses a different origin, allow that origin in the development API's CORS configuration.

The backend can be checked separately from `backend/` using `npm run typecheck`.

## API integration

The frontend reads the API base URL from `VITE_API_URL`; it does not hard-code the production backend into its request helpers. Catalog reads and private inventory operations are handled by separate service modules.

| Method | Endpoint | Access / purpose |
| --- | --- | --- |
| GET | `/` | Public API health check |
| GET | `/api/products` | Public shared product catalog |
| GET | `/api/products/:id` | Public catalog product details |
| GET | `/api/departments` | Public department catalog |
| GET | `/api/auth/me` | Verify authenticated user with the API |
| GET | `/api/inventory` | List the signed-in user's inventory |
| GET | `/api/inventory/:id` | Read one owned inventory record |
| POST | `/api/inventory` | Add a catalog product to private inventory |
| PUT | `/api/inventory/:id` | Update an owned inventory record |
| DELETE | `/api/inventory/:id` | Remove an owned inventory record |

Example request body for adding an existing catalog product to private inventory:

```json
{
  "product_id": 1,
  "price": 4.29,
  "quantity": 360,
  "pallet_count": 3,
  "units_per_pallet": 120
}
```

A PUT request supplies the four stock fields but omits `product_id`. The API identifies the record using its private inventory ID in the URL, not the catalog product ID. The frontend never sends `user_id` to assign ownership. Total quantity includes units already counted in pallets; the inventory value is `price × quantity`, without adding pallet units a second time.

## Authentication and security

### Authentication flow

1. The user signs up or signs in using Supabase Auth. Supabase handles password verification and issues an authenticated session with an access token.
2. The React authentication provider restores the saved session with `getSession()` and listens for session changes using `onAuthStateChange()`.
3. Protected routes require an authenticated session and redirect signed-out visitors to the login page. The signed-in identity is displayed in the workspace.
4. The authenticated request helper obtains the current access token and sends it as `Authorization: Bearer <access_token>` to Express.
5. The backend verifies the token with Supabase `getUser()` before running protected routes. Missing or invalid tokens are rejected with HTTP 401.
6. Express uses the verified user ID to stamp new records and restrict private reads, updates, and deletes. A per-request Supabase client uses the publishable key and the user's JWT so database RLS is enforced.

### Public and private data policy

The shared `products` and `departments` catalog is intentionally public to read. It contains reference data rather than account-specific stock. Ordinary users cannot modify the shared catalog. Legacy catalog write routes are protected by a server-only API key and are not used by the frontend.

The `user_inventory` table is private to each authenticated owner. The database enforces ownership with RLS policies for SELECT, INSERT, UPDATE, and DELETE. Policies compare `auth.uid()` to `user_id`; the UPDATE policy checks existing and resulting rows. Anonymous users cannot read private inventory. This protects the data even when Express is bypassed through the Supabase Data API.

The frontend's route guard improves the user experience, but it is not the security boundary. Express authorization and database RLS enforce actual access control. CORS restricts browser access to approved origins; it is not a replacement for authentication or RLS.

## Deployment

AntFresh uses two independent Vercel projects from the same codebase:

| Vercel project | Root directory | Framework |
| --- | --- | --- |
| `ant-fresh-api` | `frontend` | Vite |
| `ant-fresh-api-backend` | `backend` | Express |

The frontend's production environment variables point to the live API and existing Supabase project. The backend allowlist includes the local development frontend and live production frontend origins. Supabase Auth uses the live site URL and permits the appropriate local and production authentication redirect URLs.

The frontend's `vercel.json` rewrites client-side routes to `index.html`, allowing React Router to handle direct navigation and refreshes on pages such as `/dashboard/products`.

For the existing linked projects, run these commands from the repository root, selecting the intended project explicitly:

```bash
npx vercel --prod --project ant-fresh-api
npx vercel --prod --project ant-fresh-api-backend
```

A fresh checkout must first be linked to the correct Vercel project(s). Redeploy the affected application after changing environment variables. Frontend `VITE_` values are incorporated at build time.

## Verification and testing

Manual testing was performed using the browser, Postman, and the Supabase SQL Editor with two separate test accounts. The following summarizes the exercised behavior and expected security outcomes:

| Test | Expected outcome |
| --- | --- |
| Live frontend and API health | Both applications respond |
| Login and private inventory loading | Account identity and owned stock are displayed |
| Own inventory CRUD on live site | Create, read, update, and delete succeed |
| Missing or fabricated token | HTTP 401 |
| Valid token | HTTP 200 with authorized data |
| Another user's inventory GET, PUT, DELETE | HTTP 404 through Express |
| Forged ownership in Express request body | HTTP 400 |
| Direct Supabase cross-account GET, PATCH, DELETE | No unauthorized rows returned or changed |
| Direct Supabase forged INSERT | RLS rejection (PostgreSQL code `42501`) |
| Anonymous private inventory request | Permission denied; no private rows exposed |
| Database integrity after attacks | Both original inventory records remain intact |

The local Express tests, direct hosted Supabase tests, and live CRUD tests succeeded. Production authentication and cross-account update testing also succeeded, and final SQL verification showed the original inventory records unchanged. To reproduce the attacker tests, use two disposable accounts, verify their identities, and use the correct private inventory IDs. Use only the publishable key for direct Supabase RLS tests; a privileged secret would bypass the policies.

For final grading, open both production URLs in a private browser window and verify registration, login, logout, refresh persistence, and the protected dashboard. Test account credentials are provided separately through the Brightspace submission, never in GitHub or this README.
