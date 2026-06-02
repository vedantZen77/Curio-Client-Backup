module Zen.Slots {

    /**
     * Represents the configuration for an instance of the SetBetTextBehavior class.
     */
    export class BindMessageToUIControlBehaviorConfig extends BaseBehaviorConfig {

        /**
         * A message code that simulates the ui control being pressed down
         */
        public downInputMessage: string;

        /**
         * A message code that simulates the ui control being released
         */
        public upInputMessage: string;

        /**
         * A message code that simulates the ui control being pressed down and then up (clicked)
         */
        public clickedInputMessage: string;

        /**
         * Input source name to use when sending input to the control from these messages
         */
        public sourceName: string;

        /**
         * (Optional) Conditions that must pass in order for the binding to run.
         * Dictionary Object - Key: Data Manager Property, Value: Required Data Manager Value
         */
        public conditions: Dictionary<string>;

        /**
         * When true the down message must be called before each up message to be detected
         * When false, the down message can be spammed
         * Default: true
         */
        public bufferInput: boolean = true;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.downInputMessage ) ) {
                this.downInputMessage = jsonConfiguration.downInputMessage;
            }
            if ( Utilities.exists( jsonConfiguration.upInputMessage ) ) {
                this.upInputMessage = jsonConfiguration.upInputMessage;
            }
            if ( Utilities.exists( jsonConfiguration.clickedInputMessage ) ) {
                this.clickedInputMessage = jsonConfiguration.clickedInputMessage;
            }
            if ( Utilities.exists( jsonConfiguration.conditions ) ) {
                this.conditions = jsonConfiguration.conditions;
            }
            if ( Utilities.exists( jsonConfiguration.bufferInput ) ) {
                this.bufferInput = jsonConfiguration.bufferInput;
            }
            if ( Utilities.exists( jsonConfiguration.sourceName ) ) {
                this.sourceName = jsonConfiguration.sourceName;
            } else {
                throw new MissingConfigFieldError( this, this.name, "sourceName",
                    "This is a name used to ID the source of input going to the uiControl" );
            }
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new Zen.BehaviorFactory( BindMessageToUIControlBehaviorConfig,
        BindMessageToUIControlBehavior, "bindMessageToUIControl" ) );
}
