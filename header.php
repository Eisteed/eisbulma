<?php

/**
 * The header for our theme
 *
 * This is the template that displays all of the <head> section and everything up until <div id="content">
 *
 * @package eisbulma
 */

?>
<!doctype html>
<html <?php language_attributes(); ?>>
<?php $theme_directory = get_template_directory_uri(); ?>

<head>
	<meta charset="<?php bloginfo('charset'); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<link rel="profile" href="https://gmpg.org/xfn/11">
	<?php wp_head(); ?>
</head>


<body <?php body_class(); ?>>
	<?php
	if (function_exists('wp_body_open')) {
		wp_body_open();
	}
	?>
	<div id="page" class="site">
		<a class="skip-link screen-reader-text" href="#main"><?php esc_html_e('Skip to content', 'eisbulma'); ?></a>
		<header id="masthead" class="site-header">
			<nav id="navigation-top-menu" class="navbar" aria-label="<?php esc_attr_e( 'Main Navigation', 'eisbulma' ); ?>">
				<div class="container">
					<div class="navbar-brand">
						<div class="navbar-item">
							<?php if ( has_custom_logo() ) : ?>
								<?php the_custom_logo(); ?>
							<?php else : ?>
								<a class="has-text-weight-bold" href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home"><?php echo esc_html( get_bloginfo( 'name' ) ); ?></a>
							<?php endif; ?>
						</div>
						<div class="header-mobile-actions">
							<button type="button" class="button is-ghost header-icon-button header-search-toggle" aria-label="<?php esc_attr_e( 'Search', 'eisbulma' ); ?>" aria-expanded="false" aria-controls="header-search-panel">
								<?php get_template_part( 'template-parts/header-icon', null, array( 'icon' => 'search' ) ); ?>
							</button>
							<?php get_template_part( 'template-parts/header-actions' ); ?>
						</div>
						<button type="button" class="navbar-burger ml-3" aria-label="<?php esc_attr_e( 'Ouvrir le menu', 'eisbulma' ); ?>" aria-controls="main-menu" aria-expanded="false" data-target="main-menu" data-label-open="<?php esc_attr_e( 'Ouvrir le menu', 'eisbulma' ); ?>" data-label-close="<?php esc_attr_e( 'Fermer le menu', 'eisbulma' ); ?>">
							<span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>
						</button>
					</div>
					<div id="main-menu" class="navbar-menu">
						<div class="navbar-start">
							<?php
							wp_nav_menu( array(
								'theme_location' => 'menu-1',
								'container'      => false,
								'fallback_cb'    => 'eisbulma_primary_navigation_fallback',
								'items_wrap'     => '%3$s',
								'depth'          => 4,
								'walker'         => new BulmaWP_Navbar_Walker(),
							) );
							?>
						</div>
					</div>
					<div id="header-search-panel" class="header-search-panel">
						<form class="header-search field has-addons mb-0" role="search" method="get" action="<?php echo esc_url( home_url( '/' ) ); ?>">
							<label class="screen-reader-text" for="header-site-query"><?php esc_html_e( 'Search', 'eisbulma' ); ?></label>
							<div class="control is-expanded">
								<input id="header-site-query" class="input" type="search" name="s" value="<?php echo get_search_query(); ?>" placeholder="<?php echo esc_attr_x( 'Search &hellip;', 'placeholder', 'eisbulma' ); ?>">
							</div>
							<div class="control">
								<button type="submit" class="button is-primary" aria-label="<?php esc_attr_e( 'Search', 'eisbulma' ); ?>"><?php get_template_part( 'template-parts/header-icon', null, array( 'icon' => 'search' ) ); ?></button>
							</div>
						</form>
					</div>
					<div class="header-desktop-actions"><?php get_template_part( 'template-parts/header-actions' ); ?></div>
				</div>
			</nav>
		</header>

		<main id="main" class="pb-3" tabindex="-1">
			<div id="mainContainer" class="container">
				<?php
				$is_store_page = function_exists( 'WC' ) && ( is_product() || is_cart() || is_checkout() || is_account_page() );
				if ( function_exists( 'pods' ) && ! $is_store_page && ! is_404() ) :
					get_template_part('template-parts/embla-carousel-header');
				endif;
				?>
