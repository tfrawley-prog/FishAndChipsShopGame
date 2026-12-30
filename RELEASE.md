# Fry Tide — first release candidate (0.10.1)
**Status: browser candidate tested; App Store submission is gated on native build/device testing, final assets and billing decisions.**

## Scope
The first chapter is the original Australian coastal corner shop, with 18 authored shifts (six opening shifts and twelve original-store growth shifts), optional night rushes, cash-funded kitchen upgrades, staffing mastery, reputation, six/seven-star awards, four visible exterior renovations and five included trim finishes. The first release does not promise a playable valet, café or seafood-house building, separate kitchen room, seasonal cosmetics or additional furniture. Those remain expansion work. The test sandbox still exposes all 42 prototype scenarios and free fictional-cash/upgrade grants.

- Tester: repository root, existing local save key preserved.
- Public browser candidate: `/release/`, separate fresh local save namespace. Test grant code, controls, jump functionality and prototype branch choices are excluded from the candidate build, not merely hidden. The same-origin browser preview is not a strong isolation boundary; the native package includes only the release runtime and bundled art.
- Generate with `python3 tools/build_release.py`. The generated files are committed so the current GitHub Pages preview works without a build server. Do not edit generated files directly.
- All game currency is fictional. No actual purchases or remote entitlement service exist in this candidate.

## Security and privacy review
Implemented:
- No registration, account, email, advertising/analytics SDK, external script, remote gameplay service, location, contacts, camera, microphone, or card data.
- Content Security Policy allows same-origin scripts, local images and CSS, blocks inline scripts, remote connections, embedded objects, forms and workers. Inline CSS is permitted solely for game-state styling. No use of eval or remote scripts. Web hosting headers, frame isolation and origin boundaries additionally depend on deployment provider; GitHub Pages does not offer a custom HTTP-header configuration via this project.
- Save records bounded and validated before rendering or restoration: known role labels, order types, route/phase, numbers, arrays, timers, station states and report fields. Invalid/corrupt primary saves recover from a validated local checkpoint instead of injecting arbitrary HTML or starting an invalid simulation.
- Automatic saves during interactions and visibility changes, background simulation paused, backup of previously validated save, sound preference persistence, warnings when storage is unavailable, and conflict detection when another tab changes the same store. Local saves can still be lost if the browser clears data, the app is removed, or both local copies are corrupted. No cross-device sync or cloud recovery.
- Separate release and tester saves. The native packaging starter restricts WebKit navigation to bundled resources; direct payment bridges are absent.

**Threat model:** A user can edit their own local fictional cash, manipulate a browser or reverse engineer any offline game. No client-side save checksum, obfuscation or encryption can make that impossible. Do not treat local state as trusted proof of a real-money purchase, competitive score or account identity. Do not introduce public leaderboards, transferable assets or user accounts without a dedicated server-side trust and security design. No third-party penetration test or native security audit has been performed.

## Payment design before enabling purchases
The release remains fully playable without any purchase. If optional in-app purchases ship with 1.0:
- Use StoreKit 2 with real App Store Connect product IDs/prices; display the localized price and exactly what is included. Suggested IDs (provisional): `com.tfrawley.coastalstore.cash500`, `cash2500`, `cash10000` consumables; expansion/cosmetic non-consumables only when that content exists. Do not charge for unfinished features. No direct rating purchases.
- Verify StoreKit signed transactions using the platform verification result. Reject unverified results, unexpected product IDs, app/environment mismatches; do not trust a web message or local save as proof. Ensure a durable atomic transaction/grant journal keyed by transaction ID; never grant twice. Finish a transaction only after a durable grant. Handle pending, cancelled, interrupted, refund/revocation, offline and reconciliation cases. For consumables, robust restoration/cross-device guarantees require a carefully designed ledger; a local web save is not enough. Do not collect card information.
- Add Restore Purchases for restorable items, check entitlements at launch and on transaction updates. Provide purchase help. Test on StoreKit local environment, sandbox and TestFlight; do not use mock grants in production.
- If the first TestFlight is free with no IAP, no shop buttons pretending that real purchases exist. Add IAP in a subsequent approved build only after the above work is finished. 

## Branding clearance
Fry Tide is the approved working name for testing. Preliminary exact-text Australian and US trademark searches did not reveal an exact match, but an existing Philippine takeaway uses FRYTIDE. This is not global legal clearance; complete a professional trademark and artwork review before commercial distribution. No affiliation with the takeaway is intended.

## App Store listing draft
**Working name:** Fry Tide (testing only; formal clearance required before commercial release)
**Subtitle:** Cook, serve & grow your shop
**Category:** Games / Simulation; secondary Casual if appropriate.
**Description:** Start with a little fish-and-chip shop on the Australian coast and turn it into a thriving local institution. Tap to load the fryers, swipe to cook, serve hungry customers and watch your reputation grow. Invest your earnings in kitchen equipment, hire help as you master each role, and renovate your own corner store. Work through 18 increasingly busy shifts, earn bonus night rushes and aim for the Fry Tide Legend award. Play at your own pace with no account or forced advertising.
**Promotional text:** A little seaside shop. A lot of hungry locals. Build your coastal business, one order at a time.
**Keywords:** cooking,restaurant,tycoon,food,fish,chips,cozy,coastal,shop,cafe,simulation
**Screenshots to capture on actual supported devices:** title scene, first order, two simultaneous cooking stations, shift results, build studio renovation preview. Do not use mockups of expansion gameplay that does not exist.
**Privacy:** browser preview policy at `release/privacy.html`. Native privacy disclosure can be no data collected only after confirming the final signed bundle, host behavior, and any added StoreKit or SDK functionality. Use a final stable public privacy URL and a support contact/page approved by the owner. No private contact information is published in this draft.
**Age rating:** complete Apple's actual questionnaire from final build; no guessed rating.

## Required gates before App Store publishing
- [x] Isolate player and tester builds; remove unimplemented branch choices and paid placeholders.
- [x] Browser save validation, backup, recovery, storage failure and concurrent-tab testing.
- [x] Browser full 18-shift run: 356/356 served, zero walkouts or burns; earned upgrades, bonus night, report and final save/resume, four additional mobile viewport checks, and all 42 tester scenarios passed. Automated simulations do not replace human playtesting.
- [x] 21 invalid save variants plus malformed/oversized data, cross-build isolation, CSP inline script blocking, quota failure, old-format tester migration and concurrent-tab conflict tests.
- [x] Native packaging starter, bundled no-network game and provisional icon source package generated.
- [ ] Build the Xcode project and fix any iOS-specific issues; confirm real-device touch, audio, accessibility, orientation, low storage and interruption behavior.
- [ ] Validate persistence over native app force quit, update and restore. If WebKit file storage is unreliable, migrate to native atomic storage before launch.
- [ ] Final art review and name/asset rights verification. Approve app icon and screenshots.
- [ ] Apple Developer membership, registered bundle ID, team signing, final support contact and privacy policy URL; configure App Store Connect metadata and age rating.
- [ ] Choose free-only first build or verified StoreKit purchases. If purchases ship, implement and test the above transaction and restore flows, and submit the products.
- [ ] TestFlight on real supported iPhones with 20–30 players; review bugs, completion rates and spending interest (voluntary feedback, no tracking by default). Fix blockers; review actual screenshots and signed package.
- [ ] App Review; publish only once the owner approves the signed release.

Official guidance checked 30 December 2026:
- https://developer.apple.com/app-store/review/guidelines/
- https://developer.apple.com/app-store/app-privacy-details/
- https://developer.apple.com/app-store/submitting/
- https://developer.apple.com/help/app-store-connect/configure-in-app-purchase-settings/overview-for-configuring-in-app-purchases/
- https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-in-app-purchase/
