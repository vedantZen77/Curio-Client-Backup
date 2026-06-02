/// <reference path="../../enums/gameStates.ts" />

module Game {

    /**
     * The base class action buillder for round completion handling.
     */
    export abstract class BaseFinishRoundActionBuilder extends Zen.BaseActionBuilder {

        /**
         * The info describing the completing round.
         */
        protected _roundContext: FinishRoundContext;

        /**
         * Constructs a new game state-based action builder which runs based on the provided {@link FinishRoundContext}.
         */
        public constructor( roundContext: FinishRoundContext ) {
            super();
            this._roundContext = roundContext;
        }

        /**
         * Destroys this action builder, unloading its resources..
         */
        public destroy(): void {
            super.destroy();
            this._roundContext = undefined;
        }

        /**
         * End of round handler for base game.
         */
        protected buildOnConditionsPass(): void {
        }
    }
}