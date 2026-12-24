import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { getStackingLayer } from "../src/util/stacking-layer";

describe("getStackingLayer", () => {
    const body = { zIndex: "5000", parentElement: null };

    /**
     * Return an element in the body, nested in ancestors
     *
     * @param  {String[]} zIndexes Computed z-index of each element, from the outermost ancestor to the element itself.
     * @return {Object}   Element
     */
    const elementIn = zIndexes => zIndexes.reduce((parentElement, zIndex) => ({ zIndex, parentElement }), body);

    before(() => {
        globalThis.document = { body };
        globalThis.window = { getComputedStyle: ({ zIndex }) => ({ zIndex }) };
    });

    after(() => {
        delete globalThis.document;
        delete globalThis.window;
    });

    it("is 0 for an element without a layer", () => {
        assert.equal(getStackingLayer(elementIn(["auto", "auto"])), 0);
    });

    it("returns the z-index of an ancestor or of the element itself", () => {
        assert.equal(getStackingLayer(elementIn(["auto", "1002", "auto"])), 1002);
        assert.equal(getStackingLayer(elementIn(["auto", "3"])), 3);
    });

    it("uses the outermost layer, also when a layer inside it is higher", () => {
        assert.equal(getStackingLayer(elementIn(["1002", "auto", "9999", "auto"])), 1002);
        assert.equal(getStackingLayer(elementIn(["0", "50"])), 0);
    });

    it("ignores the z-index of the body", () => {
        assert.equal(getStackingLayer(elementIn(["auto"])), 0);
    });

    it("is 0 without an element", () => {
        assert.equal(getStackingLayer(null), 0);
    });
});
