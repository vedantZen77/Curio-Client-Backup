module Zen.Console {

    /**
     * Represents the configuration for an instance of the BaseConsoleMenu game object class.
     */
    export class BaseConsoleMenuConfig extends UIPanelConfig {

        /**
         * The items populated within the menu.
         */
        public menuItems: IConsoleMenuItem[] = [];

        /**
         * Initial size of the menu prior to items being populated inside it.
         */
        public initialSize: Vector2;

        /**
         * The size of each cell within the menu.
         */
        public menuCellSize: Vector2;

        /**
         * The margin of each cell within the menu.
         */
        public menuCellMargin: UIMargin;

        /**
         * The cell offsets to account for the background graphics.
         */
        public menuCellOffset: Vector2;

        /**
         * Padding between the buttons and the background.
         */
        public padding: number;

        /**
         * Name of display component to use as the menu background.
         */
        public backgroundAsset: string;

        /**
         * If true, chevron will be included in menu.
         */
        public includeChevron: boolean;

        /**
         * Direction menu should grow.
         */
        public flowPriority: Zen.UIFlowPriority;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            // Menu items
            this.menuItems = jsonConfiguration.menuItems;

            // Initial background size
            this.initialSize = Vector2.fromJson( jsonConfiguration.initialSize );

            // Menu cell size
            this.menuCellSize = Vector2.fromJson( jsonConfiguration.menuCellSize );

            // Menu cell margin.
            this.menuCellMargin = new UIMargin();
            if ( Utilities.exists( jsonConfiguration.menuCellMargin ) ) {
                if ( Utilities.exists( jsonConfiguration.menuCellMargin.top ) ) {
                    this.menuCellMargin.top = jsonConfiguration.menuCellMargin.top;
                }
                if ( Utilities.exists( jsonConfiguration.menuCellMargin.right ) ) {
                    this.menuCellMargin.right = jsonConfiguration.menuCellMargin.right;
                }
                if ( Utilities.exists( jsonConfiguration.menuCellMargin.bottom ) ) {
                    this.menuCellMargin.bottom = jsonConfiguration.menuCellMargin.bottom;
                }
                if ( Utilities.exists( jsonConfiguration.menuCellMargin.left ) ) {
                    this.menuCellMargin.left = jsonConfiguration.menuCellMargin.left;
                }
            }

            // Padding
            this.padding = Number( jsonConfiguration.padding );

            // Background asset
            this.backgroundAsset = jsonConfiguration.backgroundAsset;

            // Include chevron flag
            this.includeChevron = Boolean( jsonConfiguration.includeChevron );

            // Direction
            this.flowPriority = jsonConfiguration.flowPriority;
        }
    }
}