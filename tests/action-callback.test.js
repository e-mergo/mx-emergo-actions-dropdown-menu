import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isActionUnavailable, setupActionCallback } from "../src/util/action-callback";

/**
 * Return a Mendix action that counts how often it is executed
 *
 * @param  {Object} values Action values that differ from an available action.
 * @return {Object} Action
 */
const createAction = values => {
    const action = { isAuthorized: true, canExecute: true, isExecuting: false, runs: 0, ...values };
    action.execute = () => action.runs++;
    return action;
};

describe("setupActionCallback", () => {
    it("returns null without an action", () => {
        assert.equal(setupActionCallback(undefined), null);
        assert.equal(setupActionCallback(null), null);
    });

    it("executes the action only when the callback is called", () => {
        const action = createAction();
        const callback = setupActionCallback(action);

        assert.equal(action.runs, 0);
        callback();
        assert.equal(action.runs, 1);
    });

    it("does not execute an action that is not allowed, not executable or already executing", () => {
        [{ isAuthorized: false }, { canExecute: false }, { isExecuting: true }].forEach(values => {
            const action = createAction(values);
            setupActionCallback(action)();
            assert.equal(action.runs, 0, JSON.stringify(values));
        });
    });
});

describe("isActionUnavailable", () => {
    it("is false without an action", () => {
        assert.equal(isActionUnavailable(undefined), false);
    });

    it("is false for an action that can be executed", () => {
        assert.equal(isActionUnavailable(createAction()), false);
    });

    it("is true for an action that cannot be executed or is executing", () => {
        assert.equal(isActionUnavailable(createAction({ canExecute: false })), true);
        assert.equal(isActionUnavailable(createAction({ isExecuting: true })), true);
    });
});
