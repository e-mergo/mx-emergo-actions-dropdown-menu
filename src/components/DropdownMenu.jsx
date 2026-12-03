import { createElement, Fragment } from "react";
import * as _ from "lodash-es";
import { v4 as uuid } from "uuid";
import classNames from "classnames";
import { Menu } from "./Menu";
import { MenuDivider } from "./MenuDivider";
import { MenuItem } from "./MenuItem";
import { MenuItemBoolean } from "./MenuItemBoolean";
import { MenuItemEnum } from "./MenuItemEnum";
import { MenuItemWidgets } from "./MenuItemWidgets";
import { getMenuItemList } from "./getMenuItemList";
import { keysToHideByMenuItemType } from "../mappings";
import { setupActionCallback } from "../util";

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
 * @param {Boolean} options.actionButtonVisible   Whether the action button is visible.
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
    // Holds the menu levels
    const levels = [0];

    /**
     * Create list of items in hierarchy from flat list
     *
     * @param  {Array} _items Flat list of items to parse
     * @param  {Array} list   Optional. List to add items to.
     * @return {Array}        Items in hierarchy
     */
    const createHierarchyFromFlatList = (_items, list) => {
        list = list || [];

        // Iterate over list up to a submenu end
        _items.every((item, index) => {
            // Skip item if it was part of a submenu
            if (levels[levels.length - 1]) {
                levels[levels.length - 1]--;
                return true;
            }

            // Indicate number of items to skip in previous levels
            if (levels.length > 1) {
                levels.every((i, ix, j) => {
                    if (ix < j.length - 1) {
                        levels[ix] = i + 1;
                        return true;
                    } else {
                        return false;
                    }
                });
            }

            // Start new submenu in the list
            if ("submenu" === item.itemType) {
                levels.push(0);
                list.push({ ...item, list: createHierarchyFromFlatList(_items.slice(index + 1)) });

                // End iteration for submenu
            } else if ("submenuEnd" === item.itemType) {
                // Only end submenu when one is started
                if (levels.length > 1) {
                    levels.pop();
                    return false;
                }

                // Add other items (action, actionList, divider) to the list
            } else {
                list.push(item);
            }

            // Always end submenu on the last item
            if (index === _items.length - 1) {
                levels.pop();
            }

            return true;
        });

        return list;
    };

    /**
     * Create menu item elements from a list of items in hierarchy
     *
     * @param  {Array} list List of items in hierarchy to parse
     * @return {Array}      Menu item elements
     */
    const createMenuItems = (list, parent = {}) =>
        list
            // Remove invisible items
            .filter(item => item.visible?.value)

            // Remove unauthorized actions
            .filter(item => !item.onClick || (item.onClick.isAuthorized && item.onClick.canExecute))

            // Setup elements
            .map(item => {
                // Prepare props
                const props = {
                    ...item,
                    className: item.className?.value || undefined,
                    label: item.label?.value || undefined,
                    subtitle: item.subtitle?.value || undefined,
                    icon: item.icon,
                    buttonStyle: "divider" !== item.itemType ? item.buttonStyle : false,
                    border: item.border,
                    onClick: setupActionCallback(item.onClick),
                    closeOnClick: item.closeOnClick?.value,
                    disabled: item.disabled?.value || undefined,
                    visible: undefined,
                    list: undefined,
                    inheritMenuClassName: undefined
                };

                switch (item.itemType) {
                    // List of menu items
                    case "actionList": {
                        // Prepare menu items from list
                        const listItems = getMenuItemList(props);

                        if (!listItems.length) {
                            return null;
                        }

                        props.items = listItems;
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
                    case "enumeration":
                        // Perhaps do not render component
                        if (props.enumerationAttribute.readOnly) return null;
                        break;

                    // Submenu, require visible items
                    case "submenu": {
                        // Extend item properties
                        props.submenuClassName = item.submenuClassName?.value || undefined;
                        if (item.inheritMenuClassName?.value) {
                            props.menuClassName = parent.menuClassName;
                        }

                        const children = createMenuItems(item.list, props);

                        if (!children.length) return null;

                        props.children = children;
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
            .map(props => _.omit(props, keysToHideByMenuItemType[props.itemType]))

            // Remove certain dividers
            .filter((props, index, arr) => {
                if ("divider" === props.itemType) {
                    // Leading divider without label
                    if (0 === index && !props.label?.value) return false;
                    // Trailing divider
                    if (arr.length - 1 === index) return false;
                    // Subsequent divider
                    if (0 !== index && "divider" === arr[index - 1].itemType) return false;
                }

                return true;
            })

            // Setup elements
            .map(props => {
                const itemType = props.itemType;
                const key = uuid();

                // Remove for component render
                delete props.itemType;

                switch (itemType) {
                    // List of menu items
                    case "actionList": {
                        // Explicit key attribution to satisfy linter react/jsx-key
                        return (
                            <Fragment key={key}>
                                {props.items.map(itemProps => {
                                    const itemKey = itemProps.key;

                                    // Remove unintended attributes
                                    delete itemProps.key;

                                    return <MenuItem key={itemKey} {...itemProps} />;
                                })}
                            </Fragment>
                        );
                    }

                    // Add boolean menu item
                    case "boolean":
                        return <MenuItemBoolean key={key} {...props} />;

                    // Add divider item
                    case "divider":
                        return <MenuDivider key={key} {...props} />;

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
            });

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
            actionButtonVisible={actionButtonVisible}
            hideDropdownWhenEmpty={hideDropdownWhenEmpty}
            tabIndex={tabIndex || 0}
            style={style}
        >
            {createMenuItems(createHierarchyFromFlatList(items), {
                menuClassName: menuClassName
            })}
        </Menu>
    );
}
