# Integrations

## Gutenberg

[block-styles.php](../../inc/hooks/gutenberg/block-styles.php) maps WordPress preset slugs to Bulma CSS variables. For example, `main` uses `--bulma-scheme-main` and `body-text` uses `--bulma-text`. The [editor palette](../../src/styles/gutenberg-editor/palette.scss) makes the colors available to the picker outside the content canvas.

[bulma-blocks.json](../../src/styles/gutenberg-editor/bulma-blocks.json) defines button colors, styles and modifiers. The PHP filter adds classes to the clickable link on the frontend. The [editor filter](../../src/js/editor/gutenberg-bulma.js) styles the wrapper so Gutenberg can edit the link text. Check both views [after PurgeCSS](performance.md).

## WooCommerce

### Catalog and product pages

- Under **Appearance → Customize → WooCommerce → Product Catalog**, WooCommerce controls desktop columns. The [theme settings](../../inc/wordpress/customizer.php) allow 1–6 columns for mobile and tablet, defaulting to 2 and 3 respectively.
- The [product loop](../../inc/hooks/woocommerce/shop-loop/layout.php) preserves WooCommerce list markup and classes. Set `$product-grid-column-gap` and `$product-grid-row-gap` in [spacing.scss](../../src/styles/bulma-setup/spacing.scss). Check the grid after AJAX filtering.
- When PayPal Payments is active, the [product filter](../../inc/hooks/woocommerce/single-product/filters.php) places express checkout after the add-to-cart form. The plugin controls availability. Account registration remains a WooCommerce setting.

### Floating cart

[The PHP renderer](../../inc/cart/floating-cart.php) uses the same `#floating-cart-contents` fragment for the initial page and WooCommerce updates. [cart.js](../../src/js/woocommerce/cart.js) reads `data-count`, `data-total` and `data-quantities` to synchronize badges, totals and buttons.

| Event | Behavior |
| --- | --- |
| Catalog add | WooCommerce handles the click. The panel opens on `adding_to_cart`. A second click handler could submit the product twice. |
| Product page add | The AJAX form sends the product or selected variation to `add_to_cart` and reuses WooCommerce events. |
| Quantity change or removal | The script batches quantity changes for 200 ms and sends removals immediately. Both actions verify the nonce supplied by [inc/vite.php](../../inc/vite.php). |
| Opening the panel or returning to the page | The script compares `data-cart-hash` with the `woocommerce_cart_hash` cookie and requests a fresh fragment from `eisbulma_cart` if they differ. |
