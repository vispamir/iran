# The People of Iran

Route: `/peoples/`. Linked from the shared header, the mobile Explore menu, and the sitemap.

An English editorial atlas of the thirteen communities requested in the brief. The framing is **Many roots. One Iran.** Ethnic, linguistic and regional identities overlap; this selection is not a census or an exhaustive list.

## Editorial data and map

`src/data/peoples/groups.ts` holds names, language descriptions, approximate home regions, reading links and map areas. The map outline reuses the existing local climate-map geometry. Shaded ellipses are schematic editorial orientation, clipped to the outline. They are not surveyed boundaries, demographic distributions or exclusive territory. Migration and urban communities are explicitly acknowledged. Khorasani and Hormozgani are regional umbrellas; Bakhtiari overlaps with wider Lur identity; Laki relationships are presented without imposing one contested classification.

Background reading is linked beside each profile: Encyclopaedia Iranica, University of Arizona Iranian Languages, and the Library of Congress country study hosted at Country Studies. These describe historical and linguistic geography; the atlas makes no numerical population claims. Clothing illustrations are contemporary artistic interpretations, not verified reconstructions.

## Artwork

The thirteen profile couples now use photorealistic, reference-informed portraits generated with the built-in `image_gen` tool. Each supplied reference informs individual complexion, facial structure and hair texture; the couples have distinct poses and traditional regional clothing. These are imagined people, not documentary photographs or a claim that one appearance represents an entire community. The hero gathering is unchanged.

Exact shared and individual prompts, reference filenames and output paths are saved in `docs/peoples-couple-prompts-v2.json`. The final 1024 × 1536 transparent WebP assets are `public/images/peoples/{id}-couple-v2.webp`, linked explicitly through each community’s `portrait` field. WebP conversion preserves the generated alpha at full alpha quality. Next Image serves responsive, lazily loaded portraits.

Shadows are subtle contact shadows already in the generated alpha. No CSS background, glow or extra shadow is added behind the couples, so the same image works on the page’s cream and dark green surfaces. Prior SVG and WebP assets remain available.

## Interaction and accessibility

Scrolling selects the profile crossing the reading line and updates the map, caption and selected navigation. Map markers and community links navigate to anchored profiles; previous/next controls wrap through all thirteen. The desktop map stays alongside the text; on mobile a compact map stays above it. Links are keyboard accessible and retain anchor destinations. Reduced-motion preferences disable smooth programmatic scrolling and scroll-entry animation. Dark and light themes use the existing site theme control.

## Validation

### V2 portrait refresh

- All 27 tests, TypeScript and the Next.js 16.5.1 production build passed.
- All thirteen 1024 × 1536 assets have real alpha, transparent corners and solid subjects; these checks are part of the automated suite.
- Production browser QA loaded every portrait at 390px, 820px and 1440px in both themes, with no horizontal overflow or browser runtime errors.
- Light/dark review galleries: `artifacts/peoples/couples-v2-light.png` and `artifacts/peoples/couples-v2-dark.png`.

Use `npm run typecheck`, `npm run build` and `npm test`. Browser QA should cover map selection, previous/next wraparound, manual scroll synchronization, direct hash entry, portrait loading, light/dark contrast, desktop/tablet/mobile composition, horizontal overflow and reduced motion. A standalone production preview requires `.next/static` and `public` next to `.next/standalone/server.js`; do not use `next start` for this configuration.

### Original atlas validation (before the v2 portrait refresh)

- Production build generated 1,756 pages including `/peoples/`; TypeScript passed.
- All 26 Node tests passed, including complete thirteen-identity coverage and real SVG asset validation.
- Sixteen HTTP checks passed: the page, the sitemap (containing the new route), and fourteen SVG assets.
- All fourteen PNG masters have transparent alpha; all fourteen SVGs contain vector paths and no embedded raster.
- Browser review covered 320px mobile, 820px tablet and 1470px desktop; no horizontal page overflow was observed. Map marker selection, manual scroll selection, profile links, previous/next controls, last-to-first wraparound and light/dark layouts were checked. The final Khorasani portrait was confirmed loaded in the browser.
- Screenshot: `artifacts/peoples/atlas-desktop.png`. Reduced-motion behavior is implemented; OS preference switching was not exercised in browser QA.
