<?php
/**
 * WooCommerce Hook: Shop Loop Layout
 *
 * Customizes product archive/loop layout with Bulma grid and card styling.
 *
 * @package EisBulma
 * @since 1.0.0
 */

defined('ABSPATH') || exit;

// === Layout setup ===
add_filter( 'woocommerce_post_class', function( $classes, $product ) {
    $classes[] = 'cell';
    return $classes;
}, 10, 2 );

// Keep WooCommerce's ul/li structure, including its classes and attributes.
add_filter('woocommerce_product_loop_start', function ($html) {
    $list = new WP_HTML_Tag_Processor($html);
    if ($list->next_tag('ul')) {
        $list->add_class('grid');
        foreach (['mobile' => 2, 'tablet' => 3] as $screen => $default) {
            $columns = eisbulma_sanitize_product_columns(get_theme_mod('eisbulma_product_columns_' . $screen, $default));
            $list->add_class('is-' . $screen . '-' . $columns . '-cols');
        }
    }
    return $list->get_updated_html();
});

// === Remove unwanted elements ===
remove_action('woocommerce_before_shop_loop', 'woocommerce_result_count', 20);
remove_action('woocommerce_after_shop_loop', 'woocommerce_result_count', 20);

add_action('init', function () {
    remove_action(
        'woocommerce_before_shop_loop',
        'woocommerce_catalog_ordering',
        30
    );
});

// === Card wrapper ===
remove_action('woocommerce_before_shop_loop_item', 'woocommerce_template_loop_product_link_open', 10);
add_action('woocommerce_before_shop_loop_item', function () {
    global $product;
    $link = get_permalink($product->get_id());

    echo '<div class="card woocommerce-loop-product__link is-flex is-flex-direction-column is-flex-grow-1">';
    echo '<a href="' . esc_url($link) . '" class="product-card-link is-flex is-flex-direction-column is-flex-grow-1">';
}, 10);

// WooCommerce closes the product link at priority 5, before the cart button.
add_action('woocommerce_after_shop_loop_item', function () {
    echo '</div>'; // close the card
}, 20);

// === Card image + card content ===
remove_action('woocommerce_before_shop_loop_item_title', 'woocommerce_template_loop_product_thumbnail', 10);
add_action('woocommerce_before_shop_loop_item_title', function () {
    echo '<div class="card-image">';
    echo woocommerce_get_product_thumbnail(); // includes <img>
    echo '</div>';
    echo '<div class="card-content is-flex is-flex-direction-column is-flex-grow-1">';
}, 10);

remove_action('woocommerce_shop_loop_item_title', 'woocommerce_template_loop_product_title', 10);
add_action('woocommerce_shop_loop_item_title', function () {
    global $product;
    $title = $product->get_name();

    echo '<h4 class="woocommerce-loop-product__title is-flex-grow-1 mb-3">';
    echo esc_html($title);
    echo '</h4>';
}, 10);


add_filter('woocommerce_get_price_html', function ($price) {
    return '<span class="price subtitle">' . $price . '</span>';
}, 10);

// Close card-content (inside the <a>)
add_action('woocommerce_after_shop_loop_item_title', function () {
    echo '</div>'; // .card-content
}, 10);

