import { afterEach, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { containEscapeKey } from "../src/util/escape-key";

describe("containEscapeKey", () => {
    let listeners;

    /**
     * Send a keyboard event to the document
     *
     * @param  {String}  type   Event type.
     * @param  {String}  key    Key name.
     * @param  {Boolean} repeat Whether the event repeats because the key is held.
     * @return {Boolean} Whether the event was stopped
     */
    const send = (type, key, repeat = false) => {
        let isStopped = false;
        const event = { type, key, repeat, stopPropagation: () => (isStopped = true) };
        listeners.filter(item => item.type === type).forEach(item => item.listener(event));
        return isStopped;
    };

    /**
     * Contain the keydown event of an Escape key press
     *
     * @return {Boolean} Whether the event was stopped
     */
    const contain = () => {
        let isStopped = false;
        containEscapeKey({ type: "keydown", key: "Escape", stopPropagation: () => (isStopped = true) });
        return isStopped;
    };

    beforeEach(() => {
        listeners = [];
        globalThis.document = {
            addEventListener: (type, listener, capture) => listeners.push({ type, listener, capture }),
            removeEventListener: (type, listener, capture) => {
                listeners = listeners.filter(
                    item => item.type !== type || item.listener !== listener || item.capture !== capture
                );
            }
        };
    });

    afterEach(() => {
        delete globalThis.document;
    });

    it("stops the keydown and keyup events of the key press", () => {
        assert.equal(contain(), true);
        assert.equal(send("keyup", "Escape"), true);
        assert.equal(listeners.length, 0);
    });

    it("listens in the capture phase, before other elements receive the event", () => {
        contain();
        assert.deepEqual(
            listeners.map(({ type, capture }) => [type, capture]),
            [
                ["keydown", true],
                ["keyup", true]
            ]
        );
    });

    it("stops repeated events while the key is held", () => {
        contain();
        assert.equal(send("keydown", "Escape", true), true);
        assert.equal(send("keydown", "Escape", true), true);
        assert.equal(send("keyup", "Escape"), true);
        assert.equal(listeners.length, 0);
    });

    it("does not stop the next key press", () => {
        contain();
        send("keyup", "Escape");
        assert.equal(send("keydown", "Escape"), false);
        assert.equal(send("keyup", "Escape"), false);
    });

    it("does not stop a new key press after a missed keyup", () => {
        ["Escape", "a"].forEach(key => {
            contain();
            assert.equal(send("keydown", key), false, key);
            assert.equal(send("keyup", key), false, key);
            assert.equal(listeners.length, 0, key);
        });
    });

    it("does not stop the release of another key", () => {
        contain();
        assert.equal(send("keyup", "Shift"), false);
        assert.equal(send("keyup", "Escape"), true);
    });
});
