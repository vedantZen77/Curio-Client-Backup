module Zen.Console {

    /**
     * Configuration for the UISpinButton
     */
    export class UISpinButtonConfig extends UIButtonConfig {

        /**
         * The state machine that runs the button states
         * Optional:  The first dynamicStateMachine instance found will be used
         * if no name is given
         */
        public stateMachineName: string;

        /**
         * Populates this component's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.stateMachineName !== undefined ) {
                this.stateMachineName = jsonConfiguration.stateMachineName;
            }
        }
    }

    // Register the factory for this config/object class.
    Zen.GameObjectManager.registerFactory( new Zen.GameObjectFactory( UISpinButtonConfig, UISpinButton, "uiSpinButton" ) );
}