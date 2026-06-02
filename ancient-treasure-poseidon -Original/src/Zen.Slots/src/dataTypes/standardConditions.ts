module Zen.Slots {

    /**
     * Provides statically accessible lists of conditions for some commonly checked conditions.
     */
    export class StandardConditions {

        /**
         * Evaluates to true if either of the following conditions are met at evaluation time:
         *  - Quick spin is available and active.
         *  - Quick stop is available and was requested for the current spin.
         */
        public static readonly DO_QUICK_STOP_OR_QUICK_SPIN = new Zen.Evaluator(
            () => Zen.DataManager.getValue( Zen.Slots.GameData.DO_QUICK_STOP_OR_QUICK_SPIN )
        );
    }
}