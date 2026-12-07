import { createElement } from "react";
import { DropdownMenu } from "./components/DropdownMenu";
import "./ui/ActionsDropdownMenu.scss";

/**
 * ActionsDropdownMenu element
 *
 * @since 1.0.0
 *
 * @param {String}  options.class                 Mendix widget class name.
 * @param {Array}   options.items                 Menu items attribute.
 * @param {String}  options.label                 Menu caption attribute.
 * @param {String}  options.icon                  Menu action icon attribute. See {@link https://docs.mendix.com/apidocs-mxsdk/apidocs/pluggable-widgets-client-apis/#icon-value}.
 * @param {Object}  options.menuButtonLabel       Menu button accessible label attribute.
 * @param {String}  options.renderMode           Menu render mode attribute.
 * @param {String}  options.customTrigger         Menu custom trigger element(s).
 * @param {Object}  options.customTriggerLabel    Menu custom trigger accessible label attribute.
 * @param {String}  options.dropdownIcon          Menu dropdown icon attribute. See {@link https://docs.mendix.com/apidocs-mxsdk/apidocs/pluggable-widgets-client-apis/#icon-value}.
 * @param {Object}  options.menuClassName         Menu class name attribute.
 * @param {String}  options.buttonStyle           Menu button style attribute.
 * @param {Boolean} options.border                Whether the menu button has a border.
 * @param {String}  options.openOn                Menu interaction attribute.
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
export function ActionsDropdownMenu({
    class: className,
    items,
    label,
    icon,
    menuButtonLabel,
    renderMode,
    customTrigger,
    customTriggerLabel,
    dropdownIcon,
    menuClassName,
    buttonStyle,
    border,
    openOn,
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
    return (
        <DropdownMenu
            className={className}
            items={items}
            label={label?.value}
            icon={icon}
            menuButtonLabel={menuButtonLabel?.value}
            renderMode={renderMode}
            customTrigger={customTrigger}
            customTriggerLabel={customTriggerLabel?.value}
            dropdownIcon={dropdownIcon}
            menuClassName={menuClassName?.value}
            buttonStyle={buttonStyle}
            border={border}
            interaction={openOn}
            position={position}
            alignment={alignment}
            onClick={onClick}
            actionButtonStyle={actionButtonStyle}
            actionButtonBorder={actionButtonBorder}
            actionButtonVisible={actionButtonVisible}
            hideDropdownWhenEmpty={hideDropdownWhenEmpty}
            tabIndex={tabIndex}
            style={style}
        />
    );
}
