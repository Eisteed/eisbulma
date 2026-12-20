<?php
/**
 * Load configured webfonts on the site and in the block editor.
 *
 * @package EisBulma
 */

defined('ABSPATH') || exit;

require_once __DIR__ . '/wptt-webfont-loader.php';

function eisbulma_enqueue_webfonts(): void
{
    $path = get_theme_file_path('src/fonts/fonts-urls.json');
    if (!is_readable($path)) {
        return;
    }

    $entries = json_decode(file_get_contents($path));
    if (!is_array($entries)) {
        return;
    }

    $urls = [];
    $families = [];
    foreach ($entries as $entry) {
        if (!is_string($entry)) {
            continue;
        }

        $entry = trim($entry);
        if (str_starts_with($entry, 'https://') && filter_var($entry, FILTER_VALIDATE_URL)) {
            $urls[] = $entry;
        } elseif (preg_match('/^[a-z0-9][a-z0-9+ ]*(?::[a-z0-9_,]+@[-0-9.,;]+)?$/i', $entry)) {
            $families[] = str_replace(' ', '+', $entry);
        }
    }

    // Google Fonts CSS2 expects a separate family parameter for each family.
    if ($families) {
        $urls[] = add_query_arg([
            'family'  => implode('&family=', array_unique($families)),
            'display' => 'swap',
        ], 'https://fonts.googleapis.com/css2');
    }

    foreach (array_unique($urls) as $url) {
        $url = esc_url_raw($url, ['https']);
        $local_url = wptt_get_webfont_url($url);

        // WPTT returns the original URL when it cannot write the local stylesheet.
        if ($local_url && $local_url !== $url) {
            wp_enqueue_style('eisbulma-webfont-' . md5($url), $local_url, [], null);
        }
    }
}
add_action('enqueue_block_assets', 'eisbulma_enqueue_webfonts');
