<?php

/**
 * Plugin Name: Bulma Floating Cart
 * Description: A floating cart for WooCommerce using Bulma CSS
 * Version: 1.0.0
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

class BulmaFloatingCart
{

    public function __construct()
    {
        add_action('wp_footer', array($this, 'render_floating_cart'));
        add_filter('woocommerce_add_to_cart_fragments', array($this, 'add_cart_fragment'));
        add_action('wc_ajax_eisbulma_cart', array($this, 'get_cart_contents'));
        add_action('wc_ajax_eisbulma_cart_remove', array($this, 'remove_cart_item'));
        add_action('wc_ajax_eisbulma_cart_quantity', array($this, 'update_cart_quantity'));
    }
    
    public function render_floating_cart()
    {
        if (!function_exists('WC') || !WC()->cart || is_admin()) {
            return;
        }

        $cart_count = WC()->cart->get_cart_contents_count();
        $cart_total = WC()->cart->get_cart_total();
    ?>
    
            <!-- Floating Cart Icon -->
            <div id="floating-cart-icon" class="is-fixed">
                <button type="button" class="button is-primary is-medium is-rounded" id="open-floating-cart"
                        aria-label="<?php esc_attr_e('Open cart', 'eisbulma'); ?>" aria-controls="floating-cart-panel">
                    <span class="icon m-0">
                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" viewBox="0 0 256 256">
                            <path d="M230.14,58.87A8,8,0,0,0,224,56H62.68L56.6,22.57A8,8,0,0,0,48.73,16H24a8,8,0,0,0,0,16h18L67.56,172.29a24,24,0,0,0,5.33,11.27,28,28,0,1,0,44.4,8.44h45.42A27.75,27.75,0,0,0,160,204a28,28,0,1,0,28-28H91.17a8,8,0,0,1-7.87-6.57L80.13,152h116a24,24,0,0,0,23.61-19.71l12.16-66.86A8,8,0,0,0,230.14,58.87ZM104,204a12,12,0,1,1-12-12A12,12,0,0,1,104,204Zm96,0a12,12,0,1,1-12-12A12,12,0,0,1,200,204Z"></path>
                        </svg> </span>
                    <span class="tag is-small is-position-absolute is-rounded is-tertiary cart-count-badge"><?php echo esc_html($cart_count); ?></span>
                </button>
            </div>
    
            <!-- Floating Cart Panel -->
            <div id="floating-cart-panel" class="is-fixed" inert>
    
                <!-- Cart Header -->
                <div class="box has-background-main-bis mb-0 floating-cart-header">
                    <div class="level is-mobile">
                        <div class="level-left">
                            <div class="level-item">
                                <h4 ><?php esc_html_e('Shopping Cart', 'eisbulma'); ?></h4>
                            </div>
                        </div>
                        <div class="level-right">
                            <div class="level-item">
                                <button type="button" class="delete is-medium has-background-invert" id="close-floating-cart"
                                        aria-label="<?php esc_attr_e('Close cart', 'eisbulma'); ?>"></button>
                            </div>
                        </div>
                    </div>
                </div>
    
                <!-- Cart Contents -->
                <p data-cart-status role="status" class="notification is-soft is-info m-3" hidden></p>
                <?php $this->render_cart_contents(); ?>
    
                <!-- Cart Footer -->
                <div class="box">
                    <div class="level is-mobile mb-3">
                        <div class="level-left">
                            <div class="level-item">
                                <strong><?php esc_html_e('Total :', 'eisbulma'); ?> </strong>
                            </div>
                        </div>
                        <div class="level-right">
                            <div class="level-item">
                                <span class="tag is-medium is-secondary" id="cart-total-display"><?php echo wp_kses_post($cart_total); ?></span>
                            </div>
                        </div>
                    </div>
    
                    <div class="buttons">
                        <a href="<?php echo esc_url(wc_get_cart_url()); ?>" class="button is-secondary is-fullwidth">
                            <span class="icon">
                                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" viewBox="0 0 256 256"><path d="M136,120v56a8,8,0,0,1-16,0V120a8,8,0,0,1,16,0Zm36.84-.8-5.6,56A8,8,0,0,0,174.4,184a7.32,7.32,0,0,0,.81,0,8,8,0,0,0,7.95-7.2l5.6-56a8,8,0,0,0-15.92-1.6Zm-89.68,0a8,8,0,0,0-15.92,1.6l5.6,56a8,8,0,0,0,8,7.2,7.32,7.32,0,0,0,.81,0,8,8,0,0,0,7.16-8.76ZM239.93,89.06,224.86,202.12A16.06,16.06,0,0,1,209,216H47a16.06,16.06,0,0,1-15.86-13.88L16.07,89.06A8,8,0,0,1,24,80H68.37L122,18.73a8,8,0,0,1,12,0L187.63,80H232a8,8,0,0,1,7.93,9.06ZM89.63,80h76.74L128,36.15ZM222.86,96H33.14L47,200H209Z"></path></svg>
                            </span>
                            <span><?php esc_html_e('View Cart', 'eisbulma'); ?></span>
                        </a>
                        <a href="<?php echo esc_url(wc_get_checkout_url()); ?>" class="button is-primary is-fullwidth">
                            <span class="icon">
                                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" viewBox="0 0 256 256"><path d="M224,48H32A16,16,0,0,0,16,64V192a16,16,0,0,0,16,16H224a16,16,0,0,0,16-16V64A16,16,0,0,0,224,48Zm0,16V88H32V64Zm0,128H32V104H224v88Zm-16-24a8,8,0,0,1-8,8H168a8,8,0,0,1,0-16h32A8,8,0,0,1,208,168Zm-64,0a8,8,0,0,1-8,8H120a8,8,0,0,1,0-16h16A8,8,0,0,1,144,168Z"></path></svg>
                            </span>
                            <span><?php esc_html_e('Checkout', 'eisbulma'); ?></span>
                        </a>
                    </div>
                </div>
            </div>
    
            <!-- Overlay -->
            <div id="floating-cart-overlay" class="modal-background"></div>
    


        <?php
    }

    public function add_cart_fragment($fragments)
    {
        ob_start();
        $this->render_cart_contents();
        $fragments['#floating-cart-contents'] = trim(ob_get_clean());
        return $fragments;
    }

    public function get_cart_contents()
    {
        if (!function_exists('WC') || !WC()->cart) {
            wp_send_json_error('WooCommerce not available');
        }

        wp_send_json_success($this->add_cart_fragment([]));
    }

    private function render_cart_contents()
    {
        $cart = WC()->cart->get_cart();
        $total = html_entity_decode(wp_strip_all_tags(WC()->cart->get_cart_total()), ENT_QUOTES, 'UTF-8');
        ?>
        <div id="floating-cart-contents" class="p-4"
             data-cart-hash="<?php echo esc_attr(WC()->cart->get_cart_hash()); ?>"
             data-count="<?php echo esc_attr(WC()->cart->get_cart_contents_count()); ?>"
             data-total="<?php echo esc_attr($total); ?>"
             data-quantities="<?php echo esc_attr(wp_json_encode(eisbulma_cart_quantities())); ?>">
        <?php if (!$cart): ?>
            <div class="has-text-centered p-4"><?php esc_html_e('Your cart is empty', 'eisbulma'); ?></div>
        <?php endif; ?>

        <?php

        foreach ($cart as $cart_item_key => $cart_item) {
            $product = $cart_item['data'];
            $quantity = $cart_item['quantity'];

            if (!$product || !$product->exists()) {
                continue;
            }

            $max = $product->get_max_purchase_quantity();
            $product_name = $product->get_name();
            $product_price = $product->get_price();
            $product_subtotal = WC()->cart->get_product_subtotal($product, $quantity);
            $product_image = $product->get_image(array(50, 50), ['loading' => 'lazy']);
            $product_permalink = $product->is_visible() ? $product->get_permalink($cart_item) : '';

            // Format price display (Price x Quantity) - strip HTML tags and decode entities
            $formatted_price = html_entity_decode(strip_tags(wc_price($product_price)), ENT_QUOTES, 'UTF-8');
            $price_display = $formatted_price . ' × ' . $quantity;
        ?>

            <div class="cart-item box has-background-white is-relative mb-2">
                <!-- Delete button in top right -->
                <button type="button" class="remove-cart-item is-position-absolute has-text-danger p-3"
                    data-cart-key="<?php echo esc_attr($cart_item_key); ?>"
                    title="<?php esc_attr_e('Remove item', 'eisbulma'); ?>">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 256 256">
                        <path d="M216,48H176V40a24,24,0,0,0-24-24H104A24,24,0,0,0,80,40v8H40a8,8,0,0,0,0,16h8V208a16,16,0,0,0,16,16H192a16,16,0,0,0,16-16V64h8a8,8,0,0,0,0-16ZM96,40a8,8,0,0,1,8-8h48a8,8,0,0,1,8,8v8H96Zm96,168H64V64H192ZM112,104v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Zm48,0v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Z"></path>
                    </svg>
                </button>

                <div class="columns is-mobile is-vcentered">
                    <!-- Product Image -->
                    <div class="column is-narrow pr-3">
                        <?php if ($product_permalink): ?>
                            <a href="<?php echo esc_url($product_permalink); ?>">
                                <?php echo $product_image; ?>
                            </a>
                        <?php else: ?>
                            <?php echo $product_image; ?>
                        <?php endif; ?>
                    </div>

                    <!-- Product Details -->
                    <div class="column">
                        <div class="content">
                            <?php if ($product_permalink): ?>
                                <a href="<?php echo esc_url($product_permalink); ?>" class="has-text-strong">
                                    <strong><?php echo esc_html($product_name); ?></strong>
                                </a>
                            <?php else: ?>
                                <strong><?php echo esc_html($product_name); ?></strong>
                            <?php endif; ?>

                            <br>
                            <small class="has-text-weak price-display">
                                <?php echo esc_html($price_display); ?>
                            </small>

                            <!-- Quantity Controls -->
                            <div class="field has-addons mt-2">
                                <div class="control">
                                    <button type="button" class="button is-small is-secondary is-soft quantity-minus" aria-label="<?php esc_attr_e('Decrease quantity', 'eisbulma'); ?>">
                                        <span class="icon is-small">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256">
                                                <path d="M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128Z"></path>
                                            </svg></span>
                                    </button>
                                </div>
                                <div class="control">
                                    <input type="number"
                                        class="input is-small cart-item-quantity has-text-centered"
                                        value="<?php echo esc_attr($quantity); ?>"
                                        min="1"
                                        <?php if ($max >= 0): ?>max="<?php echo esc_attr($max); ?>"<?php endif; ?>
                                        data-cart-key="<?php echo esc_attr($cart_item_key); ?>">
                                </div>
                                <div class="control">
                                    <button type="button" class="button is-small is-secondary is-soft quantity-plus" aria-label="<?php esc_attr_e('Increase quantity', 'eisbulma'); ?>">
                                        <span class="icon is-small">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256">
                                                <path d="M224,128a8,8,0,0,1-8,8H136v80a8,8,0,0,1-16,0V136H40a8,8,0,0,1,0-16h80V40a8,8,0,0,1,16,0v80h80A8,8,0,0,1,224,128Z"></path>
                                            </svg> </span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Item Total -->
                    <div class="column is-narrow has-text-right">
                        <strong class="item-total"><?php echo $product_subtotal; ?></strong>
                    </div>
                </div>
            </div>

<?php
        }

        ?>
        </div>
        <?php
    }

    public function remove_cart_item()
    {
        if (!isset($_POST['nonce']) || !wp_verify_nonce($_POST['nonce'], 'floating_cart_nonce')) {
            wp_send_json_error('Invalid nonce');
        }

        if (!isset($_POST['cart_key'])) {
            wp_send_json_error('Missing cart key');
        }

        $cart_key = sanitize_text_field(wp_unslash($_POST['cart_key']));

        if (WC()->cart->remove_cart_item($cart_key)) {
            $this->get_cart_contents();
        } else {
            wp_send_json_error('Failed to remove item');
        }
    }

    public function update_cart_quantity()
    {
        if (!isset($_POST['nonce']) || !wp_verify_nonce($_POST['nonce'], 'floating_cart_nonce')) {
            wp_send_json_error('Invalid nonce');
        }

        if (!isset($_POST['cart_key']) || !isset($_POST['quantity'])) {
            wp_send_json_error('Missing parameters');
        }

        $cart_key = sanitize_text_field(wp_unslash($_POST['cart_key']));
        $quantity = intval($_POST['quantity']);

        $item = WC()->cart->get_cart_item($cart_key);
        if (!$item || $quantity < 1) {
            wp_send_json_error('Invalid quantity');
        }

        $max = $item['data']->get_max_purchase_quantity();
        if (($max >= 0 && $quantity > $max) ||
            !apply_filters('woocommerce_update_cart_validation', true, $cart_key, $item, $quantity)) {
            wp_send_json_error('Invalid quantity');
        }

        WC()->cart->set_quantity($cart_key, $quantity);
        $this->get_cart_contents();
    }

}

// Initialize the plugin
$bulma_floating_cart = new BulmaFloatingCart();
?>
