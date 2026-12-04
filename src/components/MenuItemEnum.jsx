import { createElement, Fragment } from "react";
import classNames from "classnames";
import { MenuItem } from "./MenuItem";
import { getEnumerationOptions } from "../util/menu-helpers";

/**
 * MenuItemEnum element
 *
 * @since 1.4.0
 *
 * @param {String}   options.className                        Menu item class name.
 * @param {Object}   options.enumerationAttribute             Enumeration attribute.
 * @param {Boolean}  options.enumerationAttributeHideSelected Whether to hide the selected enumeration item.
 * @param {Function} options.onClick                          Menu item onClick handler.
 * @param {Object}   options.icon                             Menu item icon attribute. See {@link https://docs.mendix.com/apidocs-mxsdk/apidocs/pluggable-widgets-client-apis/#icon-value}.
 * @param {String}   options.buttonStyle                      Menu item button style attribute.
 * @param {Boolean}  options.border                           Whether the menu item has a border.
 * @param {Boolean}  options.disabled                         Whether the menu items are disabled.
 */
export function MenuItemEnum({
    className,
    enumerationAttribute: attr,
    enumerationAttributeHideSelected: hideSelected,
    onClick,
    icon,
    buttonStyle,
    border,
    disabled
}) {
    /**
     * Return the callback for the onClick action of the item
     *
     * @param  {String}   enumKey Enum key
     * @return {Function}      Action callback
     */
    const setupEnumActionCallback = enumKey => () => {
        // Set the enum value
        attr.setValue(enumKey);

        // Execute action handler
        if ("function" === typeof onClick) {
            onClick();
        }
    };

    /**
     * Create menu item elements from a list of enumeration keys
     *
     * @param  {Array} list List of enumeration keys to show
     * @return {Array}      Menu item elements
     */
    const createMenuItems = list =>
        list
            // Setup item properties with calculated attributes
            .map(enumKey => ({
                key: enumKey,
                className: classNames(className, "enum-item__".concat(enumKey), {
                    "enum-item-selected": attr.value === enumKey
                }),
                label: attr.formatter.format(enumKey),
                icon,
                buttonStyle,
                border,
                disabled,
                onClick: setupEnumActionCallback(enumKey)
            }))

            // Setup elements
            // Explicit key attribution to satisfy linter react/jsx-key
            .map(({ key, ...props }) => <MenuItem key={key} {...props} />);

    return <Fragment>{createMenuItems(getEnumerationOptions(attr, hideSelected))}</Fragment>;
}
