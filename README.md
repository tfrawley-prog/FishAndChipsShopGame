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

## V0.9 — Your Coastal Business
- Reputation determines the forecast customer count and arrival pace. Lower ratings mean fewer potential sales and an easier opportunity to recover.
- Six opening shifts, then a choice of three businesses with twelve distinct shifts each (42 authored shift scenarios in total, 18 per campaign). Original shop focuses on takeaway volume, café and seafood house introduce optional dine-in table service and differing prices/patience.
- Earn staff mastery by doing jobs yourself before hiring helpers; staff cost cash to hire, wages per shift, and work slightly slower. Staff limits expand with your business. Equipment now supports six tiers.
- Earn optional Night Rush bonus rounds from good shift ratings; higher takings, faster customers, no reputation penalty. An earned-cash expansion permit can unlock the branch early.
- Kitchen controls retain tap/load and swipe/down/up, now with tactile feedback, clearer status lights and visible queued drink pouring. Added growth map, saved staff/business progress and legacy checkpoint migration.
- All currency is fictional in-game cash. Real payments, account-backed entitlements, additional venues and valet gameplay are future features; not simulated as real purchases.
- Store resumes from an automatic per-second on-device save: customers, exact active cooking times, dockets, money, staff, route, bonus rounds and results. Closing/reloading pauses simulation rather than running the shop in the background. New Store explicitly confirms replacement. V0.8 between-shift saves migrate on Continue.
- During a shift, the wallet reserves accrued ingredient costs, wages and overhead so equipment buyers cannot spend those liabilities.

## V0.9.1 — Coastal excellence
Five stars is excellent service. After choosing a business path, earn six-star Coastal Icon status by completing three consecutive exceptional profitable shifts, then seven-star Saltwater Legend status with four more. Service, speed, food quality, waste and reputation all count; a poor shift can cost you an award. Elite reputation increases potential footfall and arrival pace. Prestige and progress save with the store; bonus rounds never progress or damage the award. No purchase can unlock an award.

## V0.9.2 — Couch-friendly
- Customer pathfinding actively keeps guests separated, accounts for the shop furniture, reserves waiting spots and yields around moving guests. Angry customers can react to a near-bump and damage reputation.
- Ingredient cost appears on every station and deducted cash. Fresh excess portions go to the local shelter without revenue; burnt/unfinished food is discarded. Both count against efficient cooking.
- Shift results show just customers, profit, rating, cash, bonus and the next action. Detailed stats remain on demand, and staff/equipment/growth are on a separate shop management screen.
- Order dockets now show only remaining quantities and checkmarks, with one patience bar, and feedback no longer sits over the dockets.
