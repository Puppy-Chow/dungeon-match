# Loot & rarity v2 — test build
- Existing test inventory schema remains v1 to preserve the test journal. New catalog entries and rarity metadata work with old ownership.
- Five color/diamond tiers now apply to equipment and collectibles. Sample rarity assignments, equipment names, sale prices and weighted Vault drops are provisional.
- Vault colors remain independent of reward rarity. The aura appears at half-open and the prize rises after opening; reduced motion remains supported.
- Both practice and campaign Vault visits grant rewards only to the isolated framework test journal. A persisted visit/round receipt prevents duplicate grants on resume. Existing pre-inventory collectibles can still be imported; newly owned entries are skipped by the import.
- The floating dock is adapted from Floating Possessions Lab. It connects to the test journal, preserves grouped/separate panels, horizontal/vertical/diagonal dock orientation, compact icon, auto-hide, hover expansion, desktop drag/resize and one panel on mobile. The default is collapsed. The old prototype is unchanged. The dock reads actual test possessions and links to management; it doesn't trigger combat actions.
- Test campaign trophies may mirror upward to journal; journal simulated trophy awards never affect campaign logic.
- Combat effects, actual monster drop tables, production save integration, shop, and service worker pre-cache revision remain deferred; assets are local, but new script availability must be verified online before testing offline.
- Test: node player-framework.test.cjs; node vault-ownership.test.cjs from repository root (test path adjusted below).
