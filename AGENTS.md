# Eisbulma

Eisbulma is a classic WordPress theme shared across sites. It supports Gutenberg and works with or without WooCommerce.

- **Bulma CSS** supplies the grid, components, helpers and modifiers. The palette uses **Material Design** color roles expressed through Bulma variables and classes.
- **Site customization** lives in the PHP, SCSS and JavaScript `custom/` directories. Each site can also edit its PHP templates directly.
- **The [palette workshop](doc/palette.html)** previews Bulma components, recompiles Sass as you edit settings and generates random variations. Run `npm run demo` and open the [local workshop](http://127.0.0.1:4174/palette.html). Changes stay in memory until you export and apply them.

## Where to make changes

| Change | Location |
| --- | --- |
| Page structure or content | Edit the PHP template at the theme root, in `template/` or in `template-parts/`. Use `get_template_part()` when multiple views share markup. |
| Site PHP | Explicitly include files from `inc/custom/` in `inc/custom.php`. |
| Site styles | Add modules to `src/styles/custom/` and list them with `@forward` in its `_index.scss`. Both the frontend and Gutenberg load them. |
| Site JavaScript | `src/js/main.js` automatically imports `src/js/custom/**/*.js` on the frontend. |
| Bulma configuration | `src/styles/bulma-setup/` supplies the frontend, editor and workshop. Apply exported Sass settings in the site's copy. Keep shared defaults generic. |
| Shared behavior | Extend the relevant module in `inc/`, `src/js/` or `src/styles/`. Keep client branding, content and dependencies in the site's copy. |

Inspect local files on disk. Git ignores private modules, but the PHP and SCSS entry points, templates, settings and compiled assets can still expose site changes. Report edits to ignored files.

## Styling

1. Inspect existing markup, styles and JavaScript selectors. Follow nearby examples and use Bulma classes in the template first, such as `button is-primary is-fullwidth mt-4`.
2. For a local variation, scope a `--bulma-*` variable to the component. For a global default, check the installed Bulma Sass module.
3. Reserve [extensions.scss](src/styles/bulma-setup/extensions.scss) for reusable helpers missing from Bulma. Keep complex rules with their component and use Bulma breakpoints and mixins.
4. Use short kebab-case selectors, `is-*` for states and variants, and `has-*` for characteristics. Avoid static inline styles and compensating `!important` rules.

Follow the [color roles](doc/MD/design-system.md) in [colors.scss](src/styles/bulma-setup/colors.scss). Only `secondary` and `tertiary` extend Bulma's native palettes. Keep surfaces on `scheme-*` and text on `text` or `text-*`. Do not restore the retired color names `accent` or `contrast`.

## WordPress and interactions

- Prefix new global PHP functions with `eisbulma_`, escape output for its context and use the `eisbulma` text domain. Check optional plugins before use. Rendering a page must leave site settings and business data unchanged.
- Generate classes in templates or PHP filters when the theme controls the markup. Preserve WordPress, WooCommerce and Embla classes and attributes. Check saved block content before renaming classes.
- Initialize interactions only when their elements exist. Prefer `data-*` attributes and Bulma states. Reserve DOM transformations for dynamic content.
- Embed [Phosphor SVGs](https://phosphoricons.com/) directly in templates. Avoid icon fonts. Give decorative icons `aria-hidden="true"` and `focusable="false"`, and give icon-only buttons accessible labels.

## Verification and delivery

- Limit changes to the request and preserve work in progress. Stay read-only for analysis requests.
- Use `npm run dev` for development and `npm run build` for production checks. Edit sources only. The build regenerates `dist/` and `src/styles/gutenberg-editor/gutenberg-editor-bulma.css`.
- Check affected layouts on mobile and desktop. Compare blocks in Gutenberg and on the frontend after PurgeCSS. For palette changes, also verify the workshop and editor color picker.
- Report completed and outstanding checks. Run `upload` or `deploy` only on explicit request.

[Setup and updates](README.md) · [Design system](doc/MD/design-system.md) · [Integrations](doc/MD/integrations.md) · [Performance](doc/MD/performance.md)
