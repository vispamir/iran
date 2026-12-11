# Intangible Heritage

Route: `/intangible-heritage/`. Linked from the shared header, the Explore menu’s special features and the sitemap.

The implementation follows `artifacts/heritage/approved-design.png`: a separate hands-and-daf hero, one independent map/index row and asymmetric festival rows with curved image corners. All prose is English. There are no event numbers or counts, repeated place lists, expandable descriptions or off-page story links. Each festival has one short paragraph visible in full.

## Images

The supplied `ata.png`, `kouche.png`, `nowruz.png`, `sade.png` and `sou-ousti.png` from the neighbouring `iranunfolded` directory are converted to WebP at their original 1536 × 1024 dimensions. `public/images/heritage/` contains the converted assets. No resize or crop is applied. Next Image uses explicit intrinsic dimensions with CSS `width: 100%; height: auto; object-fit: contain`. Curved corners do not change the image box’s aspect ratio. No fixed-height or overflow-hidden wrappers are used.

The Nowruz image was subsequently replaced with the user's attached `codex-clipboard-1613b974-1170-4dce-9da2-5a7b6d35a866.png`, saved as `nowruz-v2.webp` at its full 1536 × 1024 dimensions. The map/index row was reduced to a centred, compact composition with a map capped at 280px high, smaller unboxed festival links and no secondary helper sentence.

The original hero was generated using the built-in ImageGen tool and saved as `passed-from-hand-to-hand.webp`, preserving the full 1942 × 809 composition. On mobile, its title moves above the image so the photo remains fully visible. Its original generation prompt is recorded in `docs/heritage-hero-prompt.txt`. The images are illustrative artwork rather than verified documentary records of specific events.

## Map and navigation

The map reuses the Peoples outline geometry. Locations are approximate editorial markers, not provincial or cultural borders. Each accessible SVG anchor and its matching index link targets the corresponding article ID. Normal clicks and keyboard activation set the URL hash, focus the article without an immediate jump and then scroll smoothly. Modified clicks retain native anchor behaviour. Direct hashes and back/forward navigation retain native anchor support. Scroll position updates the selected event; hover and keyboard focus highlight the matching marker and title.

Markers use a continuous slow CSS ripple. Reduced-motion preferences disable the animation and smooth programmatic scrolling. Ordinary anchor destinations continue to work without client-side JavaScript. The shared light/dark theme tokens are used throughout; the hero photograph keeps its natural light palette.

## Editorial sources

Copy stays deliberately short and distinguishes contemporary festivals from older seasonal traditions. Source records are retained in `src/data/heritage/festivals.ts` without adding another story navigation layer to the page.

- Nowruz: Encyclopaedia Iranica, “Festivals v. Kurdish (Sunni)” — https://www.iranicaonline.org/articles/festivals-index/festivals-v-kurdish-sunni/
- Su Osti: Tasnim’s report of the local annual water ceremony — https://www.tasnimnews.ir/fa/news/1395/12/25/1356137/
- Koocheh: Hamoon Iran’s account of the contemporary folk music gathering — https://www.hamooniran.ir/item/14799
- Khajeh Ata: reporting on traditional wedding and Razif performances at the coastal festival — https://www.iranintl.com/video/ott_afabf60b835e4f73b08cbe2ca6a24176
- Sadeh: UNESCO’s Sadeh/Sada record — https://ich.unesco.org/en/RL/sadeh-sada-celebration-01713

## Validation

- TypeScript and all 39 existing tests passed; the production build includes the new route.
- Chrome browser checks passed at 320, 390, 700, 820, 1050, 1280 and 1440 pixels: no horizontal overflow and every festival/hero image retains its intrinsic aspect ratio.
- All map anchors, keyboard activation, article focus, direct hashes and back navigation were exercised. Intermediate scroll positions and changing ripple radii confirm actual smooth scrolling and animated markers.
- Reduced motion disables ripple animation and navigates instantly. Light/dark desktop and mobile layouts were inspected; the mobile Explore menu includes the new page. No browser runtime errors occurred.
- Review screenshots: `artifacts/heritage/page-{390,1440}-{light,dark}.png`.
- Local development: `npm run dev -- --hostname 127.0.0.1 --port 3001`, then open `http://127.0.0.1:3001/intangible-heritage/`.
