module Zen {

    /**
     * An action which attempts to stop an active timer by name.  The named timer is only stopped if verified as being an active timer, to
     * avoid an unnecessary warning.  This action completes immediately, regardless of whether the named timer was active or not.
     */
    export class TimerStopAction extends BaseAction {

        private _name: string;

        /**
         * Creates a new TimerStopAction action.
         * @param name The name of the timer to attempt to stop.
         */
        public constructor( name: string ) {
            super();
            this._name = name;

            // Set debug params
            /* DEBUG_START */
            this.debugParams = name;
            /* DEBUG_END */
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @param linkingObject The context from which linking should occur if this action requires it.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any, linkingObject?: IGameObject ): TimerStopAction {
            return new TimerStopAction( jsonConfiguration.name );
        }

        /**
         * Executes this action and completes immediately.
         */
        public execute(): void {
            TimerManager.stopTimer( this._name );
            this.complete();
        }
    }

    ActionManager.registerFactory( TimerStopAction.fromJson, "stopTimer" );
}