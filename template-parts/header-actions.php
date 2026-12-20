<?php
/** Account and cart links, shared by desktop and mobile layouts. */
defined( 'ABSPATH' ) || exit;
if ( ! function_exists( 'WC' ) ) {
	return;
}
$cart_count = WC()->cart ? WC()->cart->get_cart_contents_count() : 0;
?>
<a href="<?php echo esc_url( wc_get_page_permalink( 'myaccount' ) ); ?>" class="button is-ghost header-icon-button" aria-label="<?php esc_attr_e( 'My account', 'eisbulma' ); ?>">
	<?php get_template_part( 'template-parts/header-icon', null, array( 'icon' => 'user' ) ); ?>
</a>
<a href="<?php echo esc_url( wc_get_cart_url() ); ?>" class="button is-ghost header-icon-button header-cart-button" aria-label="<?php esc_attr_e( 'Shopping Cart', 'eisbulma' ); ?>">
	<?php get_template_part( 'template-parts/header-icon', null, array( 'icon' => 'bag' ) ); ?>
	<span class="cart-count-badge" style="<?php echo $cart_count ? '' : 'display: none;'; ?>"><?php echo esc_html( $cart_count ); ?></span>
</a>
