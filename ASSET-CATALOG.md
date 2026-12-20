# Dungeon Match Asset Catalog and Commercial-Use Audit

Audit date: 2026-12-19  
Scope: files on the `main` test repository, including the campaign, side quests, Treasure Vault, player framework, PWA icons, and floating loot UI.

This is a practical release audit, not legal advice. “Commercially usable” still means following the listed license and preserving required notices.

## Status key

- **Cleared** — verified license permits commercial publishing.
- **Project-authored** — created as part of Dungeon Match; keep source/provenance records.
- **Restricted rendering** — the game calls a Unicode character, but the visible artwork comes from the player’s operating system or browser vendor.
- **Provenance needed** — no source/license record is currently stored with the file.

## Current asset catalog

| Asset group | Where used | Current source | Status | Commercial-release action |
|---|---|---|---|---|
| Colored animated treasure chests | Treasure Vault | “Colorful Treasure Chests” by ChrisPpop | **Cleared — CC0 1.0** | Keep. Credit is optional but already displayed and should remain. |
| Item and equipment pictures | Potions, collectibles, equipment, Gold, Zonks | Embedded Game-Icons.net and Twemoji | **Cleared in test — CC BY 3.0 / 4.0** | Preserve attribution; review art before promoting to production. |
| Trophy and mastery pictures | Test Trophy Room and journal | Embedded Game-Icons.net; other side-quest trophy UI unchanged | **Cleared in test journal — CC BY 3.0** | Extend to remaining trophy screens in a future pass. |
| Match-board symbols | Axe, shield, bow, sword, potion, spellbook, D20, rune | Campaign test: locally embedded Game-Icons.net art; live campaign: device emoji | **Cleared in test — CC BY 3.0**; live art still restricted rendering | Test the artwork before promoting it. Golden D20 shares the cleared D20 art. Special effect icons and other game screens remain outside this pass. |
| Monsters, realms, spells, status icons, navigation icons | Campaign and side quests | Platform-rendered emoji | **Restricted rendering** | Replace in phases; avoid treating screenshots containing vendor emoji as project-owned artwork. |
| Inline d20 favicon | Test/campaign HTML | Project-authored SVG geometry and CSS colors | **Project-authored** | Keep; retain the editable SVG source and add it to the brand source folder when created. |
| `icon-192.png` and `icon-512.png` | Installed PWA/home-screen icon | No provenance record stored beside the files | **Provenance needed** | Re-export from the project-authored d20 SVG or document their existing source before commercial release. |
| UI panels, borders, gradients, rarity glows, and animations | Entire game | Project HTML/CSS/JavaScript | **Project-authored** | Keep. Continue preserving source history. |
| Text typeface | Entire game | Device `system-ui` font stack | **System-provided; not redistributed** | Fine for the web app. Do not package the underlying proprietary font files. |
| Sound and music | — | None found | **No asset currently present** | Establish a license rule before adding audio. |

## Core match tile art (campaign integration test only)

Game-Icons.net icons made by Lorc and Delapouite, licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The original black background was removed and the foreground recolored with gradients. The SVG path data is embedded in `campaign-integration-test.html`, so it has no third-party runtime request. Credits are also displayed in the test page.

| Tile | Original artwork | Creator | Source blob SHA |
|---|---|---|---|
| D20 / Golden D20 | [D20](https://github.com/game-icons/icons/blob/master/delapouite/dice-twenty-faces-twenty.svg) | Delapouite | `e3079e84ab3a5646ca70a3e9a4c280f08d6234e8` |
| Sword | [Crossed swords](https://github.com/game-icons/icons/blob/master/lorc/crossed-swords.svg) | Lorc | `38f2a8c74b206fc0285f470c1731e62aa0e310f2` |
| Axe | [Battle axe](https://github.com/game-icons/icons/blob/master/lorc/battle-axe.svg) | Lorc | `444f7fc57a58eae8806dfe3cb86083d804165f07` |
| Shield | [Edged shield](https://github.com/game-icons/icons/blob/master/lorc/edged-shield.svg) | Lorc | `a03378eb31de531fb81fe6fd85ca782ed1ff6a76` |
| Bow | [Bow and arrow](https://github.com/game-icons/icons/blob/master/delapouite/bow-arrow.svg) | Delapouite | `9aa7c6bd21ca7109f65e1b8148cc1ab938d5d81f` |
| Rune | [Crystal ball](https://github.com/game-icons/icons/blob/master/lorc/crystal-ball.svg) | Lorc | `7c0c8482ab0620171a53fdb3273f081ba37732a3` |
| Potion | [Heart bottle](https://github.com/game-icons/icons/blob/master/lorc/heart-bottle.svg) | Lorc | `e920c3d5f0c5af5e505c8e674ad11d4a4998efd9` |
| Spellbook | [Open book](https://github.com/game-icons/icons/blob/master/lorc/open-book.svg) | Lorc | `4bfefb16dd12b626449e589dd3117ae376f0d1a4` |

Source license: [Game-Icons repository license](https://github.com/game-icons/icons/blob/master/license.txt). The normal and golden D20 share a source. The remaining board special symbols and all non-board art are unchanged.

## Loot catalog artwork (shared test framework only)

All 46 item and 5 trophy entries have embedded, attributed test artwork. The 5.6.14 test expands equipment to 30 items (six slots × five rarities). The original emoji field remains a text/accessibility fallback for older cached clients; it is not the intended art. Existing item IDs, ownership and rarity remain unchanged; the new equipment IDs extend the catalog without changing the save schema. Locked trophies and undiscovered collectibles remain concealed in the journal. The read-only art gallery previews all artwork without granting anything.

The five dragon variants use the same Twemoji dragon face with recolored scales (gray, green, ice blue, purple and gold). These, the owl, mimic, and chicken are illustrative placeholders, not bespoke plush or rubber-toy illustrations. Game-Icons silhouettes have transparent backgrounds and color shading; high rarity adds an increasingly strong border or glow. Trophy mastery frames use bronze, silver and gold separately from item rarity. The existing CC0 chest sprites are unchanged.

Icons made by Lorc and Delapouite, [Game-Icons.net](https://game-icons.net/), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Color graphics by [Twemoji contributors](https://github.com/jdecked/twemoji), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Source artwork is embedded with no network request. Game-Icons original backgrounds were removed; palette and gradient adaptations are by Dungeon Match. Twemoji dragon colors were modified; owl, chicken and dust art are unchanged.

| Catalog ID | Individual source | Attribution / license | Source blob SHA |
|---|---|---|---|
| `health-potion` | [lorc/heart-bottle.svg](https://github.com/game-icons/icons/blob/master/lorc/heart-bottle.svg) | Lorc · CC BY 3.0 | `e920c3d5f0c5af5e505c8e674ad11d4a4998efd9` |
| `mana-potion` | [lorc/round-bottom-flask.svg](https://github.com/game-icons/icons/blob/master/lorc/round-bottom-flask.svg) | Lorc · CC BY 3.0 | `5b1eca4d40a85bfe9e12e9564f1841080792dc52` |
| `shield-potion` | [lorc/edged-shield.svg](https://github.com/game-icons/icons/blob/master/lorc/edged-shield.svg) | Lorc · CC BY 3.0 | `a03378eb31de531fb81fe6fd85ca782ed1ff6a76` |
| `baby-dragon` | [assets/svg/1f432.svg](https://github.com/jdecked/twemoji/blob/main/assets/svg/1f432.svg) | Twemoji contributors · CC BY 4.0 | `1c1b4347daa1cde112991ca2989aeabf3903027a` |
| `forest-dragon` | [assets/svg/1f432.svg](https://github.com/jdecked/twemoji/blob/main/assets/svg/1f432.svg) | Twemoji contributors · CC BY 4.0 | `1c1b4347daa1cde112991ca2989aeabf3903027a` |
| `frost-dragon` | [assets/svg/1f432.svg](https://github.com/jdecked/twemoji/blob/main/assets/svg/1f432.svg) | Twemoji contributors · CC BY 4.0 | `1c1b4347daa1cde112991ca2989aeabf3903027a` |
| `arcane-dragon` | [assets/svg/1f432.svg](https://github.com/jdecked/twemoji/blob/main/assets/svg/1f432.svg) | Twemoji contributors · CC BY 4.0 | `1c1b4347daa1cde112991ca2989aeabf3903027a` |
| `golden-dragon` | [assets/svg/1f432.svg](https://github.com/jdecked/twemoji/blob/main/assets/svg/1f432.svg) | Twemoji contributors · CC BY 4.0 | `1c1b4347daa1cde112991ca2989aeabf3903027a` |
| `mimic-plush` | [delapouite/mimic-chest.svg](https://github.com/game-icons/icons/blob/master/delapouite/mimic-chest.svg) | Delapouite · CC BY 3.0 | `a75b5f1da5c043cea5b99a5e7345a28e8d884ef4` |
| `baby-owlbear` | [assets/svg/1f989.svg](https://github.com/jdecked/twemoji/blob/main/assets/svg/1f989.svg) | Twemoji contributors · CC BY 4.0 | `bb0d461ab47a7663615da4e10f1cdef481c88b8b` |
| `ancient-key` | [lorc/key.svg](https://github.com/game-icons/icons/blob/master/lorc/key.svg) | Lorc · CC BY 3.0 | `f17b52e4d322460b33339bff456faa15227222ca` |
| `moonstone` | [lorc/moon.svg](https://github.com/game-icons/icons/blob/master/lorc/moon.svg) | Lorc · CC BY 3.0 | `0a0af1ad23a6f860e26623a0a6dee10654c0c774` |
| `sealed-scroll` | [lorc/scroll-unfurled.svg](https://github.com/game-icons/icons/blob/master/lorc/scroll-unfurled.svg) | Lorc · CC BY 3.0 | `4449606db04aece54f6ab47e65a57d5283c948ff` |
| `rubber-chicken` | [assets/svg/1f414.svg](https://github.com/jdecked/twemoji/blob/main/assets/svg/1f414.svg) | Twemoji contributors · CC BY 4.0 | `b08f7a2b02d39c0341ff42f0cac10ea172dd8932` |
| `empty-chest` | [assets/svg/1f4a8.svg](https://github.com/jdecked/twemoji/blob/main/assets/svg/1f4a8.svg) | Twemoji contributors · CC BY 4.0 | `006e04ad4191b257d9cf63b5403a0953c77d67f5` |
| `gold-25` | [delapouite/coins.svg](https://github.com/game-icons/icons/blob/master/delapouite/coins.svg) | Delapouite · CC BY 3.0 | `a91560ded153b20f52633aafe8fbe1ba70b8e693` |
| `copper-ring` | [delapouite/power-ring.svg](https://github.com/game-icons/icons/blob/master/delapouite/power-ring.svg) | Delapouite · CC BY 3.0 | `f49c0b4d056a8f032a06b3d194a617f927bb1946` |
| `moon-necklace` | [lorc/gem-pendant.svg](https://github.com/game-icons/icons/blob/master/lorc/gem-pendant.svg) | Lorc · CC BY 3.0 | `bb1fa7d45b1dc36aa1d113c33c55c9372eac8302` |
| `mage-hat` | [lorc/pointy-hat.svg](https://github.com/game-icons/icons/blob/master/lorc/pointy-hat.svg) | Lorc · CC BY 3.0 | `a07060ea7b7289755c4fe1c0b8bb25112733309f` |
| `trail-boots` | [lorc/boots.svg](https://github.com/game-icons/icons/blob/master/lorc/boots.svg) | Lorc · CC BY 3.0 | `737cbbfd0fa2110ccd4a3c46efadd07fd7121cd9` |
| `runic-bottoms` | [lorc/trousers.svg](https://github.com/game-icons/icons/blob/master/lorc/trousers.svg) | Lorc · CC BY 3.0 | `92c23742d1e72f93e2e8afcfad46bf75d15a62ee` |
| `dragon-top` | [lorc/armor-vest.svg](https://github.com/game-icons/icons/blob/master/lorc/armor-vest.svg) | Lorc · CC BY 3.0 | `2c734e062045f72cb154f99891f86659cea5ac2e` |
| `clarity` | [lorc/crystal-ball.svg](https://github.com/game-icons/icons/blob/master/lorc/crystal-ball.svg) | Lorc · CC BY 3.0 | `7c0c8482ab0620171a53fdb3273f081ba37732a3` |
| `sigil` | [lorc/cut-diamond.svg](https://github.com/game-icons/icons/blob/master/lorc/cut-diamond.svg) | Lorc · CC BY 3.0 | `6e3ba7252298fd87425e5c21a4200fecabd9cf64` |
| `dice` | [delapouite/dice-twenty-faces-twenty.svg](https://github.com/game-icons/icons/blob/master/delapouite/dice-twenty-faces-twenty.svg) | Delapouite · CC BY 3.0 | `e3079e84ab3a5646ca70a3e9a4c280f08d6234e8` |
| `rune` | [lorc/checked-shield.svg](https://github.com/game-icons/icons/blob/master/lorc/checked-shield.svg) | Lorc · CC BY 3.0 | `f7de7935b441b6830e0fdac469da304457d100ea` |
| `vault` | [lorc/trophy.svg](https://github.com/game-icons/icons/blob/master/lorc/trophy.svg) | Lorc · CC BY 3.0 | `2476e59525e6d8293b0044c4485f7b4bec119d2a` |

Remaining vendor-rendered art includes non-board combat/status/spell/monster symbols, auxiliary navigation and side-quest imagery. Live campaign artwork has not been promoted from the test.

## Recommended commercially publishable replacement stack

### 1. Core fantasy game art: Game-icons.net SVGs

- License: **CC BY 3.0**; commercial use and modification are allowed with creator credit.
- Best for: match tiles, weapons, shields, potions, spell symbols, monsters, trophies, equipment silhouettes, and relics.
- Why: a coherent fantasy vocabulary, recolorable SVGs, and enough variations to make rarity visually exciting.
- Requirement: record each icon’s title and artist and include a Credits/Legal screen.

### 2. General interface controls: Google Material Symbols/Icons

- License: **Apache 2.0**.
- Best for: Settings, close, minimize, import/export, backpack capacity, navigation, visibility, sound, and accessibility controls.
- Why: clear at small sizes and separates interface controls from fantasy loot artwork.
- Requirement: include the Apache 2.0 license in third-party notices.

### 3. Fast consistent color replacement: Google Noto Emoji resources

- Image resources: generally documented by the project as **Apache 2.0**; the emoji font is **SIL Open Font License 1.1**.
- Best for: temporary replacement of color collectibles and expressive creatures while original art is developed.
- Why: removes Apple/Samsung/OS-dependent rendering and makes screenshots consistent.
- Requirement: store the selected files locally, preserve the applicable license, and verify the license for each downloaded resource path. Do not assume the font license and image-resource license are identical.

### 4. Existing Treasure Vault chests

- License: **CC0 1.0**; commercial use is explicitly allowed.
- Recommendation: keep these as the first verified art family and build the reveal animation around them.

### 5. Future original hero assets

Commission or create original art for the assets that define Dungeon Match emotionally:

- Plush Baby Dragons and humorous Zonks
- Legendary equipment
- Realm bosses
- Trophy emblems
- App/store icon and promotional art

These should not be delegated to generic icon packs long-term; they are the best candidates for distinctive project-owned art.

## Proposed replacement order

1. **Core match tiles** — players see these most often.
2. **Loot catalog and rarity variants** — equipment, collectibles, potions, and trophies.
3. **Spells, combat status, and monsters.**
4. **Navigation and utility controls.**
5. **Marketing screenshots and store graphics** only after the first four groups no longer depend on vendor emoji.

## Required repository additions before commercial release

- `THIRD-PARTY-NOTICES.md` with asset title, creator, source URL, license, modifications, and files used.
- `assets/manifest.json` with a stable asset ID for every shipped image.
- A checked-in copy of every required license text.
- An in-game Credits/Legal screen linked from Settings.
- A release test that rejects catalog entries marked `platform-emoji`, `provenance-needed`, or `commercial-use-unclear`.

## Verified sources

- ChrisPpop, Colorful Treasure Chests: https://chrisppop.itch.io/colorful-treasure-chests
- CC0 1.0: https://creativecommons.org/publicdomain/zero/1.0/
- Game-icons.net licensing and credit format: https://game-icons.net/about.html
- Google Material Icons license: https://github.com/google/material-design-icons/blob/master/LICENSE
- Google Material Icons usage/license summary: https://github.com/google/material-design-icons/blob/master/README.md
- Google Noto Emoji licensing summary: https://github.com/googlefonts/noto-emoji/blob/main/README.md
- Google Noto Emoji font license: https://github.com/googlefonts/noto-emoji/blob/main/LICENSE
- Twemoji alternative (graphics CC BY 4.0): https://github.com/jdecked/twemoji


## Equipment rarity families and profile emblems (5.6.14)

The 24 new equipment variants reuse the six previously credited Game-Icons.net silhouettes with new rarity palettes. No new third-party artwork was obtained. Each row inherits the exact source, creator, license (CC BY 3.0), and source blob SHA from its base catalog ID above. Only palette/frame adaptations are new; these are placeholders for eventual individually illustrated items.

| Base catalog ID | Additional variant IDs |
|---|---|
| `copper-ring` | `silver-ring`, `sapphire-ring`, `astral-ring`, `sunfire-ring` |
| `moon-necklace` | `stone-pendant`, `starfall-necklace`, `voidheart-necklace`, `celestial-necklace` |
| `mage-hat` | `apprentice-cap`, `woven-hood`, `oracle-crown`, `archmage-crown` |
| `trail-boots` | `windstep-boots`, `shadowstep-boots`, `phantom-boots`, `stormstride-boots` |
| `runic-bottoms` | `cloth-trousers`, `leather-leggings`, `ironbound-leggings`, `titan-leggings` |
| `dragon-top` | `linen-tunic`, `leather-vest`, `warded-tunic`, `spellguard-robe` |

Profile avatars: player initials (rendered as text), or existing embedded art from `baby-dragon`, `mage-hat`, `trail-boots`, `rune`, and `dice`. Those catalog IDs retain their respective CC BY 4.0 / CC BY 3.0 credits above. No user photo uploads, remote image requests, or additional asset licenses are introduced. New navigation symbols are text glyphs; existing vendor-emoji navigation remains on the commercial-release cleanup list.
