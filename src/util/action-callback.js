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

/**
 * Return whether an action is temporarily unavailable
 *
 * An action is unavailable when it cannot be executed or when it is already executing.
 *
 * @since 1.13.0
 *
 * @param  {Object}  action Mendix action object, or undefined when there is no action
 * @return {Boolean}        Whether the action is unavailable
 */
export const isActionUnavailable = action => !!action && (!action.canExecute || action.isExecuting);
