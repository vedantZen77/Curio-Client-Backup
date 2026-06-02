module Zen.Console {

    /**
     * Disables the owner if the coin size is at its maximum valie.
     */
    export class DisableOnMinBetBehavior extends TriggerOnMessageBehavior {

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: DisableOnMinBetBehaviorConfig ) {
            super( config );
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {

            let control: UIControl = this.owner as UIControl;
            control.isEnabled = !DataManager.getValue( Zen.Slots.BetData.MIN_BET );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new DisableOnMinBetBehavior( this._config as DisableOnMinBetBehaviorConfig );
        }
    }
}