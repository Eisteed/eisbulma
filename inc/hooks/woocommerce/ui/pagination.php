<?php
/**
 * WooCommerce Hook: Pagination
 *
 * Customizes WooCommerce pagination with Bulma styling.
 *
 * @package EisBulma
 * @since 1.0.0
 */

defined('ABSPATH') || exit;

add_filter('woocommerce_pagination_args', 'eisbulma_bulma_pagination_args');
function eisbulma_bulma_pagination_args($args)
{
    $args['prev_text'] = '←';
    $args['next_text'] = '→';
    return $args;
}

remove_action('woocommerce_after_shop_loop', 'woocommerce_pagination', 10);
add_action('woocommerce_after_shop_loop', 'eisbulma_bulma_pagination', 10, 0);

function eisbulma_bulma_pagination(array $overrides = [])
{
    // Get the global WP_Query object
    global $wp_query;

    // Alternative way to get total pages if wc_get_loop_prop doesn't work
    $total_pages = wc_get_loop_prop('total_pages');
    if (! $total_pages) {
        $total_pages = $wp_query->max_num_pages;
    }

    $args = apply_filters(
        'woocommerce_pagination_args',
        wp_parse_args($overrides, array(
            'base'         => str_replace(999999999, '%#%', esc_url(get_pagenum_link(999999999))),
            'format'       => '',
            'current'      => max(1, get_query_var('paged')),
            'total'        => $total_pages,
            'prev_text'    => '←',
            'next_text'    => '→',
            'type'         => 'array',
            'end_size'     => 1,
            'mid_size'     => 1,
        ))
    );
    // The Bulma renderer wraps each link in its own list item.
    $args['type'] = 'array';

    if ($args['total'] <= 1) {
        return;
    }

    $links = paginate_links($args);

    if (! empty($links) && is_array($links)) {
        echo '<nav class="pagination is-centered pt-5" role="navigation" aria-label="pagination">';


        // Page numbers
        echo '<ul class="pagination-list">';
        foreach ($links as $link) {
            if (strpos($link, 'current') !== false) {
                echo '<li>' . str_replace('page-numbers current', 'pagination-link is-current', $link) . '</li>';
            } elseif (strpos($link, 'dots') !== false) {
                echo '<li>' . str_replace('page-numbers dots', 'pagination-ellipsis', $link) . '</li>';
            } else {
                echo '<li>' . str_replace('page-numbers', 'pagination-link', $link) . '</li>';
            }
        }
        echo '</ul>';
        echo '</nav>';
    }
}
