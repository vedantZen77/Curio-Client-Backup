module Zen {

    /**
     * Updates a UILabel's text.
     */
    export class ResetRadioGroupBehavior extends ActivateOnMessageBehavior {

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: ResetRadioGroupBehaviorConfig ) {
            super( config );
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            super.trigger( userData );

            let uiToggleButton = this.owner as UIToggleButton;
            uiToggleButton.deselect( false );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new ResetRadioGroupBehavior( this._config as ResetRadioGroupBehaviorConfig );
        }
    }
}