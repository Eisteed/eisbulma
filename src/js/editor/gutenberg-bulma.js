import '../../styles/gutenberg-editor/palette.scss';
import { buttonColors, buttonStyles } from '../../styles/gutenberg-editor/bulma-blocks.json';

const { hooks, compose, element } = window.wp;

// Gutenberg owns the editable link. Mirror its appearance on the editor wrapper.
const withButtonStyles = compose.createHigherOrderComponent((BlockListBlock) => (props) => {
    if (props.name !== 'core/button') {
        return element.createElement(BlockListBlock, props);
    }

    const { backgroundColor, textColor, style, className = '' } = props.attributes;
    const classes = className.split(/\s+/);
    const variant = classes.map(name => buttonStyles[name]).find(Boolean);
    const background = buttonColors[backgroundColor] ||
        (backgroundColor && `has-${backgroundColor}-background-color`);
    const isDefault = !background && !variant && !style?.color &&
        !classes.some(name => Object.values(buttonColors).includes(name));

    return element.createElement(BlockListBlock, {
        ...props,
        className: [
            props.className, 'button', variant, background,
            isDefault && 'is-primary', textColor && `has-${textColor}-color`,
        ].filter(Boolean).join(' '),
        wrapperProps: {
            ...props.wrapperProps,
            style: {
                ...props.wrapperProps?.style,
                ...(style?.color?.background && { backgroundColor: style.color.background }),
                ...(style?.color?.text && { color: style.color.text }),
            },
        },
    });
}, 'withButtonStyles');

hooks.addFilter('editor.BlockListBlock', 'eisbulma/button-styles', withButtonStyles);
