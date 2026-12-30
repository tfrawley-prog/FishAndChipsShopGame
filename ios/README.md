# Saltwater iPhone release candidate (native packaging starter)

This is an Xcode source project with the tested browser game bundled locally when generated. It does not require a network, user account, ads, analytics SDK or third-party packages. The provisional app icon uses the existing original-store artwork.

**Not yet a signed iPhone app.** The native shell has not been compiled or run on an iPhone in this Linux environment. It must pass actual Xcode and device testing before TestFlight or distribution. The website test results do not certify WebKit, audio, touch, or saved-data persistence across native app updates.

1. From the repository, run `python3 tools/package_ios.py` (requires Pillow), or extract the generated source ZIP with its web assets already included.
2. On a Mac with Xcode, open `Saltwater.xcodeproj`, select an iPhone simulator, and build. For a signed device build choose the owner's Team in Signing & Capabilities and register an available bundle identifier. The identifier in this project is provisional.
3. Test on real iPhones, including low storage, force quit, interruption, background/resume, offline, app updates and WebKit process termination. Audit whether bundled file-origin WebKit storage reliably persists through an upgrade; if not, implement a native atomic save store with an allowlisted bridge and migrate the local save before shipping.
4. Confirm the final icon, screenshots, privacy disclosure and support contact. Verify art rights and app name availability. Submit a free build through TestFlight. Do not enable the tester root in the native bundle.
5. If launching with paid packs, implement and validate StoreKit 2 verified transaction processing, restoration and transaction deduplication before submission. This candidate has no live purchase flow and does not grant paid entitlements. See RELEASE.md in the repository.

No purchase, account enrollment, signing, TestFlight upload or App Store submission has been performed.
