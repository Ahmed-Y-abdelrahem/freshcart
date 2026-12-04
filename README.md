# FreshCart

FreshCart is a React and Vite storefront for fashion, tech and everyday essentials. Guests can browse the catalog, search products, filter by category or brand, and open product details. A Route account is required for wishlist, cart, orders and checkout.

## Run locally

1. Install Node.js 20.19 or later.
2. Run `npm ci`.
3. Run `npm run dev` and open the URL printed by Vite.

Run `npm run build` to build the production site. Vercel serves the build from `dist` and rewrites direct routes such as `/login` to the React entry point. The storefront uses the Route E-Commerce API for catalog and account data.
