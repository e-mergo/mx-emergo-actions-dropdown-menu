/**
 * Keep an Escape key press from reaching the rest of the page
 *
 * Mendix closes a pop-up page on Escape when the focus is inside that page: on keydown in
 * Mendix 11, on keyup in Mendix 9 and 10. Closing a menu moves the focus back to its trigger,
 * so without this the same key press also closes the pop-up page that contains the menu.
 *
 * Stops the keydown event, and all following events of the same key press: the repeated
 * keydown events while the key is held, and the keyup event. The next key press is not affected.
 *
 * @since 1.14.0
 *
 * @param  {KeyboardEvent} event Native keydown event of the Escape key.
 * @return {Void}
 */
export function containEscapeKey(event) {
    event.stopPropagation();

    /**
     * Stop the events that belong to the same key press
     *
     * @param  {KeyboardEvent} nextEvent Native keyboard event.
     * @return {Void}
     */
    const onNextKey = nextEvent => {
        const isEscape = "Escape" === nextEvent.key;
        const isRepeat = "keydown" === nextEvent.type && nextEvent.repeat;

        if (isEscape && ("keyup" === nextEvent.type || isRepeat)) {
            nextEvent.stopPropagation();
        }

        // The key press ends on keyup, or on a new key press when the keyup was missed, like after switching windows
        if (isEscape ? !isRepeat : "keydown" === nextEvent.type) {
            document.removeEventListener("keydown", onNextKey, true);
            document.removeEventListener("keyup", onNextKey, true);
        }
    };

    // Use the capture phase to stop the events before they reach other elements
    document.addEventListener("keydown", onNextKey, true);
    document.addEventListener("keyup", onNextKey, true);
}
