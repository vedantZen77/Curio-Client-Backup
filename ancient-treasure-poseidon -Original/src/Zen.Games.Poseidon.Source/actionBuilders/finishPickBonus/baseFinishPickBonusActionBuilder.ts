/// <reference path="../../enums/gameStates.ts" />

module Game {

    /**
     * The base class action builder for pick bonus completion handling.
     */
    export abstract class BaseFinishPickBonusActionBuilder extends Zen.BaseActionBuilder {

        /**
         * The info describing the completing bonus.
         */
        protected _roundContext: FinishBonusContext;

        /**
         * Constructs a new instance of this action builder.
         */
        public constructor( roundContext: FinishBonusContext ) {
            super();
            this._roundContext = roundContext;
        }

        /**
         * Destroys this action builder, unloading its resources.
         */
        public destroy(): void {
            super.destroy();
            this._roundContext = undefined;
        }
    }
}