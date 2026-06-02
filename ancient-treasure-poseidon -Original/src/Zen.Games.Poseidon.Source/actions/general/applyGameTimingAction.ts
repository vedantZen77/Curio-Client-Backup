/// <reference path="../../enums/gameStates.ts" />

module Game {

    /**
     * Applies a timing delay from the IGameTiming dictionary. Accepts a timing key typed as keyof IGameTimings,
     * which enforces the parameter is a string matching one of the existing keys on {@link IGameTimings}.
     * 
     * If the given timing key doesn't exist or has a duration of 0, this action will automatically complete
     * when executed.
     */
    export class ApplyGameTimingAction extends Zen.TimerSecondsAction {

        private _interruptMessages: string[];

        /**
         * Constructs an instance of this action.
         * @param timingKey The key in IGameTimings to use for the delay time.
         * @param defaultValue (Optional) The value to use if the given timing key was not configured.
         *  Defaults to 0, meaning no delay will occur at all and this action will complete immediately.
         * @param interruptMessages (Optional) The message(s) which can interrupt this game time delay.
         *  Only used if the determined time delay is non-zero, but still not required in that scenario.
         */
        public constructor( timingKey: keyof IGameTimings, defaultValue: number = 0, interruptMessages?: string[] ) {
            super( timingKey, ( GameDataContainer.timings[timingKey] ?? defaultValue ) );
            this._interruptMessages = interruptMessages;
        }

        /**
         * Unloads resources held by this action.
         */
        public destroy(): void {
            this._interruptMessages = undefined;

            super.destroy();
        }

        /**
         * Executes the behavior of this action. This action completes immediately if the associated timing
         * key had a duration of 0 configured or wasn't configured at all.
         */
        public execute(): void {
            if ( ( this._duration ?? 0 ) === 0 ) {
                this.complete();
            } else {
                super.execute();
                this.subscribeAll( this._interruptMessages, () => { this.skip(); this.complete(); } );
            }
        }
    }
}