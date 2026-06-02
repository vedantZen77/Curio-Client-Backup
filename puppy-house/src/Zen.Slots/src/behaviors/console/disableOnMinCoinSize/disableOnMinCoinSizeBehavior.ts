module Zen.Console {

    /**
     * Disables the owner if the coin size is at its maximum valie.
     */
    export class DisableOnMinCoinSizeBehavior extends TriggerOnMessageBehavior {

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: DisableOnMinCoinSizeBehaviorConfig ) {
            super( config );
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {

            let control: UIControl = this.owner as UIControl;
            let coinSizeIndex: number = DataManager.getValue( Zen.Slots.BetData.COIN_SIZE_INDEX );

            control.isEnabled = coinSizeIndex !== 0;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new DisableOnMinCoinSizeBehavior( this._config as DisableOnMinCoinSizeBehaviorConfig );
        }
    }
}