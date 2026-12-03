/**
 * Menu trigger kinds
 *
 * @since 1.13.0
 */
export const TriggerKind = Object.freeze({
    // Root menu is hidden because it is empty
    NONE: "none",

    // Nested menu item that opens a submenu
    SUBMENU: "submenu",

    // Root menu triggered by custom widget content
    CUSTOM: "custom",

    // Root menu rendered as a link
    LINK: "link",

    // Root menu rendered as a single button
    BUTTON: "button",

    // Root menu rendered as an action button combined with a dropdown button
    SPLIT: "split"
});

/**
 * Return the kind of trigger element for a menu
 *
 * The order of the checks is significant: nesting and emptiness take precedence,
 * and the render mode takes precedence over the presence of an onClick action.
 *
 * @since 1.13.0
 *
 * @param  {Boolean} options.isNested              Whether the menu is nested.
 * @param  {String}  options.renderMode            Menu render mode attribute.
 * @param  {Boolean} options.hasOnClick            Whether the menu has an onClick action.
 * @param  {Boolean} options.hasItems              Whether the menu has any items.
 * @param  {String}  options.hideDropdownWhenEmpty Enumeration of how to hide the dropdown when the menu is empty.
 * @return {String}  Trigger kind. One of the values of {@link TriggerKind}.
 */
export function getTriggerKind({ isNested, renderMode, hasOnClick, hasItems, hideDropdownWhenEmpty }) {
    if (isNested) {
        return TriggerKind.SUBMENU;
    }

    if ("yes" === hideDropdownWhenEmpty && !hasItems) {
        return TriggerKind.NONE;
    }

    if ("custom" === renderMode) {
        return TriggerKind.CUSTOM;
    }

    if ("link" === renderMode) {
        return TriggerKind.LINK;
    }

    return hasOnClick ? TriggerKind.SPLIT : TriggerKind.BUTTON;
}
