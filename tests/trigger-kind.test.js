import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getTriggerKind, isMenuButtonCaptionless, isSplitKind, TriggerKind } from "../src/util/trigger-kind";

/**
 * Return the trigger kind for a root button menu with items, without an action
 *
 * @param  {Object} options Options that differ from this menu.
 * @return {String} Trigger kind
 */
const kindOf = options =>
    getTriggerKind({
        isNested: false,
        renderMode: "button",
        hasOnClick: false,
        hasItems: true,
        hideDropdownWhenEmpty: "no",
        actionButtonVisible: true,
        ...options
    });

describe("getTriggerKind", () => {
    it("follows the render mode", () => {
        assert.equal(kindOf({ renderMode: "button" }), TriggerKind.BUTTON);
        assert.equal(kindOf({ renderMode: "link" }), TriggerKind.LINK);
        assert.equal(kindOf({ renderMode: "custom" }), TriggerKind.CUSTOM);
    });

    it("splits only a button with an action", () => {
        assert.equal(kindOf({ hasOnClick: true }), TriggerKind.SPLIT);
        assert.equal(kindOf({ hasOnClick: true, renderMode: "link" }), TriggerKind.LINK);
        assert.equal(kindOf({ hasOnClick: true, renderMode: "custom" }), TriggerKind.CUSTOM);
    });

    it("is a submenu when nested, regardless of the other options", () => {
        assert.equal(
            kindOf({
                isNested: true,
                renderMode: "link",
                hasOnClick: true,
                hasItems: false,
                hideDropdownWhenEmpty: "yes"
            }),
            TriggerKind.SUBMENU
        );
    });

    it("hides the widget for an empty menu in every render mode", () => {
        ["button", "link", "custom"].forEach(renderMode => {
            const options = { renderMode, hasOnClick: true, hideDropdownWhenEmpty: "yes" };

            assert.equal(kindOf({ ...options, hasItems: false }), TriggerKind.NONE, renderMode);
            assert.notEqual(kindOf({ ...options, hasItems: true }), TriggerKind.NONE, renderMode);
        });
    });

    it("shows only the dropdown button when the action button is hidden", () => {
        assert.equal(kindOf({ hasOnClick: true, actionButtonVisible: false }), TriggerKind.SPLIT_MENU_ONLY);
    });

    it("shows only the action button when the dropdown icon is hidden for an empty menu", () => {
        const options = { hasOnClick: true, hideDropdownWhenEmpty: "icon" };

        assert.equal(kindOf({ ...options, hasItems: false }), TriggerKind.SPLIT_ACTION_ONLY);
        assert.equal(kindOf({ ...options, hasItems: true }), TriggerKind.SPLIT);
    });

    it("renders nothing when both split buttons are hidden", () => {
        assert.equal(
            kindOf({ hasOnClick: true, actionButtonVisible: false, hasItems: false, hideDropdownWhenEmpty: "icon" }),
            TriggerKind.NONE
        );
    });

    it("keeps the trigger of an empty menu that is not hidden", () => {
        assert.equal(kindOf({ hasItems: false }), TriggerKind.BUTTON);
        assert.equal(kindOf({ hasItems: false, hasOnClick: true }), TriggerKind.SPLIT);
        assert.equal(kindOf({ hasItems: false, hideDropdownWhenEmpty: "icon" }), TriggerKind.BUTTON);
    });
});

describe("isSplitKind", () => {
    it("is true only for the split kinds", () => {
        assert.deepEqual(Object.values(TriggerKind).filter(isSplitKind), [
            TriggerKind.SPLIT,
            TriggerKind.SPLIT_ACTION_ONLY,
            TriggerKind.SPLIT_MENU_ONLY
        ]);
    });
});

describe("isMenuButtonCaptionless", () => {
    it("is true for the dropdown button of a split trigger, also with a label", () => {
        assert.deepEqual(
            Object.values(TriggerKind).filter(kind => isMenuButtonCaptionless(kind, true)),
            [TriggerKind.SPLIT, TriggerKind.SPLIT_MENU_ONLY]
        );
    });

    it("is also true for a button or link without a label", () => {
        assert.deepEqual(
            Object.values(TriggerKind).filter(kind => isMenuButtonCaptionless(kind, false)),
            [TriggerKind.LINK, TriggerKind.BUTTON, TriggerKind.SPLIT, TriggerKind.SPLIT_MENU_ONLY]
        );
    });
});
