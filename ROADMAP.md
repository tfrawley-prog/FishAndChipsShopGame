# Saltwater General Store — game and product direction

The core is a hand-illustrated coastal Australian shop, summer 1997. Keep the original tap / load / swipe down / swipe up / serve interaction and warm, slightly nostalgic art. Growth is a reward for effective decisions and satisfying play, never a requirement to grind or pay.

## Playable today (V0.9)
- Six opening shifts with 36 additional authored branch scenarios (18 shifts per business campaign). Reputation drives customer demand and arrivals.
- Shop cash, food costs, wages, overheads, profit, equipment investment, and mastery-based hiring; staff currently handle drinks, fryers, the grill, and table service once unlocked.
- Restaurant and café branches introduce table delivery, different menu demand, prices, patience and overheads. The Original path focuses on throughput and bulk takeaway. The branch selection art is aspirational; all three still use the original interior footprint in this build.
- Optional high-rating Midnight Munchies bonus rounds. Earn real game cash for investment without risking reputation.
- Early expansion permit: an earned-cash shortcut to the business crossroads. The original route remains fully playable without purchasing anything.
- Auto-save one active store locally with exact running shift state, decision screen, report and completed campaign. The New Store action explicitly confirms a reset.

## Next chapter: more places, new hands-on roles
1. **Original** — an iconic, bustling local cornerstone. Upgrade shop fit-out, a takeaway hatch, second fryer bank, large local and tourist group orders. Lower overhead and higher volume.
2. **Beach café** — outdoor patio, bakery/coffee machine, breakfasts, table reservations and waiters. Moderate overhead, increased variety and table turns.
3. **Seafood house** — expanded premises, premium menus, guest bookings, parking/valet, high standards, larger operating costs and higher average tickets.
4. Build role mastery as a player. Once competent, hire and train a worker for that task, or retain manual control for lower running costs and higher speed. New jobs should introduce genuinely different, short tactile interactions. A valet chapter could use a top-down parking bay with simple drag/swipe controls and optional hire after mastery.
5. Create actual distinct venue backgrounds and navigation, upgrades that visibly change the equipment/space, themed events, and a final long-term prestige loop that preserves the player's chosen identity. Add authored episodes in batches; do not merely inflate a random order counter.

## App launch & optional purchases
- Free, full starter experience. Optional transparent A$2–3 starter capital/acceleration pack, cosmetics, and larger content expansions. All routes and basic advancement earnable through ordinary play. No forced ad watching, purchasable reputation, random paid rewards, or deliberately frustrating timers.
- A later chapter jump pack should clearly preview what it unlocks, include appropriate starter equipment and a quick orientation to the new role; preserve the player's option to play earlier chapters. Do not charge for stages that do not exist.
- The V0.9.3 GitHub Pages prototype uses clearly labelled free simulated purchases, not a payment checkout. The test-only grant handler must be disabled and local tester saves must not confer paid entitlements in production. When packaging on iOS, implement StoreKit in-app purchases, durable transaction/entitlement handling, restore purchases where applicable, actual price localization, testing in sandbox/TestFlight, clear privacy and app review metadata. Native persistent save storage first; optionally add iCloud sync after verifying conflicts and backups.
- Validate with 20–30 external players on real iPhones. Track tutorial completion, repeat sessions, time to first upgrade, abandonment, chosen paths, satisfaction, and voluntary purchase interest before setting prices. Iterate the first 10 minutes before building dozens of new venues.

Original storefront, café and seafood house concept cards: built-in image generation inspired by the project's supplied shop illustration, saved as `assets/art-v09/venue-original.webp`, `venue-cafe.webp`, and `venue-premium.webp`. These are in-game concept cards, not completed venue interiors.
- V0.9.1 introduces earnable Coastal Icon (6★) and Saltwater Legend (7★). These are fictional excellence awards above ordinary customer reviews; no paid purchase awards reputation directly. Better equipment, service and premises improve the player's ability to earn them.

## V0.9.3 tester-stage art pipeline
- Use Manage → Shop for free repeatable cash packs, kitchen and renovation packs, training and chapter selection. The same four kitchen stations and three fit-out upgrades remain earnable in normal gameplay.
- Artwork slots in `store.js` accept individual interior and exterior paths for each route and renovation tier; placeholder interiors retain the original furniture coordinates. Replace assets with approved illustrations, then update navigation geometry for each layout before expanding the playable floor.
- Art backlog: three visibly distinct venue interiors, four fit-outs per venue, corresponding exterior upgrades, kitchen station variants, patio and parking/valet scenes. Preserve the existing illustrated aesthetic and simple cooking interactions.

## Next art pass: connected, expandable spaces
- Design against one consistent illustrated camera angle, from the existing coastal store. Treat every space as its own scene, with a distinct walkable footprint and artwork. Add a simple scene switch only when that area is unlocked.
- **Kitchen first:** retain the existing four cooking controls; create a modular base galley, expanded prep bench and extra equipment bay, then commercial kitchen. Keep dockets accessible across rooms. Equipment and staffing should solve bottlenecks, not add unnecessary taps.
- **Outside second:** upgrade the existing shopfront in place (original signage and beach setting), then add route-specific takeaway window, outdoor café patio or premium entry/valet. Exterior gameplay should be unlocked only when its role exists.
- One approved concept per space first; then create backgrounds at each tier, equipment sprites and navigation geometry. Build and test the actual room switch and role before adding the next major space.

- V0.9.5 restores automatic delivery of all completed orders, including dine-in. The waiter earns additional table tips rather than requiring manual guest taps. Keep future role interactions genuinely useful and distinct.

## Build studio and original-store art milestone (V0.9.9)
The new Manage → Build shop studio has Overview / Outside / Inside / Kitchen views, the existing fit-out and machine upgrades, and a saved choice of counter/trim finish after the first fit-out. Build the original store out first, then extend the system to the café and seafood house; the first public version should be a satisfying complete original-store chapter rather than a set of unfinished areas.

Next art and gameplay sequence:
1. Approve a consistent wide, three-quarter shopfront camera using the Hastings Point-inspired creek, roadside, verandah and quiet Australian coastal setting. Keep the shop recognisably the same across its starting condition, refreshed fit-out, expanded local institution and signature store. Produce clean base artwork at each actual footprint, plus modular paint/trim and garden/planter layers that can be swapped without repainting unrelated objects.
2. Approve an interior art set with fixed collision geometry first. Add separate seating, table, flower and material selections only when the sprites and the corresponding room visuals are complete. Cosmetics should be optional, earnable, reversible and clearly previewed; no direct purchase of reputation.
3. Add a dedicated seating unlock once the original shop has progressed far enough. Before that, all finished takeaway orders leave automatically; do not display a service bell. For a casual dine-in store, the seated guest waits for an order-up bell and collects food from the counter. At the fancy restaurant, use a waiter/table service instead; add mastery and delegation only when the role is playable. Prototype and test the new flow independently before replacing the present automatic delivery.
4. Create a modular kitchen preview and then a distinct enlarged kitchen room. Art for different fryer/grill sizes should correspond to actual upgrade values; ensure the existing tap/swipe controls, dockets, and movement still work across rooms.
5. After the original-store chapter is polished, extend the same building system to expansion routes and optional seasonal skins. Keep the approved hand-illustrated style and architecture consistent.

## 0.10.0 release candidate
The free browser candidate is now deliberately scoped to the complete original-store 18-shift gameplay campaign. All four planned exterior stages are previewed as actual renovation artwork; the playable interior still retains its tested footprint. The owner may continue iterating the café, premium, valet, dine-in bell and modular room mechanics in the tester build without promising unfinished content publicly. See RELEASE.md for security limits and App Store release gates.
