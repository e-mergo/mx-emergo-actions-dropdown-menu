/**
 * Return the z-index of the page layer that contains an element
 *
 * This is the z-index of the outermost ancestor that has one, like a pop-up page or a
 * layout region. Only that value determines how the layer stacks with other elements
 * directly in the body, regardless of any z-index inside the layer.
 *
 * @since 1.14.0
 *
 * @param  {Element} element Element in the page.
 * @return {Number}          Z-index of the layer, or 0 when the element is not in a layer
 */
export function getStackingLayer(element) {
    let layer = 0;

    for (let current = element; current && current !== document.body; current = current.parentElement) {
        const zIndex = parseInt(window.getComputedStyle(current).zIndex, 10);

        // Elements without z-index have the value 'auto'
        if (!isNaN(zIndex)) {
            layer = zIndex;
        }
    }

    return layer;
}
