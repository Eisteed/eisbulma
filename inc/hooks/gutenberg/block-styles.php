<?php

add_action('after_setup_theme', 'eisbulma_setup_block_editor');

function eisbulma_setup_block_editor(): void
{
    add_theme_support('editor-styles');
    add_editor_style('src/styles/gutenberg-editor/gutenberg-editor-bulma.css');

    // WordPress generates the text, background and border classes for each preset.
    $palette = [
        'primary'     => ['primary', __('Principale', 'eisbulma')],
        'secondary'   => ['secondary', __('Secondaire', 'eisbulma')],
        'tertiary'    => ['tertiary', __('Tertiaire', 'eisbulma')],
        'link'        => ['link', __('Lien', 'eisbulma')],
        'main'        => ['scheme-main', __('Fond principal', 'eisbulma')],
        'main-bis'    => ['scheme-main-bis', __('Fond alternatif', 'eisbulma')],
        'main-ter'    => ['scheme-main-ter', __('Fond renforcé', 'eisbulma')],
        'invert'      => ['scheme-invert', __('Fond inversé', 'eisbulma')],
        'body-text'   => ['text', __('Texte courant', 'eisbulma')],
        'text-strong' => ['text-strong', __('Texte fort', 'eisbulma')],
        'text-weak'   => ['text-weak', __('Texte discret', 'eisbulma')],
        'text-invert' => ['text-invert', __('Texte inversé', 'eisbulma')],
        'border'      => ['border', __('Bordure', 'eisbulma')],
        'border-weak' => ['border-weak', __('Bordure discrète', 'eisbulma')],
        'info'        => ['info', __('Information', 'eisbulma')],
        'success'     => ['success', __('Succès', 'eisbulma')],
        'warning'     => ['warning', __('Attention', 'eisbulma')],
        'danger'      => ['danger', __('Erreur', 'eisbulma')],
    ];

    $presets = [];
    foreach ($palette as $slug => [$token, $label]) {
        $presets[] = [
            'slug'  => $slug,
            'name'  => $label,
            'color' => "var(--bulma-{$token})",
        ];
    }
    add_theme_support('editor-color-palette', $presets);

    register_block_style('core/button', [
        'name'  => 'bulma-link',
        'label' => __('Lien Bulma', 'eisbulma'),
    ]);
}

// Style the clickable element. Keep the wrapper for widths and layout.
add_filter('render_block_core/button', function (string $content, array $block): string {
    $html = new WP_HTML_Tag_Processor($content);
    if (!$html->next_tag(['class_name' => 'wp-block-button__link'])) {
        return $content;
    }

    static $config;
    $config ??= wp_json_file_decode(
        get_template_directory() . '/src/styles/gutenberg-editor/bulma-blocks.json',
        ['associative' => true]
    );
    if (!$config) {
        return $content;
    }

    $attrs = $block['attrs'];
    $classes = preg_split('/\s+/', $attrs['className'] ?? '');
    $variants = array_intersect($classes, array_merge($config['buttonColors'], $config['buttonModifiers']));
    foreach (array_intersect_key($config['buttonStyles'], array_flip($classes)) as $style) {
        $variants = array_merge($variants, explode(' ', $style));
    }

    $color = $config['buttonColors'][$attrs['backgroundColor'] ?? ''] ?? null;
    if ($color) {
        $variants[] = $color;
        // Allow Bulma to calculate the hover, focus and inverted text colors.
        $html->remove_class('has-' . $attrs['backgroundColor'] . '-background-color');
        $html->remove_class('has-background');
    } elseif (empty($attrs['backgroundColor']) && empty($attrs['style']['color'])
        && !array_intersect($variants, $config['buttonColors'])) {
        $variants[] = 'is-primary';
    }
    if (!empty($attrs['width'])) {
        $variants[] = 'is-fullwidth';
    }

    $html->remove_class('wp-block-button__link');
    $html->remove_class('wp-element-button');
    $html->add_class('button');
    foreach ($variants as $variant) {
        $html->add_class($variant);
    }
    return $html->get_updated_html();
}, 10, 2);

add_filter('render_block_core/table', function (string $content): string {
    $html = new WP_HTML_Tag_Processor($content);
    if ($html->next_tag('table')) {
        foreach (['table', 'is-bordered', 'is-striped', 'is-hoverable', 'is-fullwidth'] as $class) {
            $html->add_class($class);
        }
    }
    return $html->get_updated_html();
});

add_filter('render_block_core/search', function (string $content): string {
    $html = new WP_HTML_Tag_Processor($content);
    while ($html->next_tag()) {
        if ($html->has_class('wp-block-search__input')) {
            $html->add_class('input');
        } elseif ($html->has_class('wp-block-search__button')) {
            $html->add_class('button');
            $html->add_class('is-primary');
        }
    }
    return $html->get_updated_html();
});
