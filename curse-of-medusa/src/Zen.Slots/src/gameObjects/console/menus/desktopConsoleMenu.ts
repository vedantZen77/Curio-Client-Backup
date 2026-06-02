module Zen.Console {

    /**
     * The Console Menu for desktop.
     */
    export class DesktopConsoleMenu extends BaseConsoleMenu {

        private _desktopConsoleMenuConfig: DesktopConsoleMenuConfig;
        private _rolloutTimer: number;
        private _tooltip: UIPanel;
        private _tooltipVisibleCountdown: number = 0;

        /**
         * Creates a new instance of this game object using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: DesktopConsoleMenuConfig ) {
            super( config );

            // Save config
            this._desktopConsoleMenuConfig = config as DesktopConsoleMenuConfig;
        }

        /**
         * Clones this game object, standing it up with a fresh instance of it using the same configuration.
         * @returns The cloned instance.
         */
        public clone(): DesktopConsoleMenu {
            const clone = super.clone();
            return clone as DesktopConsoleMenu;
        }

        /**
         * Performs initialization and component linking operations.
         * @param components The dictionary of components to link against.
         * @param behaviors The dictionary of behaviors to link against.
         */
        public initialize( components: ComponentDictionary, behaviors: BehaviorDictionary ): void {
            super.initialize( components, behaviors );

            this.subscribe( DesktopConsoleMenu.MESSAGES.ShowConsoleMenu, this.onMenuShow.bind( this ) );
            this.subscribe( DesktopConsoleMenu.MESSAGES.ConsoleMenuItemOut, this.onMenuItemOut.bind( this ) );
            this.subscribe( DesktopConsoleMenu.MESSAGES.ConsoleMenuItemOver, this.onMenuItemOver.bind( this ) );
            this.subscribe( DesktopConsoleMenu.MESSAGES.ExpandConsoleMenu, this.onExpandConsoleMenu.bind( this ) );
            this.subscribe( DesktopConsoleMenu.MESSAGES.HideConsoleMenu, this.onHideConsoleMenu.bind( this ) );
        }

        /**
         * Preupdate
         */
        public preupdate(): void {
            super.preupdate();

            this._tooltip = this.getObject( this._desktopConsoleMenuConfig.tooltipName ) as UIPanel;

            this.showCollapsedState();
        }

        /**
         * Update routine.
         * @param dt
         */
        public update( dt: number ): void {
            super.update( dt );

            // Update tooltip border
            if ( this._tooltip.isVisible ) {
                this.updateTooltipBorder();

                if ( this._tooltipVisibleCountdown > 0 ) {
                    this._tooltipVisibleCountdown--;
                } else {
                    this._tooltip.alpha = 1;
                }
            }
        }

        /**
         * Expand button clicked.
         * @param msg
         */
        private onExpandConsoleMenu( msg: IMessage ): boolean {
            this.showExpandedState();
            return true;
        }

        /**
         * Expand button clicked.
         * @param msg
         */
        private onHideConsoleMenu( msg: IMessage ): boolean {

            // Ensure any previous tooltip is not showing when the menu is next opened
            this._tooltip.isVisible = false;

            return true;
        }

        /**
         * Menu shown.
         * @param msg
         */
        private onMenuShow( msg: IMessage ): boolean {
            let itemDefinitions = this._consoleMenuConfig.menuItems;
            let extendedCount = 0;

            for ( let i = 0; i < this._buttons.length; i++ ) {
                if ( itemDefinitions[i].extended === true ) {
                    extendedCount++;
                }
            }

            if ( extendedCount <= this._desktopConsoleMenuConfig.extraCountNeededForChevron ) {
                this.showExpandedState();
            } else {
                this.showCollapsedState();
            }

            return true;
        }

        /**
         * Menu item rolled over.
         * @param msg
         */
        private onMenuItemOver( msg: IMessage ): boolean {
            const uiEvent = ( msg.parcel as UIMouseEvent );

            // Retrieve references
            let control = Zen.Entities.zenIds[uiEvent.zenId] as UIControl;
            let tooltipLabel = this._tooltip.getObject( this._desktopConsoleMenuConfig.tooltipLabelName ) as UILabel;

            // Show control tooltip if it exists
            if ( Utilities.exists( control.stringId ) ) {

                // Position tooltip
                this._tooltip.transform.position.y = control.transform.position.y + this._desktopConsoleMenuConfig.tooltipOffsetY;
                this._tooltip.transform.position.y -= this._menuItemsPanel.size.height;
                this._tooltip.isVisible = true;
                this._tooltip.alpha = 0;
                this._tooltipVisibleCountdown = 1;

                // Set localized tooltip text
                tooltipLabel.text = LocalizationManager.getString( control.stringId );
            }

            return true;
        }

        /**
         * Updates the tooltip border size.
         */
        private updateTooltipBorder(): void {
            let tooltipLabel = this._tooltip.getObject( this._desktopConsoleMenuConfig.tooltipLabelName ) as UILabel;
            let thickness = this._desktopConsoleMenuConfig.tooltipBorderThickness;
            this._tooltip.size.width = tooltipLabel.size.width + ( thickness * 2 );
            this._tooltip.size.height = tooltipLabel.size.height + ( thickness * 2 );

            this.invalidate();
        }

        /**
         * Menu item rolled out.
         * @param msg
         */
        private onMenuItemOut( msg: IMessage ): boolean {
            clearTimeout( this._rolloutTimer );
            this._rolloutTimer = window.setTimeout( this.handleRolloutTimeout.bind( this ), this._desktopConsoleMenuConfig.tooltipHideTimeout );
            return true;
        }

        /**
         * Menu item rolled out (timeout).
         */
        private handleRolloutTimeout(): void {
            let isOver: boolean = false;
            for ( let menuItem of this._menuItemsPanel.content.children ) {
                let item = menuItem as UIControl;
                if ( item.isOver && item.isEnabled && Utilities.exists( item.stringId ) ) {
                    isOver = true;
                    break;
                }
            }

            if ( !isOver ) {
                this._tooltip.isVisible = false;
            }
        }

        /**
         * Shows the menu in its collapsed state.
         */
        private showCollapsedState(): void {
            let itemDefinitions = this._menuItems;
            let itemCount = itemDefinitions.length;

            for ( let i = 0; i < this._buttons.length; i++ ) {
                if ( itemDefinitions[i].extended === true ) {
                    this._buttons[i].isVisible = false;
                    itemCount--;
                } else if ( itemDefinitions[i].id === BaseConsoleMenu.CHEVRON ) {
                    this._buttons[i].isVisible = true;
                } else if ( !this._buttons[i].isVisible ) {
                    itemCount--;
                }
            }

            this._menuItemsPanel.size.height = this._desktopConsoleMenuConfig.menuCellSize.y * itemCount;
            this._menuItemsPanel.size.height += this._desktopConsoleMenuConfig.padding * 2;
            this._menuItemsPanel.transform.position.y = -this._menuItemsPanel.size.height;

            this._menuItemsPanel.updateHitArea();
            this._menuItemsPanel.invalidate();
            this.invalidate();
        }

        /**
         * Shows the menu in its expanded state.
         */
        private showExpandedState(): void {
            let itemDefinitions = this._menuItems;
            let itemCount = 0;

            for ( let i = 0; i < this._buttons.length; i++ ) {
                if ( itemDefinitions[i].extended === true ) {
                    this._buttons[i].isVisible = true;
                    itemCount++;
                } else if ( itemDefinitions[i].id === BaseConsoleMenu.CHEVRON ) {
                    this._buttons[i].isVisible = false;
                } else if ( this._buttons[i].isVisible ) {
                    itemCount++;
                }
            }

            this._menuItemsPanel.size.height = this._desktopConsoleMenuConfig.menuCellSize.y * itemCount;
            this._menuItemsPanel.size.height += this._desktopConsoleMenuConfig.padding * 2;
            this._menuItemsPanel.transform.position.y = -this._menuItemsPanel.size.height;

            this._menuItemsPanel.updateHitArea();
            this._menuItemsPanel.invalidate();
            this.invalidate();
        }
    }
}