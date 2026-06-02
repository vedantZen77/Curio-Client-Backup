module Zen.Slots {

    /**
     * Represents the configuration for an instance of the BindKeyToUIControlBehavior class.
     */
    export class BindKeyToUIControlBehaviorConfig extends BaseBehaviorConfig {

        /**
         * The key-code of the key that is pressed as a number such as 32 for the space bar
         */
        public keyCode: number;

        /**
         * (Optional) Conditions that must pass in order for the binding to run.
         * Dictionary Object - Key: Data Manager Property, Value: Required Data Manager Value
         */
        public conditions: Dictionary<string>;

        /**
         * When true the player must release the key before onDown fires again
         * When false, holding a key down spams the onDown function
         * Default: true
         */
        public bufferInput: boolean = true;

        /**
         * Messages to send when the keystroke is processed
         */
        public activationMessages: MessagePackage[];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.keyCode ) ) {
                this.keyCode = jsonConfiguration.keyCode;
            } else {
                throw new Zen.MissingConfigFieldError( this, this.name, "keyCode",
                    "Keycode {number} - code of the key that is pressed to trigger this behavior such as 32 for the space bar." );
            }
            if ( Utilities.exists( jsonConfiguration.conditions ) ) {
                this.conditions = jsonConfiguration.conditions;
            }
            if ( Utilities.exists( jsonConfiguration.bufferInput ) ) {
                this.bufferInput = jsonConfiguration.bufferInput;
            }

            if ( Utilities.exists( jsonConfiguration.activationMessages ) ) {
                this.activationMessages = MessagePackage.fromJsonArray( jsonConfiguration.activationMessages, MessagePostType.POST_PRIORITY );
            }
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new Zen.BehaviorFactory( BindKeyToUIControlBehaviorConfig, BindKeyToUIControlBehavior, "bindKeyToUIControl" ) );
}
