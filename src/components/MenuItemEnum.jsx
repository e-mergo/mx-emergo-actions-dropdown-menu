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
 */
export function MenuItemEnum({
    className,
    enumerationAttribute: attr,
    enumerationAttributeHideSelected: hideSelected,
    onClick,
    ...props
}) {
    /**
     * Return the callback for the onClick action of the item
     *
     * @param  {String}   enumKey Enum key
     * @return {Function}         Action callback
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
                ...props,
                role: "menuitemradio",
                checked: attr.value === enumKey,
                onClick: setupEnumActionCallback(enumKey)
            }))

            // Setup elements
            .map(({ key, ...itemProps }) => <MenuItem key={key} {...itemProps} />);

    return <Fragment>{createMenuItems(getEnumerationOptions(attr, hideSelected))}</Fragment>;
}
