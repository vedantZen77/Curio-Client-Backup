module Zen.Slots {

    /**
     * The FinishRoundTask is executed when a round has been started and a response has been received.
     * Usually the FinishRoundTask is responsible for stopping the reels and everything else from there on.
     */
    export abstract class BaseFinishRoundTask<TConfig extends BaseFinishRoundTaskConfig> extends Zen.BaseTask<TConfig> {

        /**
         * Creates a new BaseFinishRoundTask
         * @param config The configuration to use for this task.
         */
        public constructor( config: TConfig ) {
            super( config.name, config );
        }

        /**
         * Starts this task.
         * @param onComplete (required) Callback that can be invoked when this task has completed.
         */
        public abstract start( onComplete: Zen.BaseTaskCompleteCallback ): void;

        /**
         * Process a spin result's win presentation
         * @param featureName The current feature
         * @param spinResult The spin result
         * @param fromTransition TRUE if returning from a transition
         */
        protected abstract processWinPresentation( featureName: string, spinResult: Zen.Slots.ISpinResult, fromTransition: boolean ): void;

        /**
         * Gets the running win amount
         */
        // tslint:disable-next-line: naming-convention
        protected get runningWin(): number {
            return Zen.DataManager.getValue<number>( WinPresentationData.RUNNING_WIN );
        }

        /**
         * Sets the running win amount
         */
        // tslint:disable-next-line: naming-convention
        protected set runningWin( value: number ) {
            Zen.DataManager.setValue<number>( WinPresentationData.RUNNING_WIN, value );
        }

        /**
         * Gets the running total win amount
         */
        // tslint:disable-next-line: naming-convention
        protected get runningTotalWin(): number {
            return Zen.DataManager.getValue<number>( WinPresentationData.RUNNING_TOTAL_WIN );
        }

        /**
         * Sets the running total win amount
         */
        // tslint:disable-next-line: naming-convention
        protected set runningTotalWin( value: number ) {
            Zen.DataManager.setValue<number>( WinPresentationData.RUNNING_TOTAL_WIN, value );
        }
    }
}