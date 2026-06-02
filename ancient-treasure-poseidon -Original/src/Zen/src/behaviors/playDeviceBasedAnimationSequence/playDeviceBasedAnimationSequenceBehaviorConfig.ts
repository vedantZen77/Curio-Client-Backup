module Zen {

    /**
     * Represents the configuration for an instance of the PlayDeviceBasedAnimationSequenceBehavior class.
     */
    export class PlayDeviceBasedAnimationSequenceBehaviorConfig extends BaseBehaviorConfig {

        /**
         * The animations to play on-load if loaded in desktop.
         */
        public desktop: string[];

        /**
         * The animations to play in mobile based on device state.
         */
        public mobile: {

            /**
             * The animations to play on-load if loaded in mobile.
             */
            initial?: string[];

            /**
             * The animations to play on-load if loaded in mobile landscape.
             */
            initialLandscape?: string[];

            /**
             * The animations to play on-load if loaded in mobile portrait.
             */
            initialPortrait?: string[];

            /**
             * The animations to play whenever switching from portrait to landscape after initial load.
             */
            landscape?: string[];

            /**
             * The animations to play whenever switching from landscape to portrait after initial load.
             */
            portrait?: string[];
        };

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.desktop === undefined && jsonConfiguration.mobile === undefined ) {
                throw new Error( "PlayDeviceBasedAnimationSequence requires either a 'desktop' string array or 'mobile' object " +
                    "defining which animations to play based on the device type." );
            }

            this.desktop = ArrayUtilities.wrapAsArray( jsonConfiguration.desktop );
            if ( jsonConfiguration.mobile !== undefined ) {
                this.mobile = {
                    initial: ArrayUtilities.wrapAsArray( jsonConfiguration.mobile.isDefault ),
                    initialLandscape: ArrayUtilities.wrapAsArray( jsonConfiguration.mobile.initialLandscape ),
                    initialPortrait: ArrayUtilities.wrapAsArray( jsonConfiguration.mobile.initialPortrait ),
                    landscape: ArrayUtilities.wrapAsArray( jsonConfiguration.mobile.landscape ),
                    portrait: ArrayUtilities.wrapAsArray( jsonConfiguration.mobile.portrait )
                };
            } else {
                this.mobile = {};
            }
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( PlayDeviceBasedAnimationSequenceBehaviorConfig,
        PlayDeviceBasedAnimationSequenceBehavior,
        "playDeviceBasedAnimationSequence" ) );
}