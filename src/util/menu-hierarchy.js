/**
 * Create a list of menu items in hierarchy from a flat list
 *
 * Items following a submenu item are nested in that submenu until a matching
 * submenu end item. Submenus that are not explicitly ended close at the end of the
 * list. Submenu end items without an open submenu are ignored.
 *
 * Each item receives a `key` with its index in the flat list, which is stable
 * across renders and unique within the hierarchy.
 *
 * @since 1.13.0
 *
 * @param  {Array} items Flat list of menu items.
 * @return {Array}       Menu items in hierarchy. Submenu items hold their children in `list`.
 */
export function createHierarchy(items) {
    const root = { list: [] };

    // Holds the open submenus, the innermost being last
    const stack = [root];

    items.forEach((item, index) => {
        const current = stack[stack.length - 1];

        if ("submenu" === item.itemType) {
            const submenu = { ...item, key: index, list: [] };
            current.list.push(submenu);
            stack.push(submenu);
        } else if ("submenuEnd" === item.itemType) {
            // Only end submenu when one is started
            if (stack.length > 1) {
                stack.pop();
            }
        } else {
            current.list.push({ ...item, key: index });
        }
    });

    return root.list;
}
