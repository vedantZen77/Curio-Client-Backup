module Zen {

    /**
     * The base class for actions which may only partly execute then continue later. This is mainly the case for actions which trigger
     * branching within an {@link IActionSequencer} and may need to perform some logic before completing. The sequencer will call continute()
     * on the action to resume its execution after the branching logic has completed.
     */
    export abstract class YieldingAction extends BaseAction {

        /**
         * Continues execution of this action. This can be overriden by sub-classes to perform other operations before the action completes.
         */
        public proceed(): void {
            this.complete();
        }
    }
}