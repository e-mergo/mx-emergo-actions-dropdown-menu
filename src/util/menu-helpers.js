import * as _ from "lodash-es";
import classNames from "classnames";
import { keysByMenuItemType, runtimeMenuItemKeys } from "./mappings";
import { isActionUnavailable, setupActionCallback } from "./action-callback";

/**
 * Return whether a menu item is shown
 *
 * A menu item is shown when it is visible and the user is allowed to run both its on click
 * action and its visibility action. The visibility action is only used for checking the
 * module roles of the user and is never executed.
 *
 * @since 1.13.0
 *
 * @param  {Object}  item                  Menu item with Mendix values.
 * @param  {Object}  item.visible          Visibility value.
 * @param  {Object}  item.onClick          On click action, or undefined when there is no action.
 * @param  {Object}  item.visibilityAction Visibility action, or undefined when there is no action.
 * @return {Boolean}                       Whether the menu item is shown
 */
export const isMenuItemShown = ({ visible, onClick, visibilityAction }) =>
    !!visible?.value && [onClick, visibilityAction].every(action => !action || action.isAuthorized);

/**
 * Return the runtime values of the properties that menu items have in common
 *
 * @since 1.13.0
 *
 * @param  {Object} item Menu item with Mendix values.
 * @return {Object}      Parsed property values. The visibility properties are cleared, as they are not DOM attributes.
 */
export const getMenuItemValues = item => ({
    className: item.className?.value,
    label: item.label?.value,
    subtitle: item.subtitle?.value,
    onClick: setupActionCallback(item.onClick),
    closeOnClick: item.closeOnClick?.value,

    // Disable by expression, or when the action cannot be executed or is executing
    disabled: item.disabled?.value || isActionUnavailable(item.onClick) || undefined,
    visible: undefined,
    visibilityAction: undefined
});

/**
 * Remove the properties that do not apply to a menu item
 *
 * Removes empty values and keeps only the properties that belong to the menu item type,
 * plus the properties that are added at runtime.
 *
 * @since 1.13.0
 *
 * @param  {Object} props    Menu item props.
 * @param  {String} itemType Menu item type.
 * @return {Object}          Menu item props without unintended properties
 */
export const cleanMenuItemProps = (props, itemType) =>
    _.pick(_.omitBy(props, _.isNil), [...keysByMenuItemType[itemType], ...runtimeMenuItemKeys]);

/**
 * Return the MenuItemList items
 *
 * @since 1.10.0
 *
 * @param {String}  options.actionListClassName    Menu item class name.
 * @param {Object}  options.actionListDatasource   Datasource for menu items.
 * @param {Object}  options.actionListLabel        Menu item label handler.
 * @param {Object}  options.actionListSubtitle     Menu item subtitle handler.
 * @param {Object}  options.actionListOnClick      Menu item onClick handler.
 * @param {Object}  options.actionListCloseOnClick Menu item closeOnClick handler.
 * @param {Object}  options.icon                   Menu item icon attribute. See {@link https://docs.mendix.com/apidocs-mxsdk/apidocs/pluggable-widgets-client-apis/#icon-value}.
 * @param {String}  options.buttonStyle            Menu item button style attribute.
 * @param {Boolean} options.border                 Whether the menu item has a border.
 * @param {Object}  options.actionListVisible      Menu item visibility handler.
 * @param {Object}  options.actionListDisabled     Menu item disabled handler.
 */
export function getMenuItemList({
    actionListClassName: className,
    actionListDatasource: { items = [] },
    actionListLabel: label,
    actionListSubtitle: subtitle,
    actionListOnClick: onClick,
    actionListCloseOnClick: closeOnClick,
    icon,
    buttonStyle,
    border,
    actionListVisible: visible,
    actionListDisabled: disabled
}) {
    /**
     * Return the dynamic or static value for the data item
     *
     * @param  {Object} handler Value handler
     * @param  {Object} obj     Data item object
     * @return {Mixed}          Dynamic data item value
     */
    const getDynamicDataItemValue = (handler, obj) => {
        if (handler && obj) {
            return handler.get ? handler.get(obj) : handler;
        }

        return undefined;
    };

    /**
     * Create menu item elements from a list of datasource objects
     *
     * @param  {Array} list List of data source objects
     * @return {Array}      Menu item elements
     */
    const createMenuItems = list =>
        list
            // Setup item properties with calculated attributes
            .map(item => ({
                key: item.id,
                className: getDynamicDataItemValue(className, item),
                label: getDynamicDataItemValue(label, item),
                subtitle: getDynamicDataItemValue(subtitle, item),
                icon,
                buttonStyle,
                border,
                onClick: getDynamicDataItemValue(onClick, item),
                closeOnClick: getDynamicDataItemValue(closeOnClick, item),
                visible: getDynamicDataItemValue(visible, item),
                disabled: getDynamicDataItemValue(disabled, item)
            }))

            // Remove invisible items and unauthorized actions
            .filter(isMenuItemShown)

            // Parse calculated attributes
            .map(item => cleanMenuItemProps({ ...item, ...getMenuItemValues(item) }, "action"));

    return createMenuItems(items);
}

/**
 * Return the enumeration keys to show as menu items
 *
 * @since 1.13.0
 *
 * @param  {Object}  attr         Enumeration attribute.
 * @param  {Boolean} hideSelected Whether to hide the selected enumeration key.
 * @return {Array}                Enumeration keys
 */
export function getEnumerationOptions(attr, hideSelected) {
    return (attr.universe || []).filter(enumKey => !hideSelected || attr.value !== enumKey);
}

/**
 * Create a list of menu items in hierarchy from a flat list
 *
 * Items following a submenu item are nested in that submenu until a matching
 * submenu end item. Submenus that are not explicitly ended close at the end of the
 * list. Submenu end items without an open submenu are ignored.
 *
 * Each item receives a `key` with its index in the flat list, which is stable
 * across renders and unique within the hierarchy.
 *
 * @since 1.13.0
 *
 * @param  {Array} items Flat list of menu items.
 * @return {Array}       Menu items in hierarchy. Submenu items hold their children in `list`.
 */
export function createHierarchy(items) {
    const root = { list: [] };

    // Holds the open submenus, the innermost being last
    const stack = [root];

    items.forEach((item, index) => {
        const current = stack[stack.length - 1];

        if ("submenu" === item.itemType) {
            const submenu = { ...item, key: index, list: [] };
            current.list.push(submenu);
            stack.push(submenu);
        } else if ("submenuEnd" === item.itemType) {
            // Only end submenu when one is started
            if (stack.length > 1) {
                stack.pop();
            }
        } else {
            current.list.push({ ...item, key: index });
        }
    });

    return root.list;
}

/**
 * Remove dividers that do not separate menu items
 *
 * Removes a leading divider without a label, a divider that is directly followed by
 * another divider, and a trailing divider. Of subsequent dividers only the last one
 * is kept. Each divider is compared with the items that are kept, so removing one
 * divider cannot leave another one in place.
 *
 * Dividers with `dividerAlwaysShow` are never removed. A divider that directly
 * follows such a divider is removed instead, unless it is always shown as well.
 *
 * @since 1.13.0
 *
 * @param  {Array} items List of menu item props, with a string `label`.
 * @return {Array}       Menu item props without redundant dividers
 */
export function removeRedundantDividers(items) {
    const result = [];

    items.forEach(item => {
        if ("divider" === item.itemType) {
            const previous = result[result.length - 1];

            if (previous && "divider" === previous.itemType) {
                // Subsequent divider after a divider that is always shown
                if (previous.dividerAlwaysShow && !item.dividerAlwaysShow) {
                    return;
                }

                // Subsequent divider replaces the divider before it
                if (!previous.dividerAlwaysShow) {
                    result.pop();
                }
            }

            // Leading divider without label
            if (!result.length && !item.label && !item.dividerAlwaysShow) {
                return;
            }
        }

        result.push(item);
    });

    // Trailing divider. Subsequent dividers are already removed, so there is at most one to remove.
    const last = result[result.length - 1];
    if (last && "divider" === last.itemType && !last.dividerAlwaysShow) {
        result.pop();
    }

    return result;
}

/**
 * Return the props of the menu items to render from a list of items in hierarchy
 *
 * Reads the Mendix values and removes the items that are not shown: invisible items,
 * items with an action the user is not allowed to run, read-only attributes, submenus
 * and lists without items, and redundant dividers.
 *
 * @since 1.14.0
 *
 * @param  {Array}  list                    Menu items in hierarchy, see {@link createHierarchy}.
 * @param  {Object} parent                  Optional. Props of the parent menu.
 * @param  {String} parent.menuClassName    Menu class name of the parent menu.
 * @param  {String} parent.submenuClassName Submenu class name of the parent menu, when it is a submenu.
 * @return {Array}                          Menu item props. Submenus and data source items hold their menu items in `items`.
 */
export function prepareMenuItems(list, parent = {}) {
    const menuItems = list
        // Remove invisible items and unauthorized actions
        .filter(isMenuItemShown)

        // Setup item properties
        .map(item => {
            const props = {
                ...item,
                ...getMenuItemValues(item),
                dividerAlwaysShow: item.dividerAlwaysShow?.value,
                list: undefined,
                inheritMenuClassName: undefined
            };

            switch (item.itemType) {
                // List of menu items, require items to show
                case "actionList":
                    props.items = getMenuItemList(props);

                    if (!props.items.length) return null;
                    break;

                // Boolean menu item, require an editable attribute
                case "boolean":
                    if (props.booleanAttribute.readOnly) return null;
                    break;

                // Menu items from enumeration, require an editable attribute and options to show
                case "enumeration":
                    if (
                        props.enumerationAttribute.readOnly ||
                        !getEnumerationOptions(props.enumerationAttribute, props.enumerationAttributeHideSelected)
                            .length
                    ) {
                        return null;
                    }
                    break;

                // Submenu, require visible items
                case "submenu":
                    props.submenuClassName = item.submenuClassName?.value || undefined;

                    // Inherit all classes of the parent's menu: its inherited menu class and its own submenu class
                    if (item.inheritMenuClassName?.value) {
                        props.menuClassName = classNames(parent.menuClassName, parent.submenuClassName) || undefined;
                    }

                    props.items = prepareMenuItems(item.list, props);

                    if (!props.items.length) return null;
                    break;

                // Other items have no additional properties
                default:
                    break;
            }

            return props;
        })

        // Remove nulls
        .filter(Boolean)

        // Remove unintended attributes
        .map(props => cleanMenuItemProps(props, props.itemType));

    return removeRedundantDividers(menuItems);
}
