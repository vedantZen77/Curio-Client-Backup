module Zen.Console {

    /**
     * Mobile console menu.
     */
    export class MobileConsoleMenu extends BaseConsoleMenu {

        /**
         * Clones this game object, standing it up with a fresh instance of it using the same configuration.
         * @returns The cloned instance.
         */
        public clone(): MobileConsoleMenu {
            const clone = super.clone();
            return clone as MobileConsoleMenu;
        }

        /**
         * Control layout functionality that only occurs when the control is visible in the display hierarchy.
         */
        protected layoutWhenVisible(): void {
            let iconCount = this._menuItemsPanel.content.children.length;

            // Calculate width based on potentially configured margins.
            let cellMargin = 0;
            if ( Utilities.exists( this._consoleMenuConfig.menuCellMargin ) ) {
                cellMargin = this._consoleMenuConfig.menuCellMargin.left + this._consoleMenuConfig.menuCellMargin.right;
            }
            const cellWidth = this._consoleMenuConfig.menuCellSize.width + cellMargin;
            this._menuItemsPanel.size.width = cellWidth * iconCount;

            super.layoutWhenVisible();
        }
    }
}