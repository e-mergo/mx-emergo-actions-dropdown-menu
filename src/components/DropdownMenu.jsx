import { createElement, Fragment } from "react";
import * as _ from "lodash-es";
import classNames from "classnames";
import { Menu } from "./Menu";
import { MenuDivider } from "./MenuDivider";
import { MenuItem } from "./MenuItem";
import { MenuItemBoolean } from "./MenuItemBoolean";
import { MenuItemEnum } from "./MenuItemEnum";
import { MenuItemWidgets } from "./MenuItemWidgets";
import { keysToHideByMenuItemType } from "../util/mappings";
import { createHierarchy, getEnumerationOptions, getMenuItemList, removeRedundantDividers } from "../util/menu-helpers";
import { isActionUnavailable, setupActionCallback } from "../util/action-callback";

/**
 * DropdownMenu element
 *
 * @since 1.0.0
 *
 * @param {String}  options.className             Element class name.
 * @param {Array}   options.items                 Menu items attribute.
 * @param {String}  options.label                 Menu caption attribute.
 * @param {String}  options.icon                  Menu action icon attribute. See {@link https://docs.mendix.com/apidocs-mxsdk/apidocs/pluggable-widgets-client-apis/#icon-value}.
 * @param {String}  options.renderMode            Menu render mode attribute.
 * @param {String}  options.customTrigger         Menu custom trigger element(s).
 * @param {String}  options.dropdownIcon          Menu dropdown icon attribute. See {@link https://docs.mendix.com/apidocs-mxsdk/apidocs/pluggable-widgets-client-apis/#icon-value}.
 * @param {String}  options.menuClassName         Menu class name attribute.
 * @param {String}  options.buttonStyle           Menu button style attribute.
 * @param {Boolean} options.border                Whether the menu button has a border.
 * @param {String}  options.interaction           Menu interaction attribute.
 * @param {String}  options.position              Menu position attribute.
 * @param {String}  options.alignment             Menu alignment attribute.
 * @param {String}  options.onClick               Menu onClick action.
 * @param {String}  options.actionButtonStyle     Menu action button style attribute.
 * @param {Boolean} options.actionButtonBorder    Whether the action button has a border.
 * @param {Object}  options.actionButtonVisible   Expression for whether the action button is visible.
 * @param {String}  options.hideDropdownWhenEmpty Enumeration of how to hide the dropdown when the menu is empty.
 * @param {Number}  options.tabIndex              Mendix widget element tabindex.
 * @param {Object}  options.style                 Mendix widget element styles.
 */
export function DropdownMenu({
    className,
    items,
    label,
    icon,
    renderMode,
    customTrigger,
    dropdownIcon,
    menuClassName,
    buttonStyle,
    border,
    interaction,
    position,
    alignment,
    onClick,
    actionButtonStyle,
    actionButtonBorder,
    actionButtonVisible,
    hideDropdownWhenEmpty,
    tabIndex,
    style
}) {
    /**
     * Create menu item elements from a list of items in hierarchy
     *
     * @param  {Array} list List of items in hierarchy to parse
     * @return {Array}      Menu item elements
     */
    const createMenuItems = (list, parent = {}) => {
        const menuItems = list
            // Remove invisible items
            .filter(item => item.visible?.value)

            // Remove unauthorized actions
            .filter(item => !item.onClick || item.onClick.isAuthorized)

            // Setup elements
            .map(item => {
                // Prepare props
                const props = {
                    ...item,
                    className: item.className?.value,
                    label: item.label?.value,
                    subtitle: item.subtitle?.value,
                    onClick: setupActionCallback(item.onClick),
                    closeOnClick: item.closeOnClick?.value,
                    // Disable by expression, or when the action cannot be executed or is executing
                    disabled: item.disabled?.value || isActionUnavailable(item.onClick) || undefined,
                    dividerAlwaysShow: item.dividerAlwaysShow?.value,
                    visible: undefined,
                    list: undefined,
                    inheritMenuClassName: undefined
                };

                switch (item.itemType) {
                    // List of menu items
                    case "actionList": {
                        // Prepare menu items from list
                        props.items = getMenuItemList(props);

                        // Require items to show
                        if (!props.items.length) return null;
                        break;
                    }

                    // Boolean menu item
                    case "boolean":
                        // Perhaps do not render component
                        if (props.booleanAttribute.readOnly) return null;
                        break;

                    // Divider item
                    case "divider":
                        break;

                    // Menu items from enumeration
                    case "enumeration": {
                        // Perhaps do not render component
                        if (props.enumerationAttribute.readOnly) return null;

                        // Require options to show
                        const options = getEnumerationOptions(
                            props.enumerationAttribute,
                            props.enumerationAttributeHideSelected
                        );

                        if (!options.length) return null;
                        break;
                    }

                    // Submenu, require visible items
                    case "submenu": {
                        // Extend item properties
                        props.submenuClassName = item.submenuClassName?.value || undefined;
                        if (item.inheritMenuClassName?.value) {
                            props.menuClassName = parent.menuClassName;
                        }

                        // Setup submenu children
                        props.children = createMenuItems(item.list, props);

                        // Require items to show
                        if (!props.children.length) return null;
                        break;
                    }

                    // Widgets item
                    case "widgets":
                        break;

                    // Generic menu item
                    default:
                        break;
                }

                return props;
            })

            // Remove nulls
            .filter(Boolean)

            // Remove unintended attributes
            .map(props => _.omitBy(props, _.isNil))

            // Remove unintended attributes by itemType
            .map(props => _.omit(props, keysToHideByMenuItemType[props.itemType]));

        return (
            removeRedundantDividers(menuItems)
                // Setup elements
                // Separate the item type and the stable key from the component props
                .map(({ itemType, key, ...props }) => {
                    switch (itemType) {
                        // List of menu items
                        case "actionList": {
                            return (
                                <Fragment key={key}>
                                    {props.items.map(({ key: itemKey, ...itemProps }) => (
                                        <MenuItem key={itemKey} {...itemProps} />
                                    ))}
                                </Fragment>
                            );
                        }

                        // Add boolean menu item
                        case "boolean":
                            return <MenuItemBoolean key={key} {...props} />;

                        // Add divider item
                        case "divider":
                            // Only used for removing redundant dividers, not a DOM attribute
                            return <MenuDivider key={key} {..._.omit(props, "dividerAlwaysShow")} />;

                        // Add menu items from enumeration
                        case "enumeration":
                            return <MenuItemEnum key={key} {...props} />;

                        // Add submenu
                        case "submenu":
                            return <Menu key={key} {...props} />;

                        // Add widgets item
                        case "widgets":
                            return <MenuItemWidgets key={key} {...props} />;

                        // Add generic menu item
                        default:
                            return <MenuItem key={key} {...props} />;
                    }
                })
        );
    };

    return (
        <Menu
            className={classNames(
                className,
                "widget-actions-dropdown-menu",
                "actions-dropdown-menu-button" /* Keep for back-compat */
            )}
            label={label}
            icon={icon}
            renderMode={renderMode}
            customTrigger={customTrigger}
            dropdownIcon={dropdownIcon}
            menuClassName={menuClassName}
            buttonStyle={buttonStyle}
            border={border}
            interaction={interaction}
            position={position}
            alignment={alignment}
            onClick={setupActionCallback(onClick)}
            actionButtonStyle={actionButtonStyle}
            actionButtonBorder={actionButtonBorder}
            // Hide the action button when the user is not allowed to run the action
            actionButtonVisible={!!actionButtonVisible?.value && !!onClick?.isAuthorized}
            // Disable the action button when the action cannot be executed or is executing
            actionButtonDisabled={isActionUnavailable(onClick)}
            hideDropdownWhenEmpty={hideDropdownWhenEmpty}
            tabIndex={tabIndex || 0}
            style={style}
        >
            {createMenuItems(createHierarchy(items), {
                menuClassName: menuClassName
            })}
        </Menu>
    );
}
