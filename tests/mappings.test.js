import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { keysByMenuItemType, keysToHideByMenuItemType, runtimeMenuItemKeys } from "../src/util/mappings";

// Read the menu item properties and types from the widget definition
const xml = readFileSync(new URL("../src/ActionsDropdownMenu.xml", import.meta.url), "utf8");
const itemsXml = xml.match(/<property key="items"[\s\S]*?<properties>([\s\S]*?)<\/properties>/)[1];
const itemPropertyKeys = [...itemsXml.matchAll(/<property\s+key="(\w+)"/g)].map(match => match[1]);
const itemTypes = [
    ...itemsXml.match(/<property key="itemType"[\s\S]*?<\/property>/)[0].matchAll(/<enumerationValue key="(\w+)"/g)
].map(match => match[1]);

const allKeys = [...new Set(Object.values(keysByMenuItemType).flat())];

describe("keysByMenuItemType", () => {
    it("defines every menu item type of the widget definition", () => {
        assert.deepEqual(Object.keys(keysByMenuItemType).sort(), [...itemTypes].sort());
    });

    it("uses exactly the menu item properties of the widget definition", () => {
        assert.deepEqual([...allKeys].sort(), [...itemPropertyKeys].sort());
    });

    it("lists each property once per type", () => {
        Object.entries(keysByMenuItemType).forEach(([itemType, keys]) => {
            assert.equal(new Set(keys).size, keys.length, itemType);
        });
    });

    it("applies the item type to every type, so it can always be changed", () => {
        Object.entries(keysByMenuItemType).forEach(([itemType, keys]) => {
            assert.ok(keys.includes("itemType"), itemType);
        });
    });

    it("applies the visibility settings to every type but the submenu end", () => {
        Object.entries(keysByMenuItemType).forEach(([itemType, keys]) => {
            const isShown = "submenuEnd" !== itemType;

            assert.equal(keys.includes("visible") || keys.includes("actionListVisible"), isShown, itemType);
            assert.equal(keys.includes("visibilityAction"), isShown, itemType);
        });
    });
});

describe("keysToHideByMenuItemType", () => {
    it("hides exactly the properties that do not apply to the type", () => {
        Object.entries(keysByMenuItemType).forEach(([itemType, keys]) => {
            assert.deepEqual([...keys, ...keysToHideByMenuItemType[itemType]].sort(), [...allKeys].sort(), itemType);
        });
    });

    it("hides everything but the type for a submenu end", () => {
        assert.deepEqual(
            keysToHideByMenuItemType.submenuEnd,
            allKeys.filter(key => "itemType" !== key)
        );
    });
});

describe("runtimeMenuItemKeys", () => {
    it("does not overlap with the configured properties", () => {
        assert.deepEqual(
            runtimeMenuItemKeys.filter(key => allKeys.includes(key)),
            []
        );
    });
});
