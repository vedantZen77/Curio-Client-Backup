namespace Zen.Slots.Jackpot {

    /**
     * Represents the configuration for Jackpot components.
     */
    export class JackpotComponentConfig extends BaseComponentConfig {

        /**
         * The fields required in this config.
         */
        private _requiredFields: string[] = ["awardConfig", "potAnimatorName", "animationConfig"];

        /**
         * The fields optional in this config.
         */
        private _optionalFields: string[] = ["isListening"];

        /**
         * [Optional] Configuration for jackpot tokens awarded by symbols
         */
        public tokenConfig: JackpotTokenConfig;

        /**
         * Configuration for the jackpot award presentation
         */
        public awardConfig: IJackpotAwardConfig;

        /**
         * Configuration for the animation names to be used by this component
         */
        public animationConfig: IJackpotAnimations;

        /**
         * The name of the animation component representing the jackpot or prize
         */
        public potAnimatorName: string;

        /**
         * [Optional] The messages which should be sent out by the jackpot components at various points in the presentation.
         */
        public messages: JackpotMessageConfig;

        /**
         * [Optional] Whether this component is listening to incoming messages.
         * TODO: Handle this properly in the core engine!
         */
        public isListening: boolean;

        /**
         * Populates this component's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveRequiredFields( jsonConfiguration, this._requiredFields );
            this.retrieveOptionalFields( jsonConfiguration, this._optionalFields );

            // Token config
            let config: any = jsonConfiguration.tokenConfig;
            if ( Utilities.exists( config ) ) {
                this.tokenConfig = new JackpotTokenConfig( ( this.name + ":TokenConfig" ), config );
            }

            // Message config
            config = jsonConfiguration.messages;
            if ( Utilities.exists( config ) ) {
                this.messages = new JackpotMessageConfig( config );
            }
        }
    }

    // Register the factory
    Zen.ComponentManager.registerFactory( new ComponentFactory( JackpotComponentConfig, JackpotComponent, "jackpotComponent" ) );
}