import * as _ from "lodash-es";
import { keysToHideByMenuItemType } from "../util/mappings";
import { setupActionCallback } from "../util/action-callback";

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
     * @param  {Array} list List of datsource objects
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

            // Remove invisible items
            .filter(item => item.visible && item.visible.value)

            // Remove unauthorized actions
            .filter(item => !item.onClick || item.onClick.isAuthorized)

            // Parse calculated attributes
            .map(item => ({
                ...item,
                className: item.className ? item.className.value : undefined,
                label: item.label ? item.label.value : undefined,
                subtitle: item.subtitle ? item.subtitle.value : undefined,
                onClick: setupActionCallback(item.onClick),
                closeOnClick: item.closeOnClick ? item.closeOnClick.value : undefined,

                // Disable by expression, or when the action cannot be executed
                disabled: item.disabled?.value || (item.onClick && !item.onClick.canExecute) || undefined,
                visible: undefined
            }))

            // Remove unintended attributes
            .map(props => _.omitBy(props, _.isNil))

            // Remove unintended attributes by itemType
            .map(props => _.omit(props, keysToHideByMenuItemType.action));

    return createMenuItems(items);
}
