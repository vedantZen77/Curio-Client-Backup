module Zen.Slots {

    /**
     * Represents the configuration for an instance of the KeyPressToQuickStopBehavior class.
     */
    export class KeyPressToQuickStopBehaviorConfig extends Zen.BaseBehaviorConfig {

        /** The keycode that can be pressed to trigger quick stop */
        public keyCode: number;

        /** The conditions that must be valid to allow the key press to trigger quick stop */
        public conditionsForKeyPress: Zen.Dictionary<boolean>;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Zen.Utilities.exists( jsonConfiguration.keyCode ) ) {
                this.keyCode = Number( jsonConfiguration.keyCode );
            } else {
                throw new Zen.MissingConfigFieldError( this, this.name, "keyCode" );
            }

            if ( Zen.Utilities.exists( jsonConfiguration.conditionsForKeyPress ) ) {
                this.conditionsForKeyPress = jsonConfiguration.conditionsForKeyPress;
            } else {
                throw new Zen.MissingConfigFieldError( this, this.name, "conditionsForKeyPress" );
            }

        }
    }

    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( KeyPressToQuickStopBehaviorConfig,
        KeyPressToQuickStopBehavior, "keyPressToQuickStopBehavior" ) );
}