import { hidePropertiesIn, hideNestedPropertiesIn } from "@mendix/pluggable-widgets-tools";
import { keysToHideByMenuItemType } from "./util/mappings";
import { getTriggerKind, isMenuButtonCaptionless, isSplitKind, TriggerKind } from "./util/trigger-kind";

// Define captions of menu item types, matching the type names in Studio Pro
const menuItemTypeCaptions = {
    action: "Action",
    boolean: "Boolean",
    actionList: "Data source",
    divider: "Divider",
    enumeration: "Enumeration",
    submenu: "Submenu",
    widgets: "Widgets"
};

// Define structure preview colors per button style, based on the Atlas UI defaults
const buttonStyleColors = {
    light: {
        default: { backgroundColor: "#f5f5f5", fontColor: "#333333" },
        inverse: { backgroundColor: "#222222", fontColor: "#ffffff" },
        primary: { backgroundColor: "#0595db", fontColor: "#ffffff" },
        info: { backgroundColor: "#48b0f7", fontColor: "#ffffff" },
        success: { backgroundColor: "#76ca02", fontColor: "#ffffff" },
        warning: { backgroundColor: "#f99d1d", fontColor: "#ffffff" },
        danger: { backgroundColor: "#ea202d", fontColor: "#ffffff" }
    },
    dark: {
        default: { backgroundColor: "#646464", fontColor: "#ffffff" },
        inverse: { backgroundColor: "#dedede", fontColor: "#252525" },
        primary: { backgroundColor: "#3a65e5", fontColor: "#ffffff" },
        info: { backgroundColor: "#579bf9", fontColor: "#ffffff" },
        success: { backgroundColor: "#5bdb5b", fontColor: "#ffffff" },
        warning: { backgroundColor: "#f69558", fontColor: "#ffffff" },
        danger: { backgroundColor: "#f25c5c", fontColor: "#ffffff" }
    }
};

/**
 * Control visibility of properties in Studio Pro
 *
 * @param {Object}     values
 * @param {Properties} defaultProperties
 * @param {String}     target
 * @return {Properties} Widget properties
 */
export function getProperties(values, defaultProperties, target) {
    // Conditional event properties
    if (!values.onClick) {
        hidePropertiesIn(defaultProperties, values, ["actionButtonStyle", "actionButtonBorder", "actionButtonVisible"]);
    }

    // Exclude fields for button mode
    if ("button" === values.renderMode) {
        hidePropertiesIn(defaultProperties, values, ["customTrigger", "customTriggerLabel"]);
    }

    // Exclude fields for link mode. Links cannot do actions AND menus
    if ("link" === values.renderMode) {
        hidePropertiesIn(defaultProperties, values, [
            "buttonStyle",
            "border",
            "actionButtonStyle",
            "actionButtonBorder",
            "actionButtonVisible",
            "customTrigger",
            "customTriggerLabel"
        ]);

        if ("click" === values.openOn) {
            hidePropertiesIn(defaultProperties, values, ["onClick"]);
        }
    }

    // Exclude fields for custom mode. Custom triggers cannot have captions or do actions
    if ("custom" === values.renderMode) {
        hidePropertiesIn(defaultProperties, values, [
            "label",
            "icon",
            "menuButtonLabel",
            "buttonStyle",
            "border",
            "actionButtonStyle",
            "actionButtonBorder",
            "actionButtonVisible",
            "onClick",
            "dropdownIcon"
        ]);
    }

    // Walk menu items
    values.items.forEach((item, index) => {
        // Conditional properties
        hideNestedPropertiesIn(defaultProperties, values, "items", index, [...keysToHideByMenuItemType[item.itemType]]);
    });

    return defaultProperties;
}

/**
 * Return the kind of trigger element for the configured menu
 *
 * Expressions cannot be evaluated in Studio Pro, so the menu is assumed to have items
 * and the action button is only hidden when it is never visible.
 *
 * @param  {Object} values Widget property values.
 * @return {String} Trigger kind. One of the values of {@link TriggerKind}.
 */
function getConfiguredTriggerKind(values) {
    return getTriggerKind({
        isNested: false,
        renderMode: values.renderMode,
        hasOnClick: !!values.onClick,
        hasItems: true,
        hideDropdownWhenEmpty: "no",
        actionButtonVisible: "false" !== values.actionButtonVisible?.trim()
    });
}

/**
 * Return the configuration problems to show in Studio Pro
 *
 * Required properties are already checked by Studio Pro. This reports menu
 * structures that are valid but do not render as intended.
 *
 * @since 1.13.0
 *
 * @param  {Object} values Widget property values.
 * @return {Array}  Problems
 */
export function check(values) {
    const problems = [];

    // Holds the open submenus, the innermost being last
    const submenus = [];

    /**
     * Add a warning for a property of a menu item
     *
     * @param  {Number} index    Index of the menu item.
     * @param  {String} property Property key of the menu item.
     * @param  {String} message  Warning message.
     * @return {Void}
     */
    const warn = (index, property, message) => {
        // Nested property paths use a 1-based index
        problems.push({ property: `items/${index + 1}/${property}`, severity: "warning", message });
    };

    values.items.forEach((item, index) => {
        // Count the item as content of the open submenu
        if (submenus.length && "submenuEnd" !== item.itemType) {
            submenus[submenus.length - 1].itemCount++;
        }

        switch (item.itemType) {
            case "submenu":
                submenus.push({ index, itemCount: 0 });
                break;

            case "submenuEnd": {
                const submenu = submenus.pop();

                if (!submenu) {
                    warn(index, "itemType", "This Submenu end has no Submenu to end and is ignored.");
                } else if (!submenu.itemCount) {
                    warn(submenu.index, "itemType", "This Submenu has no menu items and is not shown.");
                }
                break;
            }

            // Other items do not change the submenu structure
            default:
                break;
        }

        // Require a caption or an icon for items that render as a button
        if (["action", "boolean", "submenu"].includes(item.itemType) && !item.label && !item.icon) {
            warn(index, "label", `This ${menuItemTypeCaptions[item.itemType]} menu item has no caption or icon.`);
        }
        if ("actionList" === item.itemType && !item.actionListLabel && !item.icon) {
            warn(index, "actionListLabel", "This Data source menu item has no caption or icon.");
        }

        // Widgets items use their caption as accessible name and for typeahead
        if ("widgets" === item.itemType && !item.label) {
            warn(
                index,
                "label",
                "This Widgets menu item has no caption. Screen readers announce the caption as the menu item's name."
            );
        }
    });

    // Require an accessible label for a menu button without caption
    if (isMenuButtonCaptionless(getConfiguredTriggerKind(values), !!values.label) && !values.menuButtonLabel) {
        problems.push({
            property: "menuButtonLabel",
            severity: "warning",
            message:
                "The menu button shows no caption. Set an Accessible label so screen readers can announce the menu button."
        });
    }

    // Submenus that are not explicitly ended close at the end of the list
    submenus.forEach(submenu => {
        warn(
            submenu.index,
            "itemType",
            "This Submenu is not ended with a Submenu end item, so all menu items after it are part of this submenu."
        );

        if (!submenu.itemCount) {
            warn(submenu.index, "itemType", "This Submenu has no menu items and is not shown.");
        }
    });

    return problems;
}

/**
 * Return the widget appearance definition
 *
 * Shows the menu trigger and the list of menu items in structure mode.
 *
 * @since 1.13.0
 *
 * @param  {Object}  values     Widget property values.
 * @param  {Boolean} isDarkMode Whether Studio Pro uses the dark theme.
 * @param  {Array}   version    Studio Pro version.
 * @return {Object}  Preview definition
 */
export function getPreview(values, isDarkMode, version) {
    // Colors for secondary text and links
    const mutedColor = isDarkMode ? "#A6A6A6" : "#6C717C";
    const linkColor = isDarkMode ? "#579BF9" : "#264AE5";

    return {
        type: "Container",
        children: [getTriggerPreview(values, isDarkMode, linkColor), getMenuItemsPreview(values.items, mutedColor)]
    };
}

/**
 * Return the structure preview of the menu trigger
 *
 * @param  {Object}  values     Widget property values.
 * @param  {Boolean} isDarkMode Whether Studio Pro uses the dark theme.
 * @param  {String}  linkColor  Font color for links.
 * @return {Object}  Preview definition
 */
function getTriggerPreview(values, isDarkMode, linkColor) {
    const kind = getConfiguredTriggerKind(values);

    // Drop zone for custom trigger widgets. DropZone has no borders property, so the border comes from a container.
    if (TriggerKind.CUSTOM === kind) {
        return {
            type: "Container",
            borders: true,
            children: [{ type: "DropZone", property: values.customTrigger, placeholder: "Menu trigger" }]
        };
    }

    const caption = values.label || "[No caption]";

    if (TriggerKind.LINK === kind) {
        return { type: "Text", content: `${caption} \u25BE`, fontColor: linkColor };
    }

    // Single menu button
    if (!isSplitKind(kind)) {
        return {
            type: "RowLayout",
            columnSize: "grow",
            children: [getButtonPreview(`${caption} \u25BE`, values.buttonStyle, isDarkMode)]
        };
    }

    // Separate action button and dropdown button for split triggers, either of which may be hidden
    return {
        type: "RowLayout",
        columnSize: "grow",
        children: [
            TriggerKind.SPLIT_MENU_ONLY !== kind && getButtonPreview(caption, values.actionButtonStyle, isDarkMode),
            TriggerKind.SPLIT_ACTION_ONLY !== kind && {
                ...getButtonPreview("\u25BE", values.buttonStyle, isDarkMode),
                grow: 0
            }
        ].filter(Boolean)
    };
}

/**
 * Return the structure preview of a button
 *
 * @param  {String}  content     Button text.
 * @param  {String}  buttonStyle Button style attribute.
 * @param  {Boolean} isDarkMode  Whether Studio Pro uses the dark theme.
 * @return {Object}  Preview definition
 */
function getButtonPreview(content, buttonStyle, isDarkMode) {
    // Default buttons follow the Studio Pro theme
    const theme = isDarkMode ? "dark" : "light";
    const { backgroundColor, fontColor } = buttonStyleColors[theme][buttonStyle] || buttonStyleColors[theme].default;

    return {
        type: "Container",
        backgroundColor,
        borderRadius: 2,
        children: [
            {
                type: "Container",
                padding: 8,
                children: [{ type: "Text", content, fontColor }]
            }
        ]
    };
}

/**
 * Return the structure preview of the menu items
 *
 * Submenu items are indented by their depth. Each item can be selected to edit it.
 *
 * @param  {Array}  items      Menu items property values.
 * @param  {String} mutedColor Font color for secondary text.
 * @return {Object} Preview definition
 */
function getMenuItemsPreview(items, mutedColor) {
    const rows = [];
    let depth = 0;

    items.forEach(item => {
        // Submenu ends only close the current submenu
        if ("submenuEnd" === item.itemType) {
            depth = Math.max(0, depth - 1);
            return;
        }

        rows.push({ type: "Selectable", object: item, child: getMenuItemPreview(item, depth, mutedColor) });

        if ("submenu" === item.itemType) {
            depth++;
        }
    });

    return {
        type: "Container",
        borders: true,
        padding: 4,
        children: rows.length ? rows : [{ type: "Text", content: "No menu items", fontColor: mutedColor }]
    };
}

/**
 * Return the structure preview of a single menu item
 *
 * @param  {Object} item       Menu item property values.
 * @param  {Number} depth      Submenu depth of the item.
 * @param  {String} mutedColor Font color for secondary text.
 * @return {Object} Preview definition
 */
function getMenuItemPreview(item, depth, mutedColor) {
    // Indent with em spaces, which are not collapsed
    const indent = "\u2003".repeat(depth);
    const typeCaption = { type: "Text", content: menuItemTypeCaptions[item.itemType] || "", fontColor: mutedColor };

    // Drop zone for widget content
    if ("widgets" === item.itemType) {
        return {
            type: "Container",
            children: [
                // Empty container fills the leftover space, which right-aligns the type caption
                {
                    type: "RowLayout",
                    padding: 4,
                    columnSize: "grow",
                    children: [
                        { type: "Container", children: [] },
                        { ...typeCaption, grow: 0 }
                    ]
                },
                { type: "DropZone", property: item.itemContent, placeholder: "Menu item widgets" }
            ]
        };
    }

    let caption;

    switch (item.itemType) {
        case "actionList":
            caption = item.actionListLabel || "[No caption]";
            break;
        case "enumeration":
            caption = item.enumerationAttribute || "[No attribute]";
            break;
        case "divider":
            caption = item.label ? `\u2500\u2500 ${item.label} \u2500\u2500` : "\u2500\u2500\u2500\u2500\u2500\u2500";
            break;
        case "submenu":
            caption = `${item.label || "[No caption]"} \u203A`;
            break;
        default:
            caption = item.label || "[No caption]";
    }

    const typeChild = { ...typeCaption, grow: 0 };

    const row = {
        type: "RowLayout",
        columnSize: "grow",
        padding: 4
    };

    // Show the data source header above data source items
    if ("actionList" === item.itemType) {
        row.children = [{ type: "Text", content: caption }];

        return {
            type: "Container",
            children: [
                // Empty container fills the leftover space, which right-aligns the type caption
                {
                    type: "RowLayout",
                    padding: 4,
                    columnSize: "grow",
                    children: [{ type: "Container", children: [] }, typeChild]
                },
                // Use whitespace text to indent the datasource in sublevel
                {
                    type: "RowLayout",
                    padding: 4,
                    columnSize: "grow",
                    children: [
                        ...(indent.length ? [{ type: "Text", content: indent, grow: 0 }] : []),
                        { type: "Datasource", property: item.actionListDatasource || null, child: row }
                    ]
                }
            ]
        };

        // Include type caption for other types
    } else {
        row.children = [
            // Caption fills the leftover space, which right-aligns the type caption
            { type: "Text", content: `${indent}${caption}` },
            typeChild
        ];
    }

    return row;
}

/**
 * Return the custom widget caption
 *
 * @param {Object} values
 * @param {String} platform
 * @return {String} Custom caption
 */
export function getCustomCaption(values, platform) {
    return "Actions Dropdown Menu";
}
