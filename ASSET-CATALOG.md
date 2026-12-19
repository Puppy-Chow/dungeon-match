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
| Item and equipment pictures | Potions, collectibles, equipment, Gold, Zonks | Platform-rendered emoji | **Restricted rendering** | Replace or pin to an openly licensed set before using the pictures as shipped game art or in marketing. |
| Trophy and mastery pictures | Trophy Room and quest rewards | Platform-rendered emoji | **Restricted rendering** | Same replacement requirement. |
| Match-board symbols | Axe, shield, bow, sword, potion, spellbook, die, rune | Platform-rendered emoji | **Restricted rendering** | High-priority replacement because these are core brand visuals. |
| Monsters, realms, spells, status icons, navigation icons | Campaign and side quests | Platform-rendered emoji | **Restricted rendering** | Replace in phases; avoid treating screenshots containing vendor emoji as project-owned artwork. |
| Inline d20 favicon | Test/campaign HTML | Project-authored SVG geometry and CSS colors | **Project-authored** | Keep; retain the editable SVG source and add it to the brand source folder when created. |
| `icon-192.png` and `icon-512.png` | Installed PWA/home-screen icon | No provenance record stored beside the files | **Provenance needed** | Re-export from the project-authored d20 SVG or document their existing source before commercial release. |
| UI panels, borders, gradients, rarity glows, and animations | Entire game | Project HTML/CSS/JavaScript | **Project-authored** | Keep. Continue preserving source history. |
| Text typeface | Entire game | Device `system-ui` font stack | **System-provided; not redistributed** | Fine for the web app. Do not package the underlying proprietary font files. |
| Sound and music | — | None found | **No asset currently present** | Establish a license rule before adding audio. |

## Catalog items currently using restricted rendering

Every current `catalog` and `trophies` entry in `player-framework.js` uses `asset: "platform-emoji"`. This includes:

- Health, Mana, and Shield Potions
- Baby Dragon, Mimic, Baby Owlbear, and elemental dragon plush collectibles
- Ancient Key, Moonstone Relic, Sealed Scroll, Rubber Chicken, Empty Chest, and Gold
- Copper Ring, Moon Necklace, Mage Hat, Trail Boots, Runic Leggings, and Dragonweave Tunic
- Crystal of Clarity, Shattered Sigil Mastery, Wayfinder Emblem, Shield Mastery, and Vault Explorer

The characters themselves remain useful as labels and accessibility fallbacks. The restriction applies to relying on whichever proprietary color artwork the device draws.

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

