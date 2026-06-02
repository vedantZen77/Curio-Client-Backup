module Zen {

    /**
     * Updates a UILabel's text with localized text.
     */
    export class SetUILabelLocalizedTextBehavior extends TriggerOnMessageBehavior {

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: SetUILabelLocalizedTextBehaviorConfig ) {
            super( config );
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            super.trigger( userData );

            ( this.owner as UILabel ).text = LocalizationManager.localizeString( userData );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new SetUILabelLocalizedTextBehavior( this._config as SetUILabelLocalizedTextBehaviorConfig );
        }
    }
}