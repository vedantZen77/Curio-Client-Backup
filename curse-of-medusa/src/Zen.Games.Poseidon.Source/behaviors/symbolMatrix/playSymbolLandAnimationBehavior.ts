module Game {

    /**
     * Plays the symbol land animations for the attached cells of the SymbolMatrixSpinAnimator upon message receipt.
     * Requires SymbolMatrixSpinAnimator to be passed as the userData
     */
    export class PlaySymbolLandAnimationBehavior extends Zen.TriggerOnMessageBehavior {

        /**
         * Casted config
         */
        protected _config: PlaySymbolLandAnimationBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: PlaySymbolLandAnimationBehaviorConfig ) {
            super( config );
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {

            const animator = userData as Zen.Slots.SymbolMatrixSpinAnimator;

            for ( let cell of animator.attachedCells ) {
                let symbol: Zen.Slots.IDisplaySymbol = cell.getSymbol();

                // Set the animation state.
                symbol.setAnimationState( this._config.landSymbolAnim );
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new PlaySymbolLandAnimationBehavior( this._config as PlaySymbolLandAnimationBehaviorConfig );
        }
    }
}