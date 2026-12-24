import { createElement, forwardRef, useContext, useRef, useState, useEffect, useMemo } from "react";
import {
    FloatingFocusManager,
    FloatingList,
    FloatingNode,
    FloatingPortal,
    FloatingTree,
    useFloating,
    useInteractions,
    useHover,
    useClick,
    useDismiss,
    useListNavigation,
    useRole,
    useTypeahead,
    useMergeRefs,
    offset,
    flip,
    shift,
    size,
    autoUpdate,
    safePolygon,
    useFloatingTree,
    useFloatingNodeId,
    useFloatingParentNodeId,
    useListItem
} from "@floating-ui/react";
import classNames from "classnames";
import { MenuContext } from "./MenuContext";
import { TriggerElement } from "./TriggerElement";
import { containEscapeKey } from "../util/escape-key";
import { getStackingLayer } from "../util/stacking-layer";
import { getTriggerKind, isMenuButtonCaptionless, isSplitKind, TriggerKind } from "../util/trigger-kind";

/**
 * MenuComponent element
 *
 * Wrapped in `forwardRef()` for accepting external refs.
 *
 * @since 1.0.0
 *
 * @param {Array}   options.children              Element children.
 * @param {String}  options.className             Element class name.
 * @param {String}  options.label                 Menu label attribute.
 * @param {Object}  options.icon                  Menu action icon attribute. See {@link https://docs.mendix.com/apidocs-mxsdk/apidocs/pluggable-widgets-client-apis/#icon-value}.
 * @param {String}  options.menuButtonLabel       Menu button accessible label attribute, used when the menu button shows no caption.
 * @param {Object}  options.renderMode            Menu render mode attribute.
 * @param {Object}  options.customTrigger         Menu custom trigger content.
 * @param {String}  options.customTriggerLabel    Menu custom trigger accessible label attribute.
 * @param {Object}  options.dropdownIcon          Menu dropdown icon attribute. See {@link https://docs.mendix.com/apidocs-mxsdk/apidocs/pluggable-widgets-client-apis/#icon-value}.
 * @param {String}  options.menuClassName         Menu class name attribute.
 * @param {String}  options.submenuClassName      Submenu class name attribute.
 * @param {String}  options.buttonStyle           Menu button style attribute.
 * @param {Boolean} options.border                Whether the menu has a border.
 * @param {String}  options.interaction           Menu interaction attribute.
 * @param {String}  options.position              Menu position attribute.
 * @param {String}  options.alignment             Menu alignment attribute.
 * @param {String}  options.onClick               Menu onClick action.
 * @param {String}  options.actionButtonStyle     Menu action button style attribute.
 * @param {Boolean} options.actionButtonBorder    Whether the action button has a border.
 * @param {Boolean} options.actionButtonVisible   Whether the action button is visible.
 * @param {Boolean} options.actionButtonDisabled  Whether the action button is disabled.
 * @param {String}  options.hideDropdownWhenEmpty Enumeration of how to hide the dropdown when the menu is empty.
 * @param {Number}  options.tabIndex              Mendix widget element tabindex.
 * @param {Object}  options.style                 Mendix widget element styles.
 * @param {Boolean} options.disabled              Whether the submenu is disabled. Only applies to nested menus.
 */
export const MenuComponent = forwardRef(
    (
        {
            children,
            className,
            label,
            icon,
            menuButtonLabel,
            renderMode,
            customTrigger,
            customTriggerLabel,
            dropdownIcon,
            menuClassName,
            submenuClassName,
            buttonStyle,
            border,
            interaction,
            position,
            alignment,
            actionButtonStyle,
            actionButtonBorder,
            actionButtonVisible,
            actionButtonDisabled,
            hideDropdownWhenEmpty,
            tabIndex,
            style,
            disabled,
            ...props
        },
        forwardedRef
    ) => {
        // Define state for showing/hiding the menu
        const [isOpenState, setIsOpen] = useState(false);

        // Define state for focusing inside the menu
        const [hasFocusInside, setHasFocusInside] = useState(false);

        // Define state for the active item index
        const [activeIndex, setActiveIndex] = useState(null);

        // Define reference list for the menu elements
        const elementsRef = useRef([]);

        // Define reference list for the menu labels elements
        const labelsRef = useRef([]);

        // Using the parent menu context
        const parent = useContext(MenuContext);

        // Using the floating tree context
        const tree = useFloatingTree();

        // Get the current node id in the floating tree
        const nodeId = useFloatingNodeId();

        // Get the parent node's id in the floating tree
        const parentId = useFloatingParentNodeId();

        // Check whether the current node is nested
        const isNested = parentId !== null;

        // Check whether the submenu is disabled. Only nested menus can be disabled.
        const isDisabled = isNested && !!disabled;

        // Define item in the floating list. The label makes a submenu reachable by typeahead in its parent menu.
        const { ref, index } = useListItem({ label: isNested && !isDisabled ? label : null });

        // Check whether the menu has any items to show
        const hasItems = !!children.length;

        // Check whether the menu can be opened. Disabled submenus and empty menus stay closed.
        const canOpen = !isDisabled && hasItems;

        // Close the menu when it can no longer be opened, also when that happens while it is open
        const isOpen = isOpenState && canOpen;

        // Determine which element triggers the menu
        const triggerKind = getTriggerKind({
            isNested,
            renderMode,
            hasOnClick: !!props.onClick,
            hasItems,
            hideDropdownWhenEmpty,
            actionButtonVisible
        });

        // Check whether the root menu is rendered as a link
        const isLink = TriggerKind.LINK === triggerKind;

        // Check whether the root menu is split into an action button and a dropdown button, either of which may be hidden
        const isSplit = isSplitKind(triggerKind);

        // Check whether both split buttons are rendered in a button group, which then holds the widget class and styles
        const isButtonGroup = TriggerKind.SPLIT === triggerKind;

        // Check whether the root menu button shows no caption: the dropdown button of a split trigger,
        // or a button or link without a label
        const hasNoCaption = isMenuButtonCaptionless(triggerKind, !!label);

        // Check whether to show the dropdown icon
        const showDropdownIcon = isNested || "icon" !== hideDropdownWhenEmpty || hasItems;

        // Check whether the UI is in RTL
        // The Mx global is not available in the Studio Pro preview
        const isRtl = "rtl" === window.mx?.session?.sessionData?.uiconfig?.direction;

        // Configuration of Floating UI
        const {
            // References for the trigger and menu element
            refs,

            // Styles for the menu element
            floatingStyles,

            // Floating UI context
            context
        } = useFloating({
            // Node identifier
            nodeId,

            // Open/close menu
            open: isOpen,

            // Change open/close menu
            onOpenChange(open, event, reason) {
                // Closing the menu with Escape should not also close the pop-up page that contains it.
                // Submenus leave this to the root menu, which closes on the same event.
                if (!isNested && "escape-key" === reason) {
                    containEscapeKey(event);
                }

                setIsOpen(open);
            },

            // Menu placement
            placement: isNested ? (isRtl ? "left-start" : "right-start") : `${position}-${alignment}`, // "bottom-start", "top-end", etc.

            // Menu transforms
            middleware: [
                // Add distance between trigger and menu
                offset({
                    mainAxis: isNested ? 2 : 4,
                    alignmentAxis: 0
                }),

                // Flip menu when lacking space
                flip(),

                // Shift menu when lacking space
                shift({ padding: 10 }),

                // Provide the available height to the styles, so a long menu scrolls instead of leaving the window
                size({
                    padding: 10,
                    apply({ availableHeight, elements }) {
                        elements.floating.style.setProperty(
                            "--widget-actions-dropdown-menu-available-height",
                            `${Math.max(0, availableHeight)}px`
                        );
                    }
                })
            ],

            whileElementsMounted(reference, floating, update) {
                // Show the menu just above the layer of its trigger, like a pop-up page. Submenus share the layer of their parent menu.
                const layer = getStackingLayer(reference);
                floating.style.setProperty(
                    "--widget-actions-dropdown-menu-layer-z-index",
                    `${isNested ? layer : layer + 1}`
                );

                // Update menu position when interacting with the page
                return autoUpdate(reference, floating, update);
            }
        });

        // Check whether the root menu opens on hover
        const isHoverTrigger = !isNested && "hover" === interaction;

        // Check whether activating the trigger runs the onClick action instead of opening the menu
        const isActionLink = isLink && isHoverTrigger && !!props.onClick;

        // Define interactions. A disabled submenu or an empty menu cannot be opened by pointer or keyboard.
        const hover = useHover(context, {
            enabled: canOpen && (isNested || "hover" === interaction),
            delay: { open: 75 },
            handleClose: safePolygon({ blockPointerEvents: true })
        });
        // With hover interaction the mouse is ignored, but the menu still opens by keyboard, touch and screen readers
        const click = useClick(context, {
            enabled: canOpen && !isActionLink,
            event: "mousedown",
            toggle: !isNested,
            ignoreMouse: isNested || isHoverTrigger
        });
        const dismiss = useDismiss(context, { bubbles: true });
        // Do not announce a menu when there is none to open
        const role = useRole(context, { enabled: hasItems, role: "menu" });
        const listNavigation = useListNavigation(context, {
            enabled: canOpen,
            listRef: elementsRef,
            activeIndex,
            nested: isNested,
            onNavigate: setActiveIndex,
            rtl: isRtl
        });
        const typeahead = useTypeahead(context, {
            listRef: labelsRef,
            onMatch: isOpen ? setActiveIndex : undefined,
            activeIndex
        });
        const { getReferenceProps, getFloatingProps, getItemProps } = useInteractions([
            hover,
            click,
            dismiss,
            role,
            listNavigation,
            typeahead
        ]);

        // Single merged ref for the element that anchors the menu
        const triggerRef = useMergeRefs([refs.setReference, ref, forwardedRef]);

        // Reference props for the trigger element
        const triggerProps =
            TriggerKind.CUSTOM === triggerKind
                ? getReferenceProps({
                      style,
                      tabIndex,
                      // Name the custom trigger for screen readers instead of its content, only when set
                      "aria-label": customTriggerLabel || undefined,
                      ...props
                  })
                : getReferenceProps({
                      ...(!isButtonGroup && { style }),
                      ...parent.getItemProps({
                          ...(!isSplit && props),
                          onFocus(event) {
                              if (!isSplit) props.onFocus?.(event);
                              setHasFocusInside(false);
                              parent.setHasFocusInside(true);
                          }
                      }),
                      onClick(event) {
                          if (isLink) {
                              // Ignore anchor href link
                              event.preventDefault();

                              // Allow links to execute onClick action when clicking the dropdown.
                              // The link's onClick event is only exposed when using hover interaction
                              // so the link is actionable while the menu still opens. For click
                              // interaction no action should run when clicking to open the menu.
                              if (isActionLink) {
                                  props.onClick(event);
                                  tree.events.emit("click");
                              }
                          }
                      }
                  });

        // Context for the menu items. Memoized so the items only re-render when its values change.
        const menuContext = useMemo(
            () => ({
                getItemProps,
                activeIndex,
                setActiveIndex,
                setHasFocusInside,
                isOpen
            }),
            [getItemProps, activeIndex, isOpen]
        );

        // Reset the open state of an emptied menu, so it does not reopen by itself when items return
        useEffect(() => {
            if (!hasItems) {
                setIsOpen(false);
            }
        }, [hasItems]);

        // Trigger 'menuopen' event when the menu is opened
        useEffect(() => {
            if (isOpen && tree) {
                tree.events.emit("menuopen", { nodeId, parentId });
            }
        }, [tree, isOpen, nodeId, parentId]);

        // Close all menus when clicking in the tree
        useEffect(() => {
            // Bail when no tree is found
            if (!tree) return () => {};

            /**
             * Close the menu when clicking in the tree
             *
             * @return {Void}
             */
            function onTreeClick() {
                setIsOpen(false);
            }

            /**
             * Close the menu when opening a sibling node
             *
             * @param  {Object} event Event data
             * @return {Void}
             */
            function onTreeMenuOpen(event) {
                if (event.nodeId !== nodeId && event.parentId === parentId) {
                    setIsOpen(false);
                }
            }

            // Register events
            tree.events.on("click", onTreeClick);
            tree.events.on("menuopen", onTreeMenuOpen);

            return () => {
                // Unregister events
                tree.events.off("click", onTreeClick);
                tree.events.off("menuopen", onTreeMenuOpen);
            };
        }, [tree, nodeId, parentId]);

        return (
            <FloatingNode id={nodeId}>
                <TriggerElement
                    ref={triggerRef}
                    kind={triggerKind}
                    triggerProps={triggerProps}
                    className={className}
                    style={style}
                    customTrigger={customTrigger}
                    icon={icon}
                    label={label}
                    subtitle={props.subtitle}
                    dropdownIcon={dropdownIcon}
                    showDropdownIcon={showDropdownIcon}
                    isOpen={isOpen}
                    hasFocusInside={hasFocusInside}
                    menuButtonProps={{
                        className: classNames({
                            [className || ""]: !isButtonGroup,
                            "btn-bordered": border,
                            [`btn-${buttonStyle}`]: !isLink,
                            // Button class for disabled styling without the disabled attribute
                            disabled: isDisabled
                        }),
                        isLink,
                        isNested,
                        tabIndex: !isNested ? tabIndex : parent.activeIndex === index ? 0 : -1,
                        // Disabled submenus use aria-disabled instead of the disabled attribute, like menu items
                        "aria-disabled": isDisabled || undefined,
                        // Name the menu button for screen readers when it shows no caption
                        "aria-label": (hasNoCaption && menuButtonLabel) || undefined
                    }}
                    actionButtonProps={
                        isSplit
                            ? {
                                  icon,
                                  label,
                                  buttonStyle: actionButtonStyle,
                                  border: actionButtonBorder,
                                  tabIndex,
                                  ...props,
                                  disabled: actionButtonDisabled
                              }
                            : undefined
                    }
                />
                <MenuContext.Provider value={menuContext}>
                    <FloatingList elementsRef={elementsRef} labelsRef={labelsRef}>
                        {isOpen && (
                            <FloatingPortal>
                                <FloatingFocusManager
                                    context={context}
                                    modal={false}
                                    initialFocus={isNested ? -1 : 0}
                                    returnFocus={!isNested}
                                >
                                    <div
                                        ref={refs.setFloating}
                                        className={classNames(
                                            "actions-dropdown-menu-popup",
                                            {
                                                "actions-dropdown-menu": !isNested,
                                                "actions-dropdown-submenu": isNested
                                            },
                                            menuClassName,
                                            isNested ? submenuClassName : ""
                                        )}
                                        style={floatingStyles}
                                        {...getFloatingProps()}
                                    >
                                        {children}
                                    </div>
                                </FloatingFocusManager>
                            </FloatingPortal>
                        )}
                    </FloatingList>
                </MenuContext.Provider>
            </FloatingNode>
        );
    }
);

/**
 * Menu element
 *
 * Wrapped in `forwardRef()` for accepting external refs.
 *
 * @since 1.0.0
 */
export const Menu = forwardRef((props, ref) => {
    // Get the parent node's id in the floating tree
    const parentId = useFloatingParentNodeId();

    // Wrap the root menu in a floating tree
    if (parentId === null) {
        return (
            <FloatingTree>
                <MenuComponent {...props} ref={ref} />
            </FloatingTree>
        );
    }

    return <MenuComponent {...props} ref={ref} />;
});
