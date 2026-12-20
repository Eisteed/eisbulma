# Performance

## Asset loading and PurgeCSS

[inc/vite.php](../../inc/vite.php) uses the Vite server when available in local and development environments. Otherwise it reads `dist/.vite/manifest.json`. Sass compiles the Gutenberg content stylesheet separately.

In production, [PostCSS](../../postcss.config.js) scans theme PHP, JavaScript in `src/js/`, Gutenberg mappings and `inc/custom/purgecss.html`. PurgeCSS can remove classes used only in content stored in the WordPress database.

| Class source | How to retain it |
| --- | --- |
| Gutenberg button variant | Add the mapping to [bulma-blocks.json](../../src/styles/gutenberg-editor/bulma-blocks.json), shared by PHP and the editor. |
| Dynamic or manually entered class specific to one site | Include the full class in sample markup in `inc/custom/purgecss.html`. Git ignores this file. |
| Shared class missing from scanned sources | Add a targeted rule to the `safelist` in `postcss.config.js`. |

After `npm run build`, check the selector in the main stylesheet listed in the manifest and verify the frontend with Vite stopped.

## Conditional loading

[inc/performance/_init.php](../../inc/performance/_init.php) loads three modules.

- [critical-css.php](../../inc/performance/critical-css.php) hides WooCommerce login forms, registration forms and notices until [class-inject.js](../../src/js/styles/class-inject.js) adds `wc-js-ready`.
- [optimization.php](../../inc/performance/optimization.php) manages image attributes and preloads the logo and featured image on eligible pages.
- [debloat.php](../../inc/performance/debloat.php) loads rules that remove jQuery outside detected WooCommerce pages and block styles on pages without detected blocks. Check the [detection rules](../../inc/performance/helpers.php) before adding a template dependency.

## Page caching

The [floating cart](integrations.md) includes the visitor's items in the page footer. For nonempty carts, [inc/cart/_init.php](../../inc/cart/_init.php) sets `DONOTCACHEPAGE` when possible and sends no-cache headers. If an external cache serves the site, verify that two visitors with different carts each see their own items.
