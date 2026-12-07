import { createElement, forwardRef, Fragment } from "react";
import classNames from "classnames";
import { ButtonGroup } from "./ButtonGroup";
import { Caption } from "./Caption";
import { Icon } from "./Icon";
import { MenuButton } from "./MenuButton";
import { MenuCustomTrigger } from "./MenuCustomTrigger";
import { TriggerKind } from "../util/trigger-kind";

/**
 * TriggerElement element
 *
 * Renders the element that opens the menu, based on the trigger kind. All Floating UI
 * related props are prepared by the menu and passed in through the ref and `triggerProps`.
 *
 * Wrapped in `forwardRef()` for accepting external refs. The ref is attached to the
 * menu's reference element.
 *
 * @since 1.13.0
 *
 * @param {String}  options.kind              Trigger kind. One of the values of {@link TriggerKind}.
 * @param {Object}  options.triggerProps      Reference props from Floating UI.
 * @param {String}  options.className         Element class name.
 * @param {Object}  options.style             Mendix widget element styles.
 * @param {Object}  options.customTrigger     Menu custom trigger content.
 * @param {Object}  options.icon              Menu icon attribute. See {@link https://docs.mendix.com/apidocs-mxsdk/apidocs/pluggable-widgets-client-apis/#icon-value}.
 * @param {String}  options.label             Menu label attribute.
 * @param {String}  options.subtitle          Menu subtitle attribute.
 * @param {Object}  options.dropdownIcon      Menu dropdown icon attribute. See {@link https://docs.mendix.com/apidocs-mxsdk/apidocs/pluggable-widgets-client-apis/#icon-value}.
 * @param {Boolean} options.showDropdownIcon  Whether to show the dropdown icon.
 * @param {Boolean} options.isOpen            Whether the menu is open.
 * @param {Boolean} options.hasFocusInside    Whether the menu has focus.
 * @param {Object}  options.menuButtonProps   Presentational props for the menu button.
 * @param {Object}  options.actionButtonProps Props for the action button of a split trigger.
 */
export const TriggerElement = forwardRef(
    (
        {
            kind,
            triggerProps,
            className,
            style,
            customTrigger,
            icon,
            label,
            subtitle,
            dropdownIcon,
            showDropdownIcon,
            isOpen,
            hasFocusInside,
            menuButtonProps,
            actionButtonProps
        },
        forwardedRef
    ) => {
        // Dropdown icon, defaulting to a caret
        const dropdownIconElement = showDropdownIcon && (
            <Fragment>
                <Icon className="menu-item-open" icon={dropdownIcon} />
                {!dropdownIcon && <span aria-hidden className="menu-item-open caret"></span>}
            </Fragment>
        );

        // Menu caption with optional icon and subtitle
        const captionElement = (icon || label || subtitle) && (
            <div className={TriggerKind.SUBMENU === kind ? "submenu-label" : "root-label"}>
                <Icon className="menu-item-icon" icon={icon} />
                <Caption label={label} subtitle={subtitle} />
            </div>
        );

        // Dropdown button of a split trigger, showing only the dropdown icon
        const dropdownButtonElement = (
            <MenuButton
                ref={forwardedRef}
                isOpen={isOpen}
                hasFocusInside={hasFocusInside}
                {...menuButtonProps}
                {...triggerProps}
            >
                {dropdownIconElement}
            </MenuButton>
        );

        switch (kind) {
            // Render nothing for empty menus
            case TriggerKind.NONE:
                return null;

            // Render custom widget content
            case TriggerKind.CUSTOM:
                return (
                    <MenuCustomTrigger
                        ref={forwardedRef}
                        className={className}
                        isOpen={isOpen}
                        hasFocusInside={hasFocusInside}
                        {...triggerProps}
                    >
                        {customTrigger}
                    </MenuCustomTrigger>
                );

            // Render an action button combined with a dropdown button
            case TriggerKind.SPLIT:
                return (
                    <ButtonGroup className={className} style={style}>
                        <ActionButton {...actionButtonProps} />
                        {dropdownButtonElement}
                    </ButtonGroup>
                );

            // Render only the action button of a split trigger
            case TriggerKind.SPLIT_ACTION_ONLY:
                return <ActionButton className={className} style={style} {...actionButtonProps} />;

            // Render only the dropdown button of a split trigger
            case TriggerKind.SPLIT_MENU_ONLY:
                return dropdownButtonElement;

            // Render a single button or link. Also for submenu items.
            case TriggerKind.BUTTON:
            case TriggerKind.LINK:
            case TriggerKind.SUBMENU:
            default:
                return (
                    <MenuButton
                        ref={forwardedRef}
                        isOpen={isOpen}
                        hasFocusInside={hasFocusInside}
                        {...menuButtonProps}
                        {...triggerProps}
                    >
                        {captionElement}
                        {dropdownIconElement}
                    </MenuButton>
                );
        }
    }
);

/**
 * ActionButton element
 *
 * The action part of a split trigger.
 *
 * @since 1.13.0
 *
 * @param {String}  options.className   Element class name.
 * @param {Object}  options.icon        Action button icon attribute. See {@link https://docs.mendix.com/apidocs-mxsdk/apidocs/pluggable-widgets-client-apis/#icon-value}.
 * @param {String}  options.label       Action button label attribute.
 * @param {String}  options.buttonStyle Action button style attribute.
 * @param {Boolean} options.border      Whether the action button has a border.
 * @param {Number}  options.tabIndex    Element tabindex.
 * @param {Boolean} options.disabled    Whether the action button is disabled.
 */
function ActionButton({ className, icon, label, buttonStyle, border, tabIndex, disabled, ...props }) {
    // Disabled buttons use aria-disabled instead of the disabled attribute, so they keep
    // focus when they become disabled, like while their action is executing.
    return (
        <button
            type="button"
            className={classNames(
                "btn mx-button action-button",
                className,
                { "btn-bordered": border },
                `btn-${buttonStyle}`,
                // Button class for disabled styling without the disabled attribute
                { disabled }
            )}
            tabIndex={tabIndex}
            {...props}
            onClick={event => {
                // Ignore clicks on a disabled button
                if (disabled) return;

                props.onClick?.(event);
            }}
            aria-disabled={disabled || undefined}
        >
            {(icon || label) && (
                <div className="root-label">
                    <Icon className="menu-item-icon" icon={icon} />
                    <Caption label={label} />
                </div>
            )}
        </button>
    );
}
