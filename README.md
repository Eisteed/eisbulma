# Eisbulma

Classic WordPress theme built with Bulma CSS, Gutenberg and optional WooCommerce support. See [AGENTS.md](AGENTS.md) for the project definition, site customization paths and coding conventions.

## Getting started

Run `npm ci` in `wp-content/themes/eisbulma/` with Node.js `^20.19.0 || >=22.12.0`. The [palette workshop](http://127.0.0.1:4174/palette.html) runs independently of WordPress and HTTPS.

| Command | Purpose |
| --- | --- |
| `npm run demo` | Start the workshop to preview, randomize and export theme settings. |
| `npm run dev` | Start Vite over HTTPS on port 5173 and watch the Gutenberg stylesheet. |
| `npm run build` | Compile the Gutenberg stylesheet and generate production assets in `dist/`. |

For WordPress 6.2+ and PHP 8.2+, run `npm run build` and activate the theme.

For live development, copy [.env.example](.env.example) to `.env`, set `LOCAL_DOMAIN` to the hostname without a protocol and set the WordPress environment to `local` or `development`. Vite looks for Local's certificates. Override their location with `SSL_DIR` or both `HTTPS_KEY_PATH` and `HTTPS_CERT_PATH`.

## Updating a site

1. Back up the database and theme, including ignored files. Compare the site's templates, menu and search IDs, custom entry points, fonts and Sass settings with the shared version.
2. Merge `bulma-setup/` with its `_index.scss`. Migrate any legacy `COLOR_*` environment values to [colors.scss](src/styles/bulma-setup/colors.scss). Keep Gutenberg filters, block mappings, styles and scripts together. Check saved block classes before renaming them. The build leaves the database unchanged.
3. Keep `package.json` and `package-lock.json` together. Bulma is pinned to a Git commit. Stop Vite and run `npm ci` followed by `npm run build`.
4. Test navigation, keyboard access and search on mobile and desktop. Compare colors, headings, buttons and tables in Gutenberg and on the frontend. For WooCommerce, test filters, simple and variable products, cart, account and checkout. For shared changes, also test a page and search without WooCommerce or Pods.

## Deployment

Build the shared release from a clean copy without client customizations. Review the diff and generated files before publishing. Private code can appear in the compiled CSS and JavaScript even when Git ignores its source.

For a site deployment, `npm run upload` runs [rclone sync](upload.mjs) against `REMOTE` in `.env`. `npm run deploy` builds first and then uploads. **Sync can delete remote files missing locally.** Check the target and exclusions before an explicitly requested upload.

## Technical references

- [Design system](doc/MD/design-system.md) covers the workshop, color roles and fonts.
- [Integrations](doc/MD/integrations.md) covers Gutenberg and WooCommerce.
- [Performance](doc/MD/performance.md) covers asset loading, PurgeCSS and page caching.
