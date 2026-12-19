# Player framework lab (v1)
Test-only isolated journal. Open player-framework-test.html or use the new link in campaign-integration-test.html. The live game, campaign save schema, combat engine and reward claim paths are unchanged. The lab can copy existing test-only Vault collectible discoveries on demand; this is not a campaign reward grant.

## Approved decisions
- Backpack starts with 12 slots; the capacity field supports later expansion.
- Duplicate collectible discoveries increment counts in the separate Collection Book.
- Equipment reward source can be Vault, monster or future shop (simulated here).
- Five rarity levels: Common, Uncommon, Rare, Epic and Legendary.
- Gear that exceeds capacity is held in persistent Pending Rewards until equipped, sold, discarded or moved.
- Gold balance exists now; the shop is deferred.
- Six separate worn gear slots (ring, necklace, hat; footwear, bottoms, tops). Worn gear occupies no backpack space.
- Three per potion type in an independent pouch (explicit design choice for this lab; capped excess is reported, not stored).
- Five trophy types preserve the existing integration-test mastery model; simulated awards cannot change campaign trophies.

## Test-only assumptions
Equipment names, values and simulated Gold amount are illustrative. Combat attributes, potion effects, equipment drop tables, real shop and actual Vault reward grants are not enabled. Previous campaign/practice test discoveries can be copied manually and idempotently; only known collectible IDs are accepted. Ordinary Zonks and empty chests do not occupy any slots. Collection Book and actual campaign trophies are not migrated or altered.

## Save design
Versioned state uses only dungeon-match-player-framework-lab-v1 in localStorage; reward receipts provide idempotence within that state. Writes validate a draft before committing to storage. LocalStorage exceptions leave previous state unchanged; JSON export/import offers backup. The lab detects stale state before writes, but this is not a multi-device/cloud sync system. Pending rewards persist on restart. Production deployment will need integration with the campaign's existing save package and undo/recovery semantics before actual combat rewards are enabled.

## Test
Run: node player-framework.test.cjs
Browser test: grant a Baby Dragon twice, fill backpack, grant one more item, equip/sell/discard a pending item, test existing gear replacement, grant Gold, back up and reload. Open Collection and import prior test collectibles twice. Inspect trophy mastery and reset only the journal.
