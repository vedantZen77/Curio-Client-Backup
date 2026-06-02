module Zen.Console {

    /**
     * Base console menu game object for desktop and mobile.
     */
    export class BaseConsoleMenu extends UIScrollablePanel {

        /**
         * Chevron id.
         */
        public static readonly CHEVRON: string = "chevron";

        /**
         * The messages defined by this object.
         */
        public static readonly MESSAGES = {

            /**
             * Shows the console menu.
             */
            ShowConsoleMenu: "SHOW_CONSOLE_MENU",

            /**
             * Hides the console menu.
             */
            HideConsoleMenu: "HIDE_CONSOLE_MENU",

            /**
             * Expands the console menu.
             */
            ExpandConsoleMenu: "EXPAND_CONSOLE_MENU",

            /**
             * A console menu item has been rolled out.
             */
            ConsoleMenuItemOut: "CONSOLE_MENUITEM_OUT",

            /**
             * A console menu item has been rolled over.
             */
            ConsoleMenuItemOver: "CONSOLE_MENUITEM_OVER",
        };

        /**
         * Menu config.
         */
        protected _consoleMenuConfig: BaseConsoleMenuConfig;

        /**
         * The ui panel menu items will be added to.
         */
        protected _menuItemsPanel: UIPanel;

        /**
         * Menu item definitions.
         */
        protected _menuItems: IConsoleMenuItem[];

        /**
         * Menu item buttons.
         */
        protected _buttons: UIButton[] = [];

        /**
         * Creates a new instance of this game object using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: BaseConsoleMenuConfig ) {
            super( config );

            // Save config
            this._consoleMenuConfig = config as BaseConsoleMenuConfig;

            // Create menu item panel
            this.createMenuItemPanel();
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();

            this._menuItemsPanel.destroy();
            this._menuItemsPanel = null;
        }

        /**
         * Performs loading routines on this game object. A loaded game object has its components ready for rendering.
         * The engine loads game objects automatically when a level is loaded.
         * NOTE: It is preferred to NOT to load/unload game objects directly in game code. If this is done, it is
         * the responsibility of the developer to prevent memory leaks.
         */
        public load(): void {

            this.populateMenuItemDefinitions();

            // Create menu items
            for ( const item of this._menuItems ) {
                this.createMenuItem( item );
            }

            super.load();
        }

        /**
         * Clones this game object, standing it up with a fresh instance of it using the same configuration.
         * @returns The cloned instance.
         */
        public clone(): BaseConsoleMenu {
            const clone = super.clone();
            return clone as BaseConsoleMenu;
        }

        /**
         * UIControl layout routine.
         */
        public layout(): void {
            super.layout();

            // Inherit width from parent
            this.size.width = this.uiParent.size.width;
        }

        /**
         * Creates each individual menu items.
         */
        private createMenuItemPanel(): void {
            let panelConfig: UIPanelConfig = new UIPanelConfig();
            panelConfig.name = "Console_Menu_Panel";
            panelConfig.interactive = true;
            panelConfig.layoutInformation = new UILayoutInformation();
            panelConfig.layoutInformation.layoutMode = UILayoutMode.FLOW;
            panelConfig.layoutInformation.flowPriority = this._consoleMenuConfig.flowPriority;
            panelConfig.layoutInformation.horizontalAlignment = UIHorizontalAlignment.LEFT;
            panelConfig.layoutInformation.horizontalOrigin = UIHorizontalAlignment.CENTER;
            panelConfig.layoutInformation.verticalFlow = UIVerticalFlow.BOTTOM_TO_TOP;
            panelConfig.layoutInformation.verticalOrigin = UIVerticalAlignment.BOTTOM;
            panelConfig.layoutInformation.padding.bottom = this._consoleMenuConfig.padding;
            panelConfig.layoutInformation.padding.top = this._consoleMenuConfig.padding;

            if ( this._consoleMenuConfig.backgroundAsset !== undefined ) {
                panelConfig.displayComponents.backgroundAsset = this._consoleMenuConfig.backgroundAsset;
            }

            if ( this._consoleMenuConfig.flowPriority === UIFlowPriority.VERTICAL ) {
                panelConfig.size.width = this._consoleMenuConfig.size.width;
            } else {
                panelConfig.size.height = this._consoleMenuConfig.size.height;
            }

            this._menuItemsPanel = new UIPanel( panelConfig );

            this.addChild( this._menuItemsPanel );
        }

        /* tslint:disable */ // Will remove this once linting lib is fixed
        private createMenuItem( menuItem: IConsoleMenuItem ): UIButton {

            let buttonConfig;
            let button;

            if ( Utilities.exists( menuItem.radioGroup ) ) {
                buttonConfig = new UIToggleButtonConfig();

                if ( Utilities.exists( menuItem.postMessagesToggle ) ) {
                    buttonConfig.postMessagesToggle = menuItem.postMessagesToggle.slice();
                }
                if ( Utilities.exists( menuItem.postMessagesUntoggle ) ) {
                    buttonConfig.postMessagesUntoggle = menuItem.postMessagesUntoggle.slice();
                }
                if ( Utilities.exists( menuItem.selectOnMessages ) ) {
                    buttonConfig.selectOnMessages = menuItem.selectOnMessages.slice();
                }
                if ( Utilities.exists( menuItem.deselectOnMessages ) ) {
                    buttonConfig.deselectOnMessages = menuItem.deselectOnMessages.slice();
                }

                // We *don't* want toggle capabilities on mobile.
                if ( DeviceCapabilities.basicDeviceType !== BasicDeviceType.DESKTOP ) {
                    buttonConfig.allowToggleWithRadioGroup = false;
                }

            } else {
                buttonConfig = new UIButtonConfig();
            }

            buttonConfig.name = menuItem.name;
            if ( Utilities.exists( menuItem.displayComponents ) ) {
                buttonConfig.displayComponents = ObjectUtilities.clone( menuItem.displayComponents );
            }
            buttonConfig.size.width = this._consoleMenuConfig.menuCellSize.width;
            buttonConfig.size.height = this._consoleMenuConfig.menuCellSize.height;
            buttonConfig.autoCenterPivot = true;
            buttonConfig.radioGroup = menuItem.radioGroup;
            buttonConfig.margin = this._consoleMenuConfig.menuCellMargin;
            buttonConfig.stringId = menuItem.stringId;
            if ( Utilities.exists( menuItem.postMessages ) ) {
                buttonConfig.postMessages = menuItem.postMessages.slice();
            }
            buttonConfig.postMessagesOver.push( DesktopConsoleMenu.MESSAGES.ConsoleMenuItemOver );
            buttonConfig.postMessagesOut.push( DesktopConsoleMenu.MESSAGES.ConsoleMenuItemOut );
            if ( Utilities.exists( menuItem.behaviors ) ) {
                buttonConfig.behaviors = menuItem.behaviors.slice();
            }

            if ( Utilities.exists( menuItem.radioGroup ) ) {
                button = new UIToggleButton( buttonConfig as UIToggleButtonConfig );
            } else {
                button = new UIButton( buttonConfig );
            }

            // Apply isVisible and isEnabled to actual button, after creation, to potentially trigger the on-change functionalities
            if ( Utilities.exists( menuItem.isVisible ) ) {
                button.isVisible = menuItem.isVisible;
            }
            if ( Utilities.exists( menuItem.isEnabled ) ) {
                button.isEnabled = menuItem.isEnabled;
            }

            this._menuItemsPanel.addChild( button );

            if ( this._consoleMenuConfig.flowPriority === UIFlowPriority.VERTICAL ) {
                this.size.height += this._consoleMenuConfig.menuCellSize.height;
                this._menuItemsPanel.size.height += this._consoleMenuConfig.menuCellSize.height;
            } else {
                this._menuItemsPanel.size.width += this._consoleMenuConfig.menuCellSize.width + buttonConfig.margin.left + buttonConfig.margin.right;
            }

            this._buttons.push( button );

            return button;
        }

        /**
         * Filters out any menu items that should not be shown as determined by their configuration.
         */
        private populateMenuItemDefinitions(): void {
            this._menuItems = [];
            for ( let item of this._consoleMenuConfig.menuItems ) {

                // Skip menu item if only allowed on mobile and game was launched on mobile
                if ( item.excludeOnMobile && DeviceCapabilities.basicDeviceType !== BasicDeviceType.DESKTOP ) {
                    continue;
                }

                // Skip menu item if it is system dependent and was not defined by the system
                if ( item.system && !this.menuItemDefinedBySystem( item ) ) {
                    continue;
                }

                // Skip menu item if it is the chevron and the chevron should not be included
                if ( item.id === BaseConsoleMenu.CHEVRON && !this._consoleMenuConfig.includeChevron ) {
                    continue;
                }

                // Include menu item if it has survived all conditional filtering
                this._menuItems.push( item );
            }
        }

        /**
         * Returns true if a item is allowed by the system by id.
         * @param item
         */
        private menuItemDefinedBySystem( item: IConsoleMenuItem ): boolean {
            let systemDefinitions = DataManager.getValue<Zen.Slots.ISystemMenuItem[]>( Zen.Slots.ClientData.MENU_OPTIONS );

            // Check if defined by system
            for ( let systemDefinition of systemDefinitions ) {
                if ( systemDefinition.id.toLowerCase() === item.id.toLowerCase() ) {
                    return true;
                }
            }

            // Check if custom dataKey is true
            if ( item.dataKey !== undefined ) {
                return Zen.DataManager.getValue( item.dataKey );
            }

            return false;
        }
    }
}