import { createElement } from "react";
import { DropdownMenu } from "./components/DropdownMenu";
import styles from "./ui/ActionsDropdownMenu.scss";

/**
 * Return a preview icon in the shape of a runtime icon value
 *
 * @param  {Object} icon Preview icon, or undefined when not set.
 * @return {Object}      Icon value, or undefined when not set.
 */
const toIconValue = icon => (icon ? { value: icon } : undefined);

/**
 * Return a preview action in the shape of a runtime action value
 *
 * The action is authorized and available, so the split button is shown enabled,
 * but executing it does nothing.
 *
 * @param  {Object} action Preview action, or null when not set.
 * @return {Object}        Action value, or undefined when not set.
 */
const toActionValue = action =>
    action ? { isAuthorized: true, canExecute: true, isExecuting: false, execute: () => {} } : undefined;

/**
 * Widget preview element
 *
 * Renders the menu trigger in design mode. Preview props hold the configured values
 * instead of runtime values, so they are converted before rendering. The menu itself
 * cannot be opened in design mode, so the menu items are not rendered and the trigger
 * is always shown. The action is never executed, as it has no runtime state.
 *
 * Studio Pro passes its own `renderMode` prop ("design" or "xray"), which replaces
 * the widget's render mode property. The trigger is therefore always shown as a
 * button, or as a split button when an action is set. The structure mode preview
 * in the editor config does show the configured render mode.
 *
 * @since 1.0.0
 *
 * @param {String}  options.class               Mendix widget class name.
 * @param {Object}  options.styleObject         Mendix widget element styles.
 * @param {String}  options.label               Menu caption text.
 * @param {Object}  options.icon                Menu icon. See {@link https://docs.mendix.com/apidocs-mxsdk/apidocs/pluggable-widgets-client-apis/#icon-value}.
 * @param {Object}  options.dropdownIcon       Menu dropdown icon. See {@link https://docs.mendix.com/apidocs-mxsdk/apidocs/pluggable-widgets-client-apis/#icon-value}.
 * @param {String}  options.buttonStyle         Menu button style attribute.
 * @param {Boolean} options.border              Whether the menu button has a border.
 * @param {String}  options.openOn              Menu interaction attribute.
 * @param {String}  options.position            Menu position attribute.
 * @param {String}  options.alignment           Menu alignment attribute.
 * @param {Object}  options.onClick             Menu onClick action, or null when not set.
 * @param {String}  options.actionButtonStyle   Menu action button style attribute.
 * @param {Boolean} options.actionButtonBorder  Whether the action button has a border.
 * @param {String}  options.actionButtonVisible Expression for whether the action button is visible.
 */
export function preview({
    class: className,
    styleObject,
    label,
    icon,
    dropdownIcon,
    buttonStyle,
    border,
    openOn,
    position,
    alignment,
    onClick,
    actionButtonStyle,
    actionButtonBorder,
    actionButtonVisible
}) {
    // Expressions cannot be evaluated, so only hide the action button when it is never visible
    const isActionButtonVisible = "false" !== actionButtonVisible?.trim();

    return (
        <DropdownMenu
            className={className}
            style={styleObject}
            items={[]}
            label={label}
            icon={toIconValue(icon)}
            renderMode="button"
            dropdownIcon={toIconValue(dropdownIcon)}
            buttonStyle={buttonStyle}
            border={border}
            interaction={openOn}
            position={position}
            alignment={alignment}
            onClick={toActionValue(onClick)}
            actionButtonStyle={actionButtonStyle}
            actionButtonBorder={actionButtonBorder}
            actionButtonVisible={{ value: isActionButtonVisible }}
            hideDropdownWhenEmpty="no"
        />
    );
}

/**
 * Return the widget preview styles
 *
 * @since 1.0.0
 *
 * @return {String} CSS styles
 */
export function getPreviewCss() {
    return styles;
}
