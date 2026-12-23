import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    cleanMenuItemProps,
    createHierarchy,
    getEnumerationOptions,
    getMenuItemList,
    getMenuItemValues,
    isMenuItemShown,
    removeRedundantDividers
} from "../src/util/menu-helpers";

/**
 * Return a Mendix action
 *
 * @param  {Object} values Action values that differ from an available action.
 * @return {Object} Action
 */
const createAction = values => ({
    isAuthorized: true,
    canExecute: true,
    isExecuting: false,
    execute: () => {},
    ...values
});

describe("isMenuItemShown", () => {
    const visible = { value: true };
    const allowed = createAction();
    const notAllowed = createAction({ isAuthorized: false });

    it("follows the visibility value", () => {
        assert.equal(isMenuItemShown({ visible }), true);
        assert.equal(isMenuItemShown({ visible: { value: false } }), false);
    });

    it("hides the item while its visibility is not available", () => {
        assert.equal(isMenuItemShown({ visible: { value: undefined } }), false);
        assert.equal(isMenuItemShown({}), false);
    });

    it("requires the user to be allowed to run both actions", () => {
        assert.equal(isMenuItemShown({ visible, onClick: allowed, visibilityAction: allowed }), true);
        assert.equal(isMenuItemShown({ visible, onClick: notAllowed, visibilityAction: allowed }), false);
        assert.equal(isMenuItemShown({ visible, onClick: allowed, visibilityAction: notAllowed }), false);
        assert.equal(isMenuItemShown({ visible, visibilityAction: notAllowed }), false);
    });

    it("does not show an invisible item to users who are allowed to run its actions", () => {
        assert.equal(
            isMenuItemShown({ visible: { value: false }, onClick: allowed, visibilityAction: allowed }),
            false
        );
    });

    it("shows items whose action cannot be executed or is executing", () => {
        assert.equal(isMenuItemShown({ visible, onClick: createAction({ canExecute: false }) }), true);
        assert.equal(isMenuItemShown({ visible, onClick: createAction({ isExecuting: true }) }), true);
    });
});

describe("getMenuItemValues", () => {
    it("reads the Mendix values", () => {
        const values = getMenuItemValues({
            className: { value: "my-class" },
            label: { value: "Label" },
            subtitle: { value: "Subtitle" },
            closeOnClick: { value: false }
        });

        assert.equal(values.className, "my-class");
        assert.equal(values.label, "Label");
        assert.equal(values.subtitle, "Subtitle");
        assert.equal(values.closeOnClick, false);
        assert.equal(values.onClick, null);
    });

    it("disables the item by expression or when its action is unavailable", () => {
        assert.equal(getMenuItemValues({}).disabled, undefined);
        assert.equal(getMenuItemValues({ disabled: { value: false }, onClick: createAction() }).disabled, undefined);
        assert.equal(getMenuItemValues({ disabled: { value: true }, onClick: createAction() }).disabled, true);
        assert.equal(getMenuItemValues({ onClick: createAction({ canExecute: false }) }).disabled, true);
        assert.equal(getMenuItemValues({ onClick: createAction({ isExecuting: true }) }).disabled, true);
    });

    it("clears the visibility properties of the item it is merged into", () => {
        const item = { visible: { value: true }, visibilityAction: createAction() };
        const merged = { ...item, ...getMenuItemValues(item) };

        assert.equal(merged.visible, undefined);
        assert.equal(merged.visibilityAction, undefined);
    });
});

describe("cleanMenuItemProps", () => {
    it("removes empty values, but keeps false and empty text", () => {
        assert.deepEqual(
            cleanMenuItemProps({ label: "", subtitle: undefined, icon: null, closeOnClick: false }, "action"),
            { label: "", closeOnClick: false }
        );
    });

    it("removes properties that do not apply to the type", () => {
        assert.deepEqual(cleanMenuItemProps({ label: "Label", buttonStyle: "default", border: true }, "divider"), {
            label: "Label"
        });
    });

    it("keeps the properties that are added at runtime", () => {
        const props = { key: 0, children: [], items: [], menuClassName: "menu" };

        assert.deepEqual(cleanMenuItemProps({ ...props, unknown: true }, "submenu"), props);
    });
});

describe("getMenuItemList", () => {
    /**
     * Return a linked property that reads its value from the data of an item
     *
     * @param  {String} key Data key.
     * @return {Object} Linked property
     */
    const linked = key => ({ get: item => ({ value: item[key] }) });

    /**
     * Return the menu items for data source objects
     *
     * @param  {Object[]} items Data source objects.
     * @param  {Object}   props Other properties of the menu item.
     * @return {Object[]} Menu items
     */
    const listOf = (items, props) =>
        getMenuItemList({
            actionListDatasource: { items },
            actionListLabel: linked("name"),
            actionListVisible: { get: item => ({ value: !item.hidden }) },
            ...props
        });

    it("returns the values per object, with the object id as key", () => {
        assert.deepEqual(
            listOf(
                [
                    { id: "1", name: "A", type: "x" },
                    { id: "2", name: "B", type: "y" }
                ],
                { actionListClassName: linked("type"), buttonStyle: "primary", border: false }
            ),
            [
                { key: "1", label: "A", className: "x", buttonStyle: "primary", border: false },
                { key: "2", label: "B", className: "y", buttonStyle: "primary", border: false }
            ]
        );
    });

    it("returns an empty list while the data source is loading", () => {
        assert.deepEqual(listOf(undefined), []);
    });

    it("removes invisible objects and objects whose action is not allowed", () => {
        const items = [{ id: "1" }, { id: "2", hidden: true }, { id: "3", denied: true }];
        const actionListOnClick = { get: item => createAction({ isAuthorized: !item.denied }) };

        assert.deepEqual(
            listOf(items, { actionListOnClick }).map(item => item.key),
            ["1"]
        );
    });

    it("executes the action of the object", () => {
        const executed = [];
        const actionListOnClick = { get: item => createAction({ execute: () => executed.push(item.id) }) };

        listOf([{ id: "1" }, { id: "2" }], { actionListOnClick })[1].onClick();
        assert.deepEqual(executed, ["2"]);
    });

    it("disables objects separately", () => {
        const items = listOf([{ id: "1" }, { id: "2", locked: true }], { actionListDisabled: linked("locked") });

        assert.deepEqual(
            items.map(item => !!item.disabled),
            [false, true]
        );
    });

    it("accepts values that are not linked to the data source", () => {
        assert.equal(listOf([{ id: "1" }], { actionListLabel: { value: "Same" } })[0].label, "Same");
    });
});

describe("getEnumerationOptions", () => {
    const attr = { universe: ["A", "B", "C"], value: "B" };

    it("returns all options in order", () => {
        assert.deepEqual(getEnumerationOptions(attr, false), ["A", "B", "C"]);
    });

    it("leaves out the selected option when it is hidden", () => {
        assert.deepEqual(getEnumerationOptions(attr, true), ["A", "C"]);
        assert.deepEqual(getEnumerationOptions({ ...attr, value: undefined }, true), ["A", "B", "C"]);
    });

    it("returns an empty list while the options are not available", () => {
        assert.deepEqual(getEnumerationOptions({}, false), []);
    });
});

describe("createHierarchy", () => {
    /**
     * Return the hierarchy as nested item names, with a submenu as an array that starts with its name
     *
     * @param  {String[]} names Item names. Names starting with ">" are submenus, "<" is a submenu end.
     * @return {Array}    Nested names
     */
    const nest = names => {
        const toNames = list => list.map(item => (item.list ? [item.name, ...toNames(item.list)] : item.name));
        const getType = name => (name.startsWith(">") ? "submenu" : "<" === name ? "submenuEnd" : "action");

        return toNames(createHierarchy(names.map(name => ({ name, itemType: getType(name) }))));
    };

    it("keeps a list without submenus flat", () => {
        assert.deepEqual(nest(["a", "b"]), ["a", "b"]);
        assert.deepEqual(nest([]), []);
    });

    it("nests items up to the submenu end", () => {
        assert.deepEqual(nest(["a", ">s", "b", "<", "c"]), ["a", [">s", "b"], "c"]);
    });

    it("ends the innermost submenu first", () => {
        assert.deepEqual(nest([">s", "a", ">t", "b", "<", "c", "<", "d"]), [[">s", "a", [">t", "b"], "c"], "d"]);
    });

    it("closes submenus without a submenu end at the end of the list", () => {
        assert.deepEqual(nest([">s", "a", ">t", "b"]), [[">s", "a", [">t", "b"]]]);
    });

    it("ignores a submenu end without a submenu", () => {
        assert.deepEqual(nest(["<", "a", ">s", "b", "<", "<", "c"]), ["a", [">s", "b"], "c"]);
    });

    it("keeps empty submenus, which are removed when rendering", () => {
        assert.deepEqual(nest([">s", "<", "a"]), [[">s"], "a"]);
    });

    it("uses the index in the flat list as key", () => {
        const [first, submenu, last] = createHierarchy([
            { itemType: "action" },
            { itemType: "submenu" },
            { itemType: "action" },
            { itemType: "submenuEnd" },
            { itemType: "action" }
        ]);

        assert.deepEqual([first.key, submenu.key, submenu.list[0].key, last.key], [0, 1, 2, 4]);
    });

    it("does not change the original items", () => {
        const items = [{ itemType: "submenu" }, { itemType: "action" }];
        createHierarchy(items);

        assert.deepEqual(items, [{ itemType: "submenu" }, { itemType: "action" }]);
    });
});

describe("removeRedundantDividers", () => {
    /**
     * Return the names of the items that are kept
     *
     * @param  {String[]} names Item names. Names starting with "-" are dividers, of which "-" has no label
     *                          and names ending with "!" are always shown.
     * @return {String[]} Names of the kept items
     */
    const keep = names =>
        removeRedundantDividers(
            names.map(name =>
                name.startsWith("-")
                    ? {
                          name,
                          itemType: "divider",
                          label: name.replace(/[-!]/g, ""),
                          dividerAlwaysShow: name.endsWith("!")
                      }
                    : { name, itemType: "action", label: name }
            )
        ).map(item => item.name);

    it("keeps dividers between items", () => {
        assert.deepEqual(keep(["a", "-", "b", "-x", "c"]), ["a", "-", "b", "-x", "c"]);
    });

    it("removes a first divider only when it has no label", () => {
        assert.deepEqual(keep(["-", "a"]), ["a"]);
        assert.deepEqual(keep(["-x", "a"]), ["-x", "a"]);
    });

    it("removes a last divider, also with a label", () => {
        assert.deepEqual(keep(["a", "-"]), ["a"]);
        assert.deepEqual(keep(["a", "-x"]), ["a"]);
    });

    it("keeps the last of subsequent dividers", () => {
        assert.deepEqual(keep(["a", "-x", "-y", "-z", "b"]), ["a", "-z", "b"]);
    });

    it("removes subsequent dividers at the start and end", () => {
        assert.deepEqual(keep(["-x", "-", "a", "-y", "-z"]), ["a"]);
    });

    it("returns an empty list when there are only dividers", () => {
        assert.deepEqual(keep(["-", "-x", "-"]), []);
        assert.deepEqual(keep([]), []);
    });

    it("keeps dividers that are always shown in any position", () => {
        assert.deepEqual(keep(["-!", "a", "-!"]), ["-!", "a", "-!"]);
        assert.deepEqual(keep(["-!"]), ["-!"]);
        assert.deepEqual(keep(["a", "-x!", "-y!", "b"]), ["a", "-x!", "-y!", "b"]);
    });

    it("removes the divider next to a divider that is always shown", () => {
        assert.deepEqual(keep(["a", "-x!", "-y", "b"]), ["a", "-x!", "b"]);
        assert.deepEqual(keep(["a", "-x", "-y!", "b"]), ["a", "-y!", "b"]);
    });
});
