module Zen {

    /**
     * An action which sets a given automation timer to the current time
     * when executed.
     */
    export class SetAutomationTimerAction extends BaseAction {

        private _timerName: string;

        /**
         * Sets the given automation timer to the current time when executed.
         * @param timerName The name of the timer to be set.
         */
        public constructor( timerName: string ) {
            super();
            this._timerName = timerName;

            // Set debug params
            /* DEBUG_START */
            this.debugParams = timerName;
            /* DEBUG_END */
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            DataManager.setValue<number>( AutomationProperties.TIMERS, TimeUtilities.currentTime, this._timerName );
            this.complete();
        }

    }
}