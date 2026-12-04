# solo-chassis

A static Vite, React, TypeScript, and Tailwind starter for a single 004044 tool. It includes a working focus planner, five themes, installable PWA assets, and a Capacitor configuration for optional Android builds.

## Get started

Use Node.js 22.12 or later in the 22.x line, or Node.js 24 or newer.

```sh
npm ci
npm run dev
npm run typecheck
npm run build
npm run preview
```

## Prepare a clone

1. Update the app ID, slug, name, short name, tagline, and default theme in `src/lib/appConfig.ts`. Use a reserved registry ID and a lowercase slug with letters, numbers, and hyphens.
2. Replace the focus planner in `src/App.tsx` and keep the app shell, theme switcher, related tools, support panel, and terms where applicable.
3. Update the static OpenGraph text in `index.html` and replace the images in `public/`. The PWA icons are 192×192, 512×512, and 512×512 maskable. For reliable social previews, set the static `og:image` and `og:url` to absolute production URLs once the domain is known.
4. Add a registry entry in the hub's `public/registry.json`. Keep the entry `incubating` until visitors can open its production URL. The registry's HTTPS `primaryUrl` controls the browser's canonical link.
5. Run the typecheck and production build. Add a summary for every commit to `docs/generated/summary.md`.

### Registry entry

Replace the example ID, slug, names, and URLs with the app's values. The hub supports optional `blogSlug` for an associated build note.

```json
{
  "id": "NN",
  "slug": "focus-planner",
  "name": "Focus Planner",
  "tagline": "Plan your focus time and breaks in one place.",
  "category": "utilities",
  "status": "incubating",
  "secondaryUrl": "https://focus-planner.004044.xyz",
  "primaryUrl": "https://focus-planner.004044.xyz",
  "domainExpiresAt": null,
  "revenueTier": "free",
  "related": [],
  "tags": ["web", "pwa"]
}
```

### What the starter provides

- `src/components/` contains `AppShell`, `ThemeSwitcher`, `RelatedToolsBar`, `NetworkFooter`, and `SupportModal`.
- `src/styles/themes.css` provides the five offline-safe themes. The shared stylesheet loads asynchronously. Reuse semantic CSS variables for new app UI.
- `src/lib/` contains app configuration, analytics, canonical links, registry caching, generated sounds, and typed browser storage with JSON import, export, and reset.
- Development builds skip analytics. Production events include the app slug, action, and a referral code or host, with no saved plan or file data. Set `VITE_DISABLE_TELEMETRY=1` for production-layout previews or deployments that should skip analytics.
- Theme and mute preferences persist locally. Export and import a plan to migrate it across devices or domains.
- `.env.example` describes optional public settings. `VITE_UPI_ID`, `VITE_UPI_QR_URL`, and `VITE_SUPPORT_URL` enable payments after you supply public destinations. Put a local QR image in `public/` and set the QR URL to its relative filename. Keep secrets out of all `VITE_` values.

## Deploy

| Host | Build and output |
| --- | --- |
| Cloudflare Pages | Build with `npm run build`, publish `dist`, and use base `/` for a custom domain. |
| Vercel | Import as Vite, run `npm run build`, and publish `dist`. |
| GitHub Pages | Select GitHub Actions as the Pages source and run the included manual deployment workflow. It uses the Pages project base path. |
| Z4 | Build with `docker compose up -d --build`. The static container joins `setup_proxy_net` as `focus-planner-web`. |

The demo's Z4 virtual host is in `deploy/nginx-z4.conf`. Its Cloudflare Tunnel route forwards `focus-planner.004044.xyz` to `http://nginx-proxy:80`. For another app on that tunnel, give its container a distinct network alias and update the virtual host.

Load the built site once over HTTPS or localhost to install the service worker before going offline. The cached app shell uses local theme tokens and keeps the calculator and backups available. The registry, analytics, and support destinations use the network.

## Wrap for Android

Install the Android SDK and Android Studio required by Capacitor 8. The starter uses `xyz.apps004044.starter` because every package ID segment must start with a letter. Set a unique package ID in `capacitor.config.ts`. The Android display name comes from `src/lib/appConfig.ts`. Run the following with `VITE_BASE_PATH` unset.

```sh
npm install @capacitor/android@^8
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

Run `npx cap add android` once per clone. Use `npm run build` followed by `npx cap sync android` for later updates. The native container serves its built assets directly. Web service-worker registration is skipped inside Capacitor.
