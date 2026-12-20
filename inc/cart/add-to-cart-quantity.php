<?php

/**
 * Product Quantity in add to cart button
 *
 * @since 1.0.0
 */

// WooCommerce has already loaded the session. Group variations by parent product.
function eisbulma_cart_quantities()
{
    $quantities = [];
    foreach (WC()->cart ? WC()->cart->get_cart() : [] as $item) {
        $id = $item['product_id'];
        $quantities[$id] = ($quantities[$id] ?? 0) + $item['quantity'];
    }
    return $quantities;
}

add_filter('woocommerce_loop_add_to_cart_link', function ($button, $product, $args) {
    if (is_admin() && ! wp_doing_ajax()) {
        return $button;
    }

    // on ne touche qu'aux produits simples achetables & en stock
    if (
        ! $product->is_purchasable() ||
        ! $product->is_in_stock() ||
        ! $product->is_type('simple')
    ) {
        return $button; // on laisse Woo gérer (variables, groupés, etc.)
    }

    static $cart_quantities = null;

    $cart_quantities ??= eisbulma_cart_quantities();

    $product_id = $product->get_id();
    $quantity   = $cart_quantities[$product_id] ?? 0;

    // ici on prend l’URL WooCommerce, pas un ?add-to-cart= forcé
    $product_url = $product->add_to_cart_url();

    $classes = implode(' ', array_filter([
        'button',
        'is-primary',
        'product_type_' . $product->get_type(),           // product_type_simple
        'add_to_cart_button',
        'ajax_add_to_cart',
    ]));

    $default_text = $product->add_to_cart_text();
    $button_text  = $quantity > 0
        // translators: %d is the product quantity currently in the cart.
        ? sprintf(__('In Cart (%d)', 'eisbulma'), $quantity)
        : $default_text;

    return sprintf(
        '<a href="%s" data-quantity="1" data-product_id="%d" data-product_sku="%s" class="%s" data-default-text="%s">%s</a>',
        esc_url($product_url),
        esc_attr($product_id),
        esc_attr($product->get_sku()),
        esc_attr($classes),
        esc_attr($default_text),
        esc_html($button_text)
    );
}, 10, 3);
