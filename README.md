# Fry Tide — Coastal Shop Game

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
Five stars is excellent service. After choosing a business path, earn six-star Coastal Icon status by completing three consecutive exceptional profitable shifts, then seven-star Fry Tide Legend status with four more. Service, speed, food quality, waste and reputation all count; a poor shift can cost you an award. Elite reputation increases potential footfall and arrival pace. Prestige and progress save with the store; bonus rounds never progress or damage the award. No purchase can unlock an award.

## V0.9.2 — Couch-friendly
- Customer pathfinding actively keeps guests separated, accounts for the shop furniture, reserves waiting spots and yields around moving guests. Angry customers can react to a near-bump and damage reputation.
- Ingredient cost appears on every station and deducted cash. Fresh excess portions go to the local shelter without revenue; burnt/unfinished food is discarded. Both count against efficient cooking.
- Shift results show just customers, profit, rating, cash, bonus and the next action. Detailed stats remain on demand, and staff/equipment/growth are on a separate shop management screen.
- Order dockets now show only remaining quantities and checkmarks, with one patience bar, and feedback no longer sits over the dockets.

## V0.9.3 — Tester shop and renovation framework
- In Manage → Shop, simulated FREE purchases add $500, $2,500 or $10,000 of fictional cash, repeatable up to the normal wallet limit. Upgrade packs max all kitchen stations or the building, or unlock hiring mastery (normal hire costs, staffing limits and wages still apply). No real payments or reputation grants.
- In Manage → Kitchen, all four machines have six earnable levels; drink upgrades increase the queue capacity and speed. In Manage → Building, three earnable renovation levels increase new customers' patience and change the visible counter finishes, signage and kitchen trim. All can be purchased with normal earned cash, no test purchase required.
- The tester chapter selector can jump directly to any of the 42 existing shift scenarios, across the three branch paths or the starter shop. A confirmed mid-shift jump settles incurred operating costs, clears unfinished orders and retains cash, upgrades and rating. No unseen or unbuilt stages are advertised as playable.
- Exterior concept previews and original-footprint interior placeholders use the per-route/per-tier artwork manifest in `store.js`. Final drawn interiors, exterior variations, and equipment models will be developed with the owner. No new furniture is introduced until corresponding navigation can be tested.
- Building and drink tiers persist in the existing local save; old campaigns default to original fit-out and level-one drinks without resetting existing progress.
- **Development only:** `TEST_STORE` is explicitly enabled for this prototype. Before production distribution disable/remove mock grants and use a verified StoreKit entitlement flow; never treat local test grants as real purchases.

## V0.9.4 — Save and return
Tap the Fry Tide logo during gameplay to pause and confirm returning to the main menu. Cancel resumes the exact shift. Confirm saves before returning; Continue resumes the active store. Reports, business selection and management also have a confirmed return control.

## V0.9.5 — Automatic meal delivery
All finished orders are served automatically, including dine-in tables. The optional waiter earns additional table tips; the normal kitchen and cash mechanics remain the same. Fully completed dockets in older saves are served on resume.

## V0.9.6 — Living title screen
The menu uses the full shop illustration with a slowly rotating ceiling fan, a floating logo and simple start/continue actions. Progress details are compact and only visible for an existing save. The same save and new-store confirmation controls remain.

## V0.9.7 — Coastal artwork-first menu
The approved storefront illustration forms the whole menu, with two enamel-style buttons, a sound icon, a slowly turning verandah fan, a tiny sign sway and soft ocean glints. There is no era label, cash, shift or rating on this screen; the active game's HUD still shows progress. The wider illustrated coast is accessible through Manage → Growth → Explore the coast and from the business crossroads. It is a scenic world preview, not yet a navigable game area. New-store confirmation and existing campaign saves are unchanged. All animated title and world elements respect reduced motion.

## V0.9.8 — Friendly pause hub and service celebrations
- The wide creek-and-coast scene is the main menu with moving surf and an occasional small passing car. The close-up storefront without the fan is the original business's exterior preview.
- Manage opens an illustrated hub with five large cards. Each opens its own focused page, with a back control, persistent shop-cash balance and resume button. Existing equipment, staff, building, growth and simulated tester purchases still work.
- A completed order gets a compact coin/star bounce; genuinely consecutive quick orders trigger milestones at 3, 5, 8, 10 and every five thereafter. Slow orders, walkouts and burnt food reset the current streak. Best streak is saved with shift statistics. Visual milestones do not award additional cash or rating.
- Shift results use the illustrated stars; reports, crossroads and confirmation controls share the warmer rounded enamel styling. Reduced motion disables scenic motion and keeps service feedback readable without animation.

## V0.9.9 — Build your shop
Manage → Build shop starts with a property overview and separate Outside, Inside and Kitchen views. The existing three fit-out upgrades are available from the same studio; the Kitchen view shares the same real equipment levels and costs as Manage → Kitchen. Inside, the first purchased fit-out unlocks five included counter/trim choices that persist in the local campaign and appear in the playable shop. Exterior paint, garden, seating and furniture-specific art are planned, not yet customisable. The camera artwork and floor collision footprint are unchanged. No new charge or reputation boost is attached to changing trim.

The early shop no longer displays a service bell. The current café has a decorative bell only after the table-service branch unlocks, and the premium restaurant does not display a pickup bell. Automatic meal delivery and the completion chime are preserved. Manual bell-to-collect gameplay belongs to the future casual dine-in chapter. A distant seabird replaces the passing car on the title and coast scenes; moving waves remain.

## V0.10.0 — First release candidate
The original tester URL remains available with the existing campaign and free prototype grants. The separate [player candidate](https://tfrawley-prog.github.io/FishAndChipsShopGame/release/) starts a clean original-store campaign, includes 18 authored shifts, removes all tester-only grant code and unfinished route choices, and adds the four illustrated renovation exteriors. Save data is validated, has a last-good checkpoint, and displays recovery or save-failure warnings. Simultaneous open tabs no longer silently overwrite another active store. The game does not collect accounts, analytics, payment details or personal data.

Build via `python3 tools/build_release.py`. Run browser tests against a local server (see tests). For native iPhone preparation, `python3 tools/package_ios.py` produces a self-contained Xcode source ZIP. Real-device native QA, signing, final icon/policy/support contact and verified StoreKit integration remain required before App Store release. See [RELEASE.md](RELEASE.md).

## V0.10.1 — Fry Tide rebrand
New title, signage, shop artwork, icon and iOS project name. Existing browser saves retain their internal keys for backward compatibility; gameplay and release scope are unchanged.
