import { Fragment, createElement } from "react";
import classNames from "classnames";

/**
 * Icon element
 *
 * @since 1.0.0
 *
 * @param {String} className Icon class name.
 * @param {Object} icon      Icon object. See {@link https://docs.mendix.com/apidocs-mxsdk/apidocs/pluggable-widgets-client-apis/#icon-value}.
 */
export function Icon({ className, icon }) {
    // Render nothing when there is no icon, or when its value is not available, like while loading
    const value = icon?.value;
    if (!value) return null;

    return (
        <Fragment>
            {value.iconClass && (
                <span
                    aria-hidden
                    className={classNames(
                        className,
                        {
                            glyphicon: "glyph" === value.type
                        },
                        value.iconClass
                    )}
                ></span>
            )}
            {/* Empty alt text marks the image as decorative, so screen readers do not announce its file name */}
            {value.iconUrl && <img className={className} aria-hidden alt="" src={value.iconUrl} />}
        </Fragment>
    );
}
