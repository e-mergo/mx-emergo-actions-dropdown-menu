# Actions Dropdown Menu

Mendix custom widget for listing a set of action buttons in a dropdown menu

**Actions Dropdown Menu** is a Mendix widget created by [E-mergo](https://www.e-mergo.nl). Use this widget to list any number of action buttons into a dropdown menu. Using custom actions you can set dynamic naming, conditional visibility, button style, class name, and action type of each menu item. Creating submenus and generating a list of menu items is also possible. The widget uses the [Floating UI library](https://floating-ui.com/) for creating the interactive dropdown menu, which supports keyboard interaction. The widget supports RTL layouts.

In contrast with similar solutions within Mendix (like Menus or the Pop-up menu widget), this widget provides a combination of:

-   Submenus
-   Dynamically generated menu items
-   Dividers with optional caption
-   Conditional visibility per menu item
-   Style options per menu item

This widget is [hosted on GitHub](https://github.com/e-mergo/mx-emergo-actions-dropdown-menu). You can report bugs and discuss features on the [issues page](https://github.com/e-mergo/mx-emergo-actions-dropdown-menu/issues).

## Disclaimer

This widget is created free of charge for Mendix developers, personal or professional. E-mergo developers aim to maintain the functionality of this widget with each new release of Mendix. However, this product does not ship with any warranty of support. If you require any updates to the widget or would like to request additional features, please inquire for E-mergo's commercial plans for supporting your widget needs at support@e-mergo.nl.

## Features

Below is a detailed description of the available features of this widget.

### Caption

Set the menu button label with plain text or use parameters to create a dynamic menu label.

### Icon

Set the menu button icon with a icon or image from the icon library.

### Accessible label

Set the text that screen readers announce for the menu button when it shows no caption. This applies to the dropdown button of a split button, which only shows the dropdown icon, and to a menu button or link with only an icon. The default text is "More options". The label is translatable like the caption. Custom render mode has a separate _Accessible label_ for the menu trigger, see Render mode.

### Render mode

Set the render mode of the trigger element: button, link or custom.

-   **Button** This mode displays the menu trigger as a button.
-   **Link** This mode displays the menu trigger as a link. This mode does not support click interaction combined with an on click event.
-   **Custom** This mode enables any widget content to be used as the menu trigger.

In Custom render mode the widget content is wrapped in an element that acts as a button: it can be focused and opens the menu like the trigger in the other render modes. Use content that is not interactive itself, like text, icons or images. Interactive widgets in the content, like buttons, links or input fields, end up inside the wrapping button. They are then harder to reach with the keyboard and are not announced correctly by screen readers. With click interaction, clicking them also opens the menu. Give the content a clear text, or an image with a description, so screen readers can announce what the trigger does. When the content cannot have text, like an avatar image, set the _Accessible label_ of the menu trigger. Screen readers then announce that label instead of the content. It is empty by default, so the content is announced.

### Button style

Set the button style of the menu button with a choice from the familiar set of styles.

### Border

Set whether the button is decorated with a border.

### Interaction

Set the interaction method of the menu: open the menu on click or on hover. With hover interaction the menu also opens with the Enter and Space keys. The exception is a link with an on click event: Enter then runs the event, and the arrow up and down keys open the menu.

### Position

Set the position of the menu relative to the horizontal dimension of the menu button: above or below.

### Alignment

Set the position of the menu relative to the vertical side of the menu button: start or end. In common layouts start means left and end means right, while in RTL layouts start means right and end means left.

### Visibility

Set the visibility of the dropdown menu like any other widget.

### Events: On click

Optionally set the menu button click action. When set, the menu button is split into a button group combining an action button and a dropdown button. Additionally set a separate button style, border decoration and the visibility for the action button.

The action button is disabled when the action cannot be executed or is still executing. When the user is not allowed to run the action, the action button is hidden, as if its visibility were set to false.

### Menu dropdown icon

Set the menu dropdown icon with a icon or image from the icon library. By default a downward facing caret is used.

### Menu items

Set the menu items of the dropdown menu. Choose from the following types of menu items:

-   **Action** This type defines a single actionable menu item.
-   **Boolean** This type defines a single actionable menu item based on a boolean attribute. When clicking the menu item, the boolean attribute is changed (not committed) to the inverted value and the configured onClick event is executed afterwards. When the attribute is True, the menu item gets the `boolean-item-active` class. When False, the menu item gets the `boolean-item-inactive` class.
-   **Data source** This type defines multiple actionable menu items based on objects from a data source.
-   **Enumeration** This type defines multiple actionable menu items based on values in an enumeration available for an enumeration attribute. When clicking a menu item, the enumeration attribute is changed (not committed) to the selected value and the configured onClick event is executed afterwards. Enumeration values cannot be used in expressions for captions, subtitles, visibility or class names. All menu items get the `enum-item__{Value}` class. The selected menu item gets the `enum-item-selected` class. Use _Hide selected option_ to remove the selected menu item from the menu.
-   **Divider** This type defines a dividing line with an optional caption.
-   **Submenu** This type indicates the start of a subset of menu items.
-   **Submenu end** This type indicates the end of a submenu.
-   **Widgets** This type defines a menu item that contains widget content. Interactive widgets in the content, like input fields, drop-downs or buttons, are not recommended. The menu uses the mouse and keyboard for its own navigation, so input fields lose focus and cannot be typed in. Use content that is not interactive itself, like text, icons or images.

The list of menu items is a flat list, which means that submenus are not defined in a visual hierarchy. Submenus are defined as menu items just like actions. Start a submenu of actions with a menu item of type _Submenu_ and end a submenu with a menu item of type _Submenu end_. Submenus without a subsequent _Submenu end_ will contain all subsequent menu items. There is no limit to the amount of nested submenus.

The following attributes may be set on a menu item:

-   Data source
-   Attribute
-   Caption
-   Subtitle
-   Icon
-   Button style
-   Border
-   On click event
-   Close on click
-   Visible
-   Visible for roles of
-   Always show
-   Disabled
-   Class
-   Menu class
-   Inherit menu class

Use _Disabled_ to show a menu item that cannot be clicked, for example when the user may see an action but cannot run it in the current state. Disabled menu items are greyed out and skipped when navigating the menu with the keyboard. This applies to _Action_, _Boolean_, _Data source_, _Enumeration_ and _Submenu_ menu items. A disabled submenu cannot be opened. For _Enumeration_ menu items the expression applies to all options. Menu items are also disabled when their on click action cannot be executed or is still executing. Menu items whose on click action the user is not allowed to run are hidden.

Use _Visible for roles of_ to show a menu item only to users with certain module roles, see Menu item visibility per module role.

Use _Menu class_ on a _Submenu_ menu item to set the class name of the submenu. Set _Inherit menu class_ to true to also apply the class names of the parent menu. For a submenu in the dropdown menu, that is the dropdown menu's _Menu class_. For a nested submenu, that is both the menu class the parent submenu inherited and the parent submenu's own _Menu class_.

_Divider_ menu items are removed automatically when they do not separate other menu items: a first divider without a caption, a last divider, or a divider that is followed by another divider. Of subsequent dividers only the last one is shown. Set the _Always show_ expression to true to keep a divider in place regardless. A divider that directly follows a divider that is always shown is then removed instead. _Always show_ does not override _Visible_.

Tip: clicking a _Boolean_ or _Enumeration_ menu item results in setting a new value in the related attribute, but the changes are **not** committed. To commit the changes in the attribute, use the onClick action to trigger a microflow in which the change is processed and committed. If the change is not committed, any triggered rollback (Cancel changes) will result in losing the change.

### Menu item visibility per module role

Menu items whose on click action the user is not allowed to run are hidden automatically. To hide a menu item by module role in other cases, set _Visible for roles of_ in the menu item's Visibility settings. Examples are a _Widgets_ menu item, a _Divider_ with a caption, a whole _Submenu_, or an action that the user may run elsewhere in the app but should not see in this menu.

Select a microflow or nanoflow for this setting. The widget never runs it. It only checks whether the module roles of the user are allowed to run it, and hides the menu item when they are not. The module roles are therefore selected in Studio Pro, and keep working when a role is renamed.

Example: show a _Submenu_ with management actions only to users with the module role _Manager_ or _Administrator_.

1.  Create an empty nanoflow without parameters, for example `NOOP_VisibleForManagers`. Describe in its documentation that it is only used for visibility.
2.  In the properties of the nanoflow, set the allowed roles to _Manager_ and _Administrator_.
3.  Open the _Submenu_ menu item in the widget and set _Visible for roles of_ to _Call a nanoflow_, with `NOOP_VisibleForManagers`.

Users with at least one of these module roles now see the submenu. For other users the submenu and all menu items in it are hidden. Use the same nanoflow for every menu item that should be visible to the same roles.

Some details to keep in mind:

-   The setting is combined with the other visibility rules. A menu item is shown only when _Visible_ is true, the user is allowed to run the on click action, and the user is allowed to run the action in _Visible for roles of_.
-   When the setting is empty (_Do nothing_), the menu item is not restricted by this setting.
-   For _Data source_ and _Enumeration_ menu items the setting applies to all items in the list. Use _Visible_ to show or hide individual data source items.
-   Actions without allowed roles, like _Close page_ or _Open link_, do not restrict the menu item.
-   Hiding a menu item does not secure the action behind it. Always set the allowed roles on the microflows, nanoflows and pages that the menu items use as well.

### Menu class

Set an expression for the dynamic class name of the dropdown menu.

### Hide empty menu

Select whether to hide the widget when the dropdown menu does not show any items: hide widget, hide dropdown icon only, do not hide. When the widget is still shown, an empty menu does not open.

## Usage

Follow these steps to add the widget to your Mendix project:

1. Download the Widget from the Mendix Marketplace in Studio Pro.
2. Insert the Widget in a page.
3. Configure the Widget. The Caption attribute and Menu items are required.
4. Run the app and interact with the dropdown menu.

## Styling

The widget is styled to blend in with the default styling of other button widgets in Mendix' Atlas UI. Also the action and submenu menu items are button elements with the default 'btn' class, which makes them behave and look like other Mendix buttons. The widget can be styled through CSS in your project's theme styles.

-   **widget-actions-dropdown-menu** defines the widget's wrapper element.
-   **root-menu-trigger** defines the root trigger element in Button and Link render modes.
-   **custom-root-menu-trigger** defines the trigger element in Custom render mode.
-   **actions-dropdown-menu-popup** defines the popup menu elements.
-   **actions-dropdown-menu** defines the popup root menu of actions.
-   **actions-dropdown-submenu** defines any popup submenu of actions.
-   **menu-item** defines each menu item.
-   **menu-divider** defines a menu divider.
-   **widgets-item** defines a widgets menu item.

Some CSS custom properties are defined to allow for more detailed control over widget styling:

```
// Menu container
--widget-actions-dropdown-menu-min-width
--widget-actions-dropdown-menu-max-width
--widget-actions-dropdown-menu-max-height
--widget-actions-dropdown-menu-bg
--widget-actions-dropdown-menu-border-width
--widget-actions-dropdown-menu-border-color
--widget-actions-dropdown-menu-border-radius
--widget-actions-dropdown-menu-box-shadow
--widget-actions-dropdown-menu-z-index

// Menu trigger
--widget-actions-dropdown-menu-trigger-icon-spacing
--widget-actions-dropdown-menu-trigger-dropdown-icon-spacing

// Menu item
--widget-actions-dropdown-menu-item-spacing-block
--widget-actions-dropdown-menu-item-spacing-inline
--widget-actions-dropdown-menu-item-gap
--widget-actions-dropdown-menu-item-disabled-opacity

// Menu divider
--widget-actions-dropdown-menu-divider-spacing-top
--widget-actions-dropdown-menu-divider-spacing-bottom
```

## FAQ

### Can I get support for this widget?

E-mergo provides paid support through standard support contracts. For other scenarios, you can post your bugs or questions in the widget's GitHub repository.

### Can you add feature X?

Requests for additional features can be posted in the widget's GitHub repository. Depending on your own code samples and the availability of E-mergo developers your request may be considered and included.

## Changelog

#### 1.14.0 - 20261207

-   Added Studio Pro warnings for a menu button without caption or _Accessible label_, and for a Widgets menu item without caption.
-   Added the _Visible for roles of_ setting for menu items, to show a menu item only to users with certain module roles.
-   Added CSS custom properties for the maximum width of menu items, the spacing between a menu item's icon and caption, and the spacing of the icon and the dropdown icon in the menu trigger.
-   Added the CSS custom property `--widget-actions-dropdown-menu-max-height` for the maximum height of the menu.
-   Fixed the menu opening behind the pop-up page that contains the widget. The CSS custom property `--widget-actions-dropdown-menu-z-index` is now the minimum z-index of the menu.
-   Fixed the Escape key closing the pop-up page together with the menu. It now closes only the menu.
-   Fixed long menus extending beyond the window. The menu now scrolls when it does not fit.
-   Fixed opening an empty popup when the dropdown menu does not show any items.
-   Fixed the Enter and Space keys not opening the menu with hover interaction.
-   Fixed clicking a link without an on click event closing the menu with hover interaction.
-   Fixed screen readers not announcing a name for Widgets menu items. The menu item's caption is now used as its accessible name.
-   Fixed _Inherit menu class_ for nested submenus. A nested submenu now inherits all class names of its parent submenu's menu, including the parent submenu's own _Menu class_.

#### 1.13.0 - 20261207

-   Added the _Disabled_ setting for menu items. Disabled menu items are shown but cannot be clicked. Disabled submenus cannot be opened.
-   Added the _Accessible label_ setting. Screen readers announce it for the menu button when it shows no caption, like the dropdown button of a split button.
-   Added the _Accessible label_ setting for the Custom render mode. Screen readers announce it for the menu trigger instead of its content.
-   Added the _Always show_ attribute for Divider menu items to prevent the divider from being removed automatically.
-   Added structure mode preview. In structure mode the widget now shows the button type and all menu items.
-   Added Studio Pro warnings for a submenu without menu items, a submenu without a submenu end, a submenu end without a submenu, and a menu item without a caption or icon.
-   Changed internal logic to harden rendering of widget elements.
-   Changed removing subsequent dividers to show the last divider instead of the first.
-   Changed menu items whose on click action cannot be executed to be shown disabled instead of hidden. Menu items are also disabled while their on click action is executing.
-   Changed the action button to be disabled when its on click action cannot be executed or is executing, and to be hidden when the user is not allowed to run the action.
-   Fixed removing a first divider that has a caption.
-   Fixed showing a last divider when it followed another divider.
-   Fixed losing the widget class and styles when only the action button or only the dropdown button is shown.
-   Fixed rendering an empty button group when the action button is hidden and the dropdown button is hidden because the menu is empty.
-   Fixed an Enumeration menu item without options counting as a menu item, which kept empty menus and dividers in place.
-   Fixed typing the first letter of a submenu's caption not moving focus to that submenu.
-   Fixed screen readers announcing the file name of image icons.
-   Fixed screen readers not announcing the state of Boolean and Enumeration menu items. They are now exposed as checkbox and radio menu items.

#### 1.12.0 - 20261106

-   Added the _Custom_ render mode. This mode enables any widget content to be used as the menu trigger.
-   Added CSS custom properties for widget styling.
-   Added class name `widget-actions-dropdown-menu` for the widget's wrapper element.
-   Added class name `root-menu-trigger` for the root trigger element in Button and Link render modes.
-   Added class name `actions-dropdown-menu-popup` for the popup menu elements.
-   Fixed processing of menu items which should remove loose dividers and unintended item attributes.
-   Fixed closing the menu when clicking a button inside a widgets menu item.

#### 1.11.0 - 20260225

-   Added the _Widgets_ menu item type. This type defines a menu item that contains widget content.
-   Added the _Close on click_ attribute for menu items to set whether the menu should close when the menu item is clicked.

#### 1.10.0 - 20260205

-   Added the _Menu class_ attribute for submenu items, so submenus can have their own menu class.
-   Added the _Inherit menu class_ attribute for submenu items, so submenus can inherit their parent's menu class.
-   Fixed vertical icon alignment.
-   Fixed generating empty lists from data source items which would result in empty submenus.
-   Support custom styles from the widget style attribute.

#### 1.9.0 - 20250806

-   Added the _Button visible_ attribute for setting the visibility of the actionable root button.

#### 1.8.0 - 20250724

-   Changed widget attribute setup to not require captions for the main button or for menu items.
-   Added class name `menu-item-open` for menu expand icons.
-   Added class name `menu-item-icon` for menu caption icons.
-   Added support for Atlas Core 4 css custom properties (variables).
-   Fixed handling click events for the dropdown in both button and link render mode.

#### 1.7.0 - 20250304

-   Added the _Render mode_ attribute for selecting whether the root trigger element should be rendered as a button or a link.
-   Added the _Menu class_ attribute for setting the dropdown menu class name.

#### 1.6.0 - 20241028

-   Added the _Boolean_ menu item type. This type defines a single menu item based on a boolean attribute.

#### 1.5.1 - 20241026

-   Fixed key assignment for main menu items, fixing a React error on missing keys.

#### 1.5.0 - 20240805

-   Added the _Subtitle_ attribute for menu items.
-   Added the _Hide selected option_ attribute for Enumeration menu items.
-   Fixed styling for RTL layouts and menu item labels with icons.

#### 1.4.0 - 20240322

-   Added the _Enumeration_ menu item type. This type defines multiple menu items based on values in an enumeration.
-   Renamed the _Action list_ menu item type to _Data source_.
-   Fixed hiding all attributes for the _Submenu end_ menu item type.

#### 1.3.0 - 20240317

-   Added the _Data source_ menu item type. This type defines multiple menu items based on objects from a data source.
-   Added attribute for the menu item class name.
-   Added attribute grouping for the menu item configuration.
-   Fixed missing tabindex for the action menu button element.

#### 1.2.1 - 20240226

-   Fixed missing class names for the dropdown menu button element.

#### 1.2.0 - 20240225

-   Added attribute for hiding the button when the menu is empty.
-   Fixed removing unauthorized actions from the menu.

#### 1.1.0 - 20240224

-   Added attribute for the dropdown menu icon.
-   Added attribute for the dropdown button border.
-   Added attribute for the action button style.
-   Added attribute for the action button border.

#### 1.0.0 - 20231123 - Mendix 9.24.3

Initial release.
