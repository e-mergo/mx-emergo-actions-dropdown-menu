import { createElement, forwardRef, useContext } from "react";
import { useFloatingTree, useListItem, useMergeRefs } from "@floating-ui/react";
import classNames from "classnames";
import { Caption } from "./Caption";
import { Icon } from "./Icon";
import { MenuContext } from "./MenuContext";

/**
 * MenuItem element
 *
 * Wrapped in `forwardRef()` for accepting external refs.
 *
 * @since 1.0.0
 *
 * @param {String}  options.className    Menu item class name.
 * @param {String}  options.label        Menu item label attribute.
 * @param {String}  options.subtitle     Menu item subtitle attribute.
 * @param {Object}  options.icon         Menu item icon attribute. See {@link https://docs.mendix.com/apidocs-mxsdk/apidocs/pluggable-widgets-client-apis/#icon-value}.
 * @param {String}  options.buttonStyle  Menu item button style attribute.
 * @param {Boolean} options.border       Whether the menu item has a border.
 * @param {Boolean} options.disabled     Whether the menu item is disabled.
 * @param {Boolean} options.closeOnClick Whether the menu closes on clicking the menu item.
 * @param {String}  options.role         Optional. Menu item role, `menuitemcheckbox` or `menuitemradio`. Defaults to `menuitem`.
 * @param {Boolean} options.checked      Optional. Whether a checkbox or radio menu item is checked.
 */
export const MenuItem = forwardRef(
    (
        {
            className,
            label,
            subtitle,
            icon,
            buttonStyle,
            border,
            disabled,
            closeOnClick,
            role = "menuitem",
            checked,
            ...props
        },
        forwardedRef
    ) => {
        // Using the menu context
        const { getItemProps, activeIndex, setHasFocusInside } = useContext(MenuContext);

        // Using the floating tree context
        const tree = useFloatingTree();

        // Define item in the floating list
        const { ref, index } = useListItem({ label: disabled ? null : label });

        // Define whether this is the active item
        const isActive = index === activeIndex;

        // Single merged ref for the list item and the external ref
        const itemRef = useMergeRefs([ref, forwardedRef]);

        // Only checkbox and radio menu items have a checked state
        const ariaChecked = "menuitem" !== role ? !!checked : undefined;

        // Disabled items use aria-disabled instead of the disabled attribute, so they keep
        // focus when they become disabled, like while their action is executing.
        return (
            <button
                ref={itemRef}
                type="button"
                role={role}
                className={classNames(
                    "btn mx-button",
                    className,
                    { "btn-bordered": border },
                    `btn-${buttonStyle}`,
                    // Button class for disabled styling without the disabled attribute
                    { disabled },
                    "menu-item"
                )}
                {...getItemProps({
                    ...props,
                    onClick(event) {
                        // Ignore clicks on disabled items
                        if (disabled) return;

                        props.onClick?.(event);
                        if (closeOnClick) tree?.events.emit("click");
                    },
                    onFocus(event) {
                        props.onFocus?.(event);
                        setHasFocusInside(true);
                    }
                })}
                tabIndex={isActive ? 0 : -1}
                aria-checked={ariaChecked}
                aria-disabled={disabled || undefined}
            >
                <Icon className="menu-item-icon" icon={icon} />
                <Caption label={label} subtitle={subtitle} />
            </button>
        );
    }
);
