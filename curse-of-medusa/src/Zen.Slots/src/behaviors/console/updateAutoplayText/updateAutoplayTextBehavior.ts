module Zen.Console {

    /**
     * Updates the autoplay count text.
     */
    export class UpdateAutoplayTextBehavior extends Zen.TriggerOnMessageBehavior {

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: UpdateAutoplayTextBehaviorConfig ) {
            super( config );
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            let parcel = userData as Zen.Slots.AutoPlaySpinInfo;
            let spinsMade = parcel.completedSpins;
            let spinsTotal = parcel.totalSpins;

            let label = this.owningGameObject as UILabel;
            if ( isFinite( spinsTotal ) && spinsTotal > 0 ) {
                label.text = spinsMade + "/" + spinsTotal;
            } else {
                label.text = spinsMade;
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new UpdateAutoplayTextBehavior( this._config as UpdateAutoplayTextBehaviorConfig );
        }
    }
}