# Iran, Unfolded

Independent English-language Next.js website introducing Iran through eight perspectives.

## Development

```sh
npm install
npm run dev -- --port 3001
```

## Verify and build

```sh
npm run typecheck
npm run build
npm start -- --port 3001
```

Photography credits: `public/images/iran/credits.md`.

## Firebase SSR and Google Analytics

The Node.js server initializes Firebase Admin through `src/instrumentation.ts` when
credentials are configured. Server Components, Route Handlers and Server Actions
can import `getFirebaseAdmin`, `getServerAuth` or `getServerFirestore` from
`src/lib/firebase/admin.ts`. The module is guarded by `server-only` and uses a
separate app instance from the browser. Existing content remains statically generated.

For local development, copy `.env.example` to `.env.local`, set
`GOOGLE_APPLICATION_CREDENTIALS` to the absolute service-account file path and run
`npm run firebase:check`. This verifies authentication and Firebase project access
without writing any data. For production, mount the key outside the release and set
the same variables in `/etc/iranunfolded/firebase.env`, readable by `iran-app`.
Alternatively use `FIREBASE_SERVICE_ACCOUNT_JSON` from a secret manager, or
`FIREBASE_ADMIN_ENABLED=true` with Application Default Credentials on Google Cloud.
Never include the Admin key in `NEXT_PUBLIC_*`, public assets or build archives.

The browser uses the supplied public Firebase web configuration in
`src/lib/firebase/client.ts` and sends `page_view` to **G-KQ825MNM45** on initial
load and Next.js pathname changes. Query/hash changes do not count as content views;
query values are omitted from the explicit page location. Analytics is loaded only
after hydration and unsupported browsers or blocked analytics do not break the site.
No server-generated page views are sent, so prefetches and build-time rendering do
not inflate views or attribute visitor geography to the application server.

In GA4, open **Admin → Data streams → Web stream → Enhanced measurement** and
disable **Page views** (including browser-history page changes). This app owns
page-view events with `send_page_view: false`; automatic history measurement must
also be disabled to prevent duplicate events. Other enhanced measurements may stay on.

Each view includes `content_group` (top-level display title), `content_category`
(category slug), `content_subcategory`, `content_topic`, `content_depth`,
`content_type` and `content_id` (canonical pathname). The taxonomy tree supplies all
three levels; standalone visual guides are classified separately. Register
event-scoped custom dimensions for the custom parameters you want in reports:
`content_category`, `content_subcategory`, `content_topic`, `content_type`,
`content_id`; optionally register `content_depth` as a custom metric. `content_group`
already has the built-in **Content group** dimension.

GA4 derives country, region and city from the browser connection, subject to the
property's location-collection settings. No GPS permission or external geolocation
service is used. VPNs can affect the inferred location. Use **Reports → User
attributes → Demographic details**, or Explore with Country/Region/City, Content
group and Views. Verify production events in Realtime/DebugView; custom definitions
can take 24–48 hours to appear in reports.

References: [Firebase Admin setup](https://firebase.google.com/docs/admin/setup),
[manual page views](https://developers.google.com/analytics/devguides/collection/ga4/views),
[regional collection](https://support.google.com/analytics/answer/11598602),
[custom dimensions](https://support.google.com/analytics/answer/14240153).

## Perspectives

- `/nature/`: rivers, mountains, forests, deserts and seas; static landscape map.
- `/economy/`: ports, factories, mines and materials.
- `/urban-life/`: everyday culture and urban amenities.

Page content is maintained in `src/lib/explore.ts`; the shared presentation is in
`src/components/ExplorePage.tsx` and `src/components/explore.css`.
The three pages and the homepage use local assets in `public/images/iran/`.
The nature map is a standalone SVG; its source and simplification notes are in
`public/images/iran/map-source.md`.

## Three-level Iran guide

`/explore/` is the directory for all 26 perspectives, 240 subjects and 1476 topics.
All 1742 destinations are statically generated, with nested English paths,
unique introductions, contextual icons and breadcrumb navigation.
The original `/nature/`, `/economy/` and `/urban-life/` visual guides remain available.

The shared **Explore Iran** header opens a three-column menu on desktop and
nested expandable sections on mobile. Branch selection is separate from page
navigation. Escape closes the panel and returns focus to its trigger.
The existing light/dark preference applies to all new pages and navigation.

### Maintaining content

- `docs/terms.md` preserves the Persian hierarchy and ordering.
- `src/data/taxonomy-en.txt` holds the reviewed English titles in matching order.
- `src/data/taxonomy-copy.txt` holds a subject introduction followed by its topic
  introductions, separated by `|`; each paragraph contains at least two sentences.
- `src/data/taxonomy-roots.json` holds top-level introductions, icons, menu images
  and links to the existing visual guides.

After editing editorial sources, run `npm run taxonomy:compile` (Python 3).
The script validates positional alignment and emits `taxonomy.json` for server
rendering and a smaller navigation-only JSON file for the client header.
The website never parses Markdown or invokes Python at runtime.
The original Persian title remains attached to every compiled record for auditing.

```sh
npm test
npm run typecheck
npm run build
```

Set `NEXT_PUBLIC_SITE_URL` to the production origin before building for deployment.
It supplies canonical URL resolution, the XML sitemap and robots.txt. The local
default is `http://localhost:3001`.

A complete production HTTP audit is available after starting a built server:

```sh
python3 scripts/verify-routes.py http://localhost:3002
```

It checks all 1747 content pages, one H1 per page, unique guide metadata and
404 responses at invalid hierarchy depths. Results are saved to
`docs/route-verification.json`. UI reference captures are in `docs/previews/`.
