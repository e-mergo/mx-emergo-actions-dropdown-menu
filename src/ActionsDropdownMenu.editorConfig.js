import { hidePropertiesIn, hideNestedPropertiesIn } from "@mendix/pluggable-widgets-tools";
import { keysToHideByMenuItemType } from "./util/mappings";
import { getTriggerKind, TriggerKind } from "./util/trigger-kind";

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
        default: { backgroundColor: "#f5f5f5", fontColor: "#333333", borderColor: "#adadad" },
        inverse: { backgroundColor: "#222222", fontColor: "#ffffff", borderColor: "#909090" },
        primary: { backgroundColor: "#0595db", fontColor: "#ffffff", borderColor: "#82caed" },
        info: { backgroundColor: "#48b0f7", fontColor: "#ffffff", borderColor: "#a3d7fb" },
        success: { backgroundColor: "#76ca02", fontColor: "#ffffff", borderColor: "#bae480" },
        warning: { backgroundColor: "#f99d1d", fontColor: "#ffffff", borderColor: "#fcce8e" },
        danger: { backgroundColor: "#ea202d", fontColor: "#ffffff", borderColor: "#f48f96" }
    },
    dark: {
        default: { backgroundColor: "#646464", fontColor: "#ffffff", borderColor: "#" },
        inverse: { backgroundColor: "#dedede", fontColor: "#252525", borderColor: "#" },
        primary: { backgroundColor: "#3a65e5", fontColor: "#ffffff", borderColor: "#" },
        info: { backgroundColor: "#579bf9", fontColor: "#ffffff", borderColor: "#" },
        success: { backgroundColor: "#5bdb5b", fontColor: "#ffffff", borderColor: "#" },
        warning: { backgroundColor: "#f69558", fontColor: "#ffffff", borderColor: "#" },
        danger: { backgroundColor: "#f25c5c", fontColor: "#ffffff", borderColor: "#" }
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

    // Buttons
    if ("button" === values.renderMode) {
        hidePropertiesIn(defaultProperties, values, ["customTrigger"]);
    }

    // Links cannot do actions AND menus
    if ("link" === values.renderMode) {
        hidePropertiesIn(defaultProperties, values, [
            "buttonStyle",
            "border",
            "actionButtonStyle",
            "actionButtonBorder",
            "actionButtonVisible",
            "customTrigger"
        ]);

        if ("click" === values.openOn) {
            hidePropertiesIn(defaultProperties, values, ["onClick"]);
        }
    }

    // Custom triggers cannot have captions or do actions
    if ("custom" === values.renderMode) {
        hidePropertiesIn(defaultProperties, values, [
            "label",
            "icon",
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
    const kind = getTriggerKind({
        isNested: false,
        renderMode: values.renderMode,
        hasOnClick: !!values.onClick,
        hasItems: true,
        hideDropdownWhenEmpty: "no"
    });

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

    // Separate action button and dropdown button for split triggers
    return {
        type: "RowLayout",
        columnSize: "grow",
        children:
            TriggerKind.SPLIT === kind
                ? [
                      getButtonPreview(caption, values.actionButtonStyle, isDarkMode),
                      { ...getButtonPreview("\u25BE", values.buttonStyle, isDarkMode), grow: 0 }
                  ]
                : [getButtonPreview(`${caption} \u25BE`, values.buttonStyle, isDarkMode)]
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
