// Define boolean specific properties for menu items
const booleanMenuItemKeys = ["booleanAttribute"];

// Define actionList specific properties for menu items
const actionListMenuItemKeys = [
    "actionListDatasource",
    "actionListLabel",
    "actionListSubtitle",
    "actionListOnClick",
    "actionListCloseOnClick",
    "actionListVisible",
    "actionListDisabled",
    "actionListClassName"
];

// Define enumeration specific properties for menu items
const enumerationMenuItemKeys = ["enumerationAttribute", "enumerationAttributeHideSelected"];

// Define submenu specific properties for menu items
const submenuItemKeys = ["submenuClassName", "inheritMenuClassName"];

// Define divider specific properties for menu items
const dividerItemKeys = ["dividerAlwaysShow"];

// Define widgets specific properties for menu items
const widgetsItemKeys = ["itemContent"];

// Define conditional properties for menu items
export const keysToHideByMenuItemType = {
    action: [
        ...booleanMenuItemKeys,
        ...actionListMenuItemKeys,
        ...enumerationMenuItemKeys,
        ...submenuItemKeys,
        ...widgetsItemKeys,
        ...dividerItemKeys
    ],
    actionList: [
        ...booleanMenuItemKeys,
        ...enumerationMenuItemKeys,
        ...submenuItemKeys,
        ...widgetsItemKeys,
        ...dividerItemKeys,
        "label",
        "subtitle",
        "onClick",
        "closeOnClick",
        "visible",
        "disabled",
        "className"
    ],
    enumeration: [
        ...booleanMenuItemKeys,
        ...actionListMenuItemKeys,
        ...submenuItemKeys,
        ...widgetsItemKeys,
        ...dividerItemKeys,
        "label",
        "subtitle"
    ],
    boolean: [
        ...actionListMenuItemKeys,
        ...enumerationMenuItemKeys,
        ...submenuItemKeys,
        ...widgetsItemKeys,
        ...dividerItemKeys
    ],
    divider: [
        ...booleanMenuItemKeys,
        ...actionListMenuItemKeys,
        ...enumerationMenuItemKeys,
        ...submenuItemKeys,
        ...widgetsItemKeys,
        "subtitle",
        "onClick",
        "closeOnClick",
        "icon",
        "buttonStyle",
        "border",
        "disabled"
    ],
    submenu: [
        ...booleanMenuItemKeys,
        ...actionListMenuItemKeys,
        ...enumerationMenuItemKeys,
        ...widgetsItemKeys,
        ...dividerItemKeys,
        "onClick",
        "closeOnClick",
        "border",
        "disabled"
    ],
    submenuEnd: [
        ...booleanMenuItemKeys,
        ...actionListMenuItemKeys,
        ...enumerationMenuItemKeys,
        ...submenuItemKeys,
        ...widgetsItemKeys,
        ...dividerItemKeys,
        "label",
        "subtitle",
        "onClick",
        "closeOnClick",
        "icon",
        "buttonStyle",
        "border",
        "visible",
        "disabled",
        "className"
    ],
    widgets: [
        ...booleanMenuItemKeys,
        ...actionListMenuItemKeys,
        ...enumerationMenuItemKeys,
        ...submenuItemKeys,
        ...dividerItemKeys,
        "subtitle",
        "onClick",
        "icon",
        "buttonStyle",
        "border",
        "disabled"
    ]
};
