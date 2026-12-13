# flavorshelf-privacy

Public website and resources for the **Flavor Shelf** app: a landing page plus help and legal pages, hosted on
GitHub Pages. The site follows the app's December 2026 redesign: the same five color palettes, Literata headings,
rounded tonal shapes, and real screens of the app.

## Pages

| Page | File | Purpose |
| --- | --- | --- |
| Home | [`index.html`](index.html) | Landing page: hero, feature tour with app screens, Free vs Premium, Google Play link |
| Help & FAQ | [`faq.html`](faq.html) | Searchable answers, grouped by topic; every question can be linked by its id (e.g. `faq.html#import-limits`) |
| Privacy Policy | [`privacy.html`](privacy.html) | How the app handles data |
| Terms & Conditions | [`terms.html`](terms.html) | Terms of use |

## Files

| File | What it is |
| --- | --- |
| `styles.css` | Shared layout and components for all pages |
| `palettes.css` | **Generated** color roles of the app's five palettes, light and dark (Graphite & ember is the default) |
| `theme.js` | Light / dark / auto and palette choice, remembered in the browser (`fs-theme`, `fs-palette`) |
| `faq.js` | FAQ search and opening a question from the link |
| `assets/screens/` | App screens (WebP) made from the store screenshots: drawn demo recipes only, no imported content |
| `assets/dishes/` | Drawn dish pictures from the store art, used in the hero |
| `assets/fonts/` | Literata, cut down to the display weights and Latin letters, with its OFL license |
| `assets/og-image.jpg` | Link preview picture (the Play feature graphic) |
| `tools/` | The scripts that make `palettes.css` and the assets from the app repo |

Visitors can try the palettes on the home page ("Make it yours"); the choice carries over to every page.

## Keeping the site in step with the app

Run these from this folder, with `<app>` the path of the app repo. The asset and font scripts need
`pip install Pillow fonttools brotli`.

- **Palettes changed** (`ui/theme/Palettes.kt` or `ExtendedColor.kt`):
  `python tools/make_palettes.py <app>/app/src/main/java/com/anddev/flavorshelf/ui/theme palettes.css`
- **New store screenshots** (after the screenshot run described in the app's `store/README.md`):
  `python tools/make_assets.py <app> assets`
- **Font changed**: `python tools/make_font.py <app>/app/src/main/res/font/literata_variable.ttf assets/fonts`

When the app's screens or wording change, check the FAQ: it names buttons and menus by their English labels in the
app (`strings.xml`).

## Note on the privacy policy URL

The privacy policy previously lived at the site root (`index.html`) and now lives at
**`privacy.html`**. If the old root URL is registered as the privacy policy link in the
Google Play Console, update it to point to `.../privacy.html`.
