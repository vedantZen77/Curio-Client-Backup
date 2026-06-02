module Zen.Console {

    /**
     * Represents the configuration for an instance of the BetDesktopPanel game object class.
     */
    export class BetPopupPanelConfig extends BasePopupPanelConfig {

        /**
         * Name of the scroll up button.
         */
        public scrollUpButtonName: string;

        /**
         * Name of the scroll down button.
         */
        public scrollDownButtonName: string;

        /**
         * Name of label
         */
        public betLabelName: string;

        /**
         * Name of the button grid content object.
         */
        public buttonGridName: string;

        /**
         * Amount to scroll when stepping. Default 120.
         */
        public scrollStepAmount: number = 120;

        /**
         * Number of bets needed before the bet scroll view will display. If -1, any number of bets
         * may exist and the bet scroll will display.
         */
        public numBetsNeededForBetScrollDisplay: number = -1;

        /**
         * Number of quick jump values in the bet pop-up panel. Default 4.
         */
        public numQuickJumpValues: number = 4;

        /** 
         * Replace this with height of scrollable content in JSON config file.
         */
        public displayHeight: number;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.scrollUpButtonName ) ) {
                this.scrollUpButtonName = jsonConfiguration.scrollUpButtonName;
            }

            if ( Utilities.exists( jsonConfiguration.scrollDownButtonName ) ) {
                this.scrollDownButtonName = jsonConfiguration.scrollDownButtonName;
            }

            if ( Utilities.exists( jsonConfiguration.scrollStepAmount ) ) {
                this.scrollStepAmount = Number( jsonConfiguration.scrollStepAmount );
            }

            if ( Utilities.exists( jsonConfiguration.betLabelName ) ) {
                this.betLabelName = jsonConfiguration.betLabelName;
            }

            if ( Utilities.exists( jsonConfiguration.buttonGridName ) ) {
                this.buttonGridName = jsonConfiguration.buttonGridName;
            }

            if ( Utilities.exists( jsonConfiguration.numBetsNeededForBetScrollDisplay ) ) {
                this.numBetsNeededForBetScrollDisplay = Number( jsonConfiguration.numBetsNeededForBetScrollDisplay );
            }

            if ( Utilities.exists( jsonConfiguration.numQuickJumpValues ) ) {
                this.numQuickJumpValues = Number( jsonConfiguration.numQuickJumpValues );
            }

            if ( Utilities.exists( jsonConfiguration.displayHeight ) ) {
                this.displayHeight = Number( jsonConfiguration.displayHeight );
            }
        }
    }

    // Register the factory for this config/object class.
    Zen.GameObjectManager.registerFactory( new Zen.GameObjectFactory( BetPopupPanelConfig, BetPopupPanel, "betPopupPanel" ) );
}