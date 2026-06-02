module Zen {

    /**
     * Represents the configuration for an instance of the DisplaySymbolContent game object class.
     */
    export class DisplaySymbolContentConfig extends GameObjectConfig {

        /**
         * The configured animation states for this symbol.
         */
        public animationStates: Zen.Dictionary<Zen.Dictionary<string>> = {};

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            // Animation states
            if ( Utilities.exists( jsonConfiguration.animationStates ) ) {
                this.animationStates = jsonConfiguration.animationStates;

                // Ensure that a "static" state has been defined. All other states are optional.
                if ( !Utilities.exists( this.animationStates.static ) ) {
                    throw new Error( "DisplaySymbolContentConfig : `animationStates` must contain the `static` state." );
                }
            } else {
                throw new Error( "DisplaySymbolContentConfig : `animationStates` is a required field." );
            }
        }
    }

    Zen.GameObjectManager.registerFactory( new Zen.GameObjectFactory( DisplaySymbolContentConfig, DisplaySymbolContent, "displaySymbolContent" ) );
}