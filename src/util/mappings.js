// Define properties that most menu item types have in common
const commonKeys = ["itemType", "visible", "visibilityAction", "className"];

// Define caption properties for menu items
const captionKeys = ["label", "subtitle"];

// Define button appearance properties for menu items
const buttonKeys = ["icon", "buttonStyle", "border"];

// Define on click properties for menu items
const actionKeys = ["onClick", "closeOnClick", "disabled"];

// Define the properties that apply to each menu item type
export const keysByMenuItemType = {
    action: [...commonKeys, ...captionKeys, ...buttonKeys, ...actionKeys],
    actionList: [
        "itemType",
        ...buttonKeys,
        "actionListDatasource",
        "actionListLabel",
        "actionListSubtitle",
        "actionListOnClick",
        "actionListCloseOnClick",
        "actionListVisible",
        "visibilityAction",
        "actionListDisabled",
        "actionListClassName"
    ],
    boolean: [...commonKeys, ...captionKeys, ...buttonKeys, ...actionKeys, "booleanAttribute"],
    divider: [...commonKeys, "label", "dividerAlwaysShow"],
    enumeration: [
        ...commonKeys,
        ...buttonKeys,
        ...actionKeys,
        "enumerationAttribute",
        "enumerationAttributeHideSelected"
    ],
    submenu: [
        ...commonKeys,
        ...captionKeys,
        "icon",
        "buttonStyle",
        "disabled",
        "submenuClassName",
        "inheritMenuClassName"
    ],
    submenuEnd: ["itemType"],
    widgets: [...commonKeys, "label", "closeOnClick", "itemContent"]
};

// Define properties that are added at runtime, which are kept for every menu item type
export const runtimeMenuItemKeys = ["key", "children", "items", "menuClassName"];

// All menu item properties: every property that applies to at least one menu item type
const allMenuItemKeys = Object.keys(keysByMenuItemType).reduce(
    (all, itemType) => all.concat(keysByMenuItemType[itemType].filter(key => !all.includes(key))),
    []
);

// Define the properties that do not apply to each menu item type, for hiding them in Studio Pro
export const keysToHideByMenuItemType = Object.keys(keysByMenuItemType).reduce((hidden, itemType) => {
    hidden[itemType] = allMenuItemKeys.filter(key => !keysByMenuItemType[itemType].includes(key));
    return hidden;
}, {});
