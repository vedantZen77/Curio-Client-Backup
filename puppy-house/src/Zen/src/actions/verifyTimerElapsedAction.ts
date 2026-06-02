module Zen {

    /**
     * An action which waits for a timer to elapse or already be elapsed before completing.
     * The name that you pass should be the name of a timer that has previously beed created with 
     * the execution of a TimerSecondsAction that you have passed false as the holdUntilComplete
     * optional parameter. Passing an unfamiliar name will result in an immediate completion of the action
     * with the assumption that timers that do not exist have already elapsed as a rule.
     */
    export class VerifyTimerElapsedAction extends BaseAction {

        private _name: string;
        private _heartBeat: number;

        /**
         * Creates a new TimeDelaySeconds action.
         * @param name The amount of time in seconds to wait.
         */
        public constructor( name: string ) {
            super();
            this._name = name;
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @param linkingObject The context from which linking should occur if this action requires it.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any, linkingObject?: IGameObject ): VerifyTimerElapsedAction {
            return new VerifyTimerElapsedAction( jsonConfiguration.name );
        }

        /**
         * Executes this action. This action is completed if and when the timer has elapsed.
         */
        public execute(): void {
            zenDiagnostics.debug( "VerifyTimerElapsedAction is waiting for: [" + this._name + "] timer to elapse..." );
            this._heartBeat = 1 / Engine.actualRenderFps;
            if ( !TimerManager.timerExists( this._name ) ) {
                this.complete();
            } else {
                setTimeout( this.heartbeatUpdate.bind( this ), this._heartBeat );
            }
        }

        /**
         * Completes this action.
         */
        public complete(): void {
            super.complete();
        }

        // This is like an update loop that only fires every _hearbeat until the timer has elapsed then stops firing.
        private heartbeatUpdate(): void {
            if ( !TimerManager.timerExists( this._name ) ) {
                this.complete();
            } else {
                setTimeout( this.heartbeatUpdate.bind( this ), this._heartBeat );
            }
        }
    }

    ActionManager.registerFactory( VerifyTimerElapsedAction.fromJson, "verifyTimerElapsed" );
}