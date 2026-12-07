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
    SPLIT: "split",

    // Root menu with an action, rendered as only the action button
    SPLIT_ACTION_ONLY: "split-action-only",

    // Root menu with an action, rendered as only the dropdown button
    SPLIT_MENU_ONLY: "split-menu-only"
});

/**
 * Return whether a trigger kind is one of the split kinds
 *
 * @since 1.13.0
 *
 * @param  {String}  kind Trigger kind. One of the values of {@link TriggerKind}.
 * @return {Boolean}      Whether the trigger kind is a split kind
 */
export const isSplitKind = kind =>
    TriggerKind.SPLIT === kind || TriggerKind.SPLIT_ACTION_ONLY === kind || TriggerKind.SPLIT_MENU_ONLY === kind;

/**
 * Return whether the menu button of a trigger kind shows no caption
 *
 * The dropdown button of a split trigger never shows a caption. A single button or
 * link shows no caption when it has no label.
 *
 * @since 1.14.0
 *
 * @param  {String}  kind     Trigger kind. One of the values of {@link TriggerKind}.
 * @param  {Boolean} hasLabel Whether the menu has a label.
 * @return {Boolean}          Whether the menu button shows no caption
 */
export const isMenuButtonCaptionless = (kind, hasLabel) =>
    TriggerKind.SPLIT === kind ||
    TriggerKind.SPLIT_MENU_ONLY === kind ||
    ((TriggerKind.BUTTON === kind || TriggerKind.LINK === kind) && !hasLabel);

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
 * @param  {Boolean} options.actionButtonVisible   Whether the action button of a split trigger is visible.
 * @return {String}  Trigger kind. One of the values of {@link TriggerKind}.
 */
export function getTriggerKind({
    isNested,
    renderMode,
    hasOnClick,
    hasItems,
    hideDropdownWhenEmpty,
    actionButtonVisible
}) {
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

    if (hasOnClick) {
        // The dropdown button is hidden for an empty menu
        const menuButtonVisible = "icon" !== hideDropdownWhenEmpty || hasItems;

        if (actionButtonVisible && menuButtonVisible) {
            return TriggerKind.SPLIT;
        }

        if (actionButtonVisible) {
            return TriggerKind.SPLIT_ACTION_ONLY;
        }

        if (menuButtonVisible) {
            return TriggerKind.SPLIT_MENU_ONLY;
        }

        // Without both buttons nothing is rendered
        return TriggerKind.NONE;
    }

    return TriggerKind.BUTTON;
}
