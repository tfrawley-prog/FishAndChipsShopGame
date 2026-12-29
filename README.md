# Saltwater General Store — V0.7 Coastal Art Update

A portrait-first browser game set in a nostalgic Australian fish-and-chip shop, summer 1997.

## V0.7
- Integrated the supplied illustrated shop backdrop, branding, customer sprites and food icons as real game artwork.
- Added original illustrated kitchen equipment sprites, with dynamic food, cooking, ready, burn and fire feedback.
- Redesigned the title menu, cash/rating/time HUD, order dockets, upgrade screen and kitchen panels.
- Position the customer sprites on the shop's illustrated floor and keep the counter customer in a clear interaction zone.
- Preserve V0.6 order generation, station timing and capacity, upgrade costs, customer patience, difficulty modes, tutorial, and sound effects.
- Cache-bust the revised CSS and JavaScript so the existing GitHub Pages URL loads the update.

## Controls
Swipe down on the customer at the counter to take an order. Tap a station to load portions, swipe down to cook and swipe up when ready to serve. Drinks are instant. Orders complete automatically. The interactive tutorial teaches the first order.

## Run locally
`python3 -m http.server 8000` then open `http://localhost:8000`.

Art in `assets/art-v07/` includes player-supplied illustrations and newly created equipment graphics.

## V0.8 — Summer Shifts
Six authored shifts progress from quiet opening to Saturday beach rush. Click a customer at the bench to take a docket, tap to load and swipe down/up to cook and serve. Customers navigate the illustrated floor on waypoints with footstep animation and walk out after service. Each completed shift shows service stats, rating-based cash bonuses and equipment upgrades. Mid-shift upgrades pause all simulated time. The next shift checkpoint is stored locally on the device; opening a new game starts a fresh campaign.
