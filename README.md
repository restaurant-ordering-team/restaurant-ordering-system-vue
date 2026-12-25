# Bistro.Order

Bistro.Order is a Vue 3 restaurant ordering interface with customer ordering and separate admin, kitchen, waiter, and cashier workspaces.

## Requirements

- Node.js 22.18 or newer (or 24.12 or newer)
- npm
- The restaurant API server for live menu, table, order, and payment data

The frontend expects the API server at `http://localhost:8082` during local development. Vite proxies `/api` and `/uploads` to that server.

## Run locally

```sh
npm install
cp .env.example .env.local
npm run dev
```

Open the URL printed by Vite. Start the API server separately before using features that need live restaurant data. If it runs elsewhere, set `VITE_API_BASE_URL` in `.env.local` to its API base URL. Vite proxy targets can be changed in `vite.config.js`.

## Production build

```sh
npm run build
npm run preview
```

Set `VITE_API_BASE_URL` to the deployed API URL when building for a separately hosted API. The production host must also serve `index.html` for client-side routes such as `/menu`, `/kitchen`, and `/admin/dashboard`.

## Available workspaces

- Customer: browse the menu, manage a cart, place orders, view order history, and contact the restaurant.
- Admin: manage menu items, categories, users, tables, addresses, orders, reports, settings, and backups.
- Kitchen: review live orders and move them through pending, preparing, and ready states.
- Waiter: manage tables and create and review orders.
- Cashier: review orders and record payments.

Staff pages require a signed-in account with the matching role. The API remains the source of truth for live orders, menu data, and payment records.

## Optional sign-in integration

Set `VITE_GOOGLE_CLIENT_ID` to enable the Google sign-in button. Email/password sign-in uses the configured restaurant API.

## Project commands

```sh
npm run dev       # start the development server
npm run build     # create the production bundle
npm run preview   # serve the production bundle locally
```
