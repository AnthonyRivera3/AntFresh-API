# AntFresh-API
This is a API developed for my supermarket. With this API you will have access to foods, utilities, beverages, pet food,. Not only that but you will have my pricing, (quantity baby sku count) and pallet counts for each product. This API was built for a school project to create an API from supabase backend that communicates to a backend server.



Course: CSC 436 — Full-Stack Web Development, Fall 2026
Project: Project 4 — Express + Supabase API
Live API
Production base URL: https://ant-fresh-api-backend.vercel.app

Public example request:
GET https://ant-fresh-api-backend.vercel.app/api/products?department=Dairy
Browse all products · Browse departments
Technology Stack
- Node.js and Express: HTTP server, REST routing, and middleware.
- TypeScript: Typed application code and Supabase-generated database types.
- ES modules (ESM): import / export syntax with "type": "module".
- Supabase / PostgreSQL: Persistent relational inventory database.
- Vercel: Serverless backend deployment.
- dotenv: Local environment variable configuration.
- Postman: Manual endpoint and authentication testing.
Features
- Full CRUD (create, read, update, delete) for products.
- Read-only department catalog and department-specific product listings.
- Product filtering by department, SKU, brand, and stock availability.
- Sorting by ID, name, price, quantity, or pallet count.
- API key authentication for inventory modifications.
- Request body and route parameter validation.
- Request logging and centralized JSON error handling.
- Relational database with 12 departments and an initial seed of 600 products.

The client sends HTTP requests to Express. The routes validate incoming data and use a typed Supabase client to query or modify the database. The Supabase service credential is used only on the server. Errors are returned as JSON rather than HTML stack traces.

