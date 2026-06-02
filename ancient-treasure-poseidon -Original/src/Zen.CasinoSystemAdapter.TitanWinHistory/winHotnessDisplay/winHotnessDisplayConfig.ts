namespace Zen.CasinoSystemAdapter.WinHistory {

    /**
     * Represents the configuration for an instance of the WinHotnessDisplayBehavior class.
     */
    export class WinHotnessDisplayBehaviorConfig extends TriggerOnMessageBehaviorConfig {

        private _optionalFields: string[] = ["doTierTransitionMessages"];

        /**
         * The names of the win history displays to control.
         */
        public textConfigs: WinHotnessTextConfig[] = [];

        /**
         * (Optional) Messages which tell the hotness display to transition to a specific tier.
         * Expects a numeric parcel with which tier to transition to.
         * Assumes the message sender is authoritative and makes the switch whether or not the hotness data provider says the tier is hot.
         */
        public doTierTransitionMessages: string[];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            super.populateFromJson( jsonConfiguration );

            if ( !Utilities.existsAny( jsonConfiguration.textConfigs ) ) {
                throw new MissingConfigFieldError( this, this.name, "textConfigs" );
            }

            for ( const textConfig of jsonConfiguration.textConfigs ) {
                this.textConfigs.push( new WinHotnessTextConfig( textConfig ) );
            }

            this.retrieveOptionalFields( jsonConfiguration, this._optionalFields );
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory(
        new BehaviorFactory( WinHotnessDisplayBehaviorConfig, WinHotnessDisplayBehavior, "winHotnessDisplay" ) );
}