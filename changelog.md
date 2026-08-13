# Bite Changelog

All notable changes to this project are documented in this file.

## [3.0.0] - 2026-08-13

### Product
- Rebuilt the app as **Bite**, an Indian food discovery and ordering experience inspired by Zomato.
- Replaced the shopping superapp metaphor with a restaurant → menu → cart → orders workflow optimized for the Indian market.

### Design System
- Established a food-commerce visual system using VoltAgent semantic-token methodology.
- Primary action color: `#E23744` (Zomato red), pressed state `#C42531`.
- Ink `#1C1C1C`, surface `#FFFFFF`, warm neutral `#F8F8F8`.
- Added semantic rating colors and veg / non-veg dietary markers.
- Typography hierarchy, spacing scale, radius tokens (8–12 px), subtle shadows, and reduced-motion support.

### Components
- `RestaurantCard` — image-first discovery card with rating, cuisine tags, ETA, and offers.
- `FoodItemCard` — menu item card with dietary badge, price, and add-to-cart flow.
- `RatingBadge` — accessible rating chip with semantic color.
- `ModeToggle` — Delivery / Dining Out switch.
- `SearchBar` — persistent, accessible search input.
- `FilterSheet` — mobile-first bottom-sheet filters for search.
- `QuantityStepper` — ADD button that morphs into a stepper without layout jump.
- `StickyCartBar` — floating cart summary with item count and total.
- `BottomNav` — mobile-first tab bar with badge counts.
- Skeleton, empty, and error states across routes.

### Routes
- **Home / Discovery**: location selector, mode switch, category shortcuts, discovery feed.
- **Search**: suggestions, cuisines, and bottom-sheet filters.
- **Restaurant Detail**: menu sections with veg/non-veg markers and in-place add-to-cart.
- **Cart / Checkout**: bill breakdown, delivery fees, taxes, payment CTA, and applied offers.
- **Orders / Tracking**: status timeline and reorder affordance.
- **Returns**: return stage tracker and refund status.
- **Profile**: saved addresses, masked payment methods, preferences, and budget settings.

### Data
- Replaced product catalog with realistic Indian-market restaurants, cuisines, and menu items priced in INR.
- Added 10+ restaurants, detailed menus, ratings, ETAs, and offers.

### Performance & Accessibility
- Lazy-loaded images.
- 44 px minimum touch targets.
- Visible focus states (`:focus-visible`).
- Responsive breakpoints: 320 / 375 / 768 / 1280 px.
- Reduced-motion media query respected.

---

## [2.0.0] - 2026-08-12

### Product
- Evolved the shopping companion into a **decision-first personal shopping superapp**.
- Centered the UX around fast comparison, budget guardrails, and price intelligence.

### Features
- **Home dashboard**: personalized feed, active price drops, pending deliveries.
- **Unified product search**: advanced filters for price, rating, and discount.
- **Comparison engine**: side-by-side comparison for 2–4 products with a weighted "best value" recommendation.
- **Wishlist / collections**: multi-collection support with notes and target prices.
- **Price intelligence**: 12-week price history charts.
- **Orders tracker**: status timeline and returns page.
- **Personal finance guardrails**: monthly budget tracking and wishlist purchase-impact analysis.
- **Saved addresses / payments**: masked sensitive data.
- **Profile / preferences**: preferred sellers, categories, and currency.

### Data
- Rebuilt dataset with 18+ products in INR, detailed specifications, and 12-week price histories.
- Added decision scoring weights for comparison recommendations.

### Navigation
- Switched to dual navigation: desktop sidebar + mobile bottom bar.

---

## [1.0.0] - 2026-08-11

### Product
- Initial release: **personal shopping companion** superapp.

### Features
- Curated shopping home feed.
- Unified product search.
- Wishlist and collections.
- Price tracking and alerts.
- Order and returns tracker.
- Saved addresses and payment preferences.
- Profile and preference management.

### Tech Stack
- TanStack Start v1 + React 19 + TypeScript.
- Tailwind CSS v4 + shadcn/ui.
- Client-side persistence via `localStorage`.
- Mobile-first responsive layouts.

### UX
- Dashboard optimized for fast comparison and decision-making.
- Sample data seeded so the app feels complete on first load.
- Empty states, filters, and clear navigation.

---

## SEO & Indexing

### 2026-08-13
- Added unique page metadata, Open Graph tags, and canonical URLs for every route.
- Added JSON-LD structured data (`Organization`, `WebSite`, `Restaurant`, `CollectionPage`).
- Implemented `/sitemap.xml` server route covering static and dynamic restaurant routes.
- Connected and verified Google Search Console property.
- Submitted `https://purchase-companion.lovable.app/sitemap.xml` to Google Search Console.
