/**
 * Setup callback for an action
 *
 * @since 1.0.0
 *
 * @param  {Object}   action Mendix action object
 * @return {Function}        Action callback, or null when there is no action
 */
export const setupActionCallback = action => {
    if (!action) {
        return null;
    }

    return () => {
        if (action.isAuthorized && action.canExecute && !action.isExecuting) {
            action.execute();
        }
    };
};
