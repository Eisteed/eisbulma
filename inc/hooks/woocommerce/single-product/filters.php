<?php
/**
 * WooCommerce Hook: Single Product Filters
 *
 * Standalone filters for single product page functionality.
 *
 * @package EisBulma
 * @since 1.0.0
 */

defined('ABSPATH') || exit;

// The theme renders the purchase form inside its own hero, before the native summary.
// This optional PayPal Payments filter keeps express checkout next to that form.
add_filter('woocommerce_paypal_payments_single_product_renderer_hook', function () {
    return 'woocommerce_after_add_to_cart_form';
});

/**
 * Remove stock number from availability text
 */
add_filter('woocommerce_get_availability_text', function ($text, $product) {
    if ($product->is_in_stock()) {
        return __('In stock', 'woocommerce');
    }
    return $text;
}, 10, 2);
