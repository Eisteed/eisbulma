<?php

/**
 * Cart related functions
 *
 * @since 1.0.0
 */

// Prevent redirect after adding a product
add_filter('woocommerce_add_to_cart_redirect', 'wp_get_referer' );

add_action('wp_enqueue_scripts', function() {
    if (class_exists('WooCommerce')) {
        wp_enqueue_script('wc-add-to-cart');
    }
});

// The footer contains the current customer's cart items.
add_action('template_redirect', function () {
    if (function_exists('WC') && WC()->cart && !WC()->cart->is_empty()) {
        wc_maybe_define_constant('DONOTCACHEPAGE', true);
        nocache_headers();
    }
});

// Load cart functionality
require_once  'add-to-cart-quantity.php';
require_once  'floating-cart.php';
