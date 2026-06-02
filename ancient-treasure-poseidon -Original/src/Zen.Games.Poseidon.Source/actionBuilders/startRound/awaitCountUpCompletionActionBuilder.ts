module Game {

    /**
     * Builds actions to wait for the countup to complete if it hasn't already.
     */
    export class AwaitCountUpCompletionActionBuilder extends Zen.BaseActionBuilder {

        /**
         * Stands up a new AwaitCountUpCompletionActionBuilder.
         */
        public constructor() {
            super();

            // This builder requires that the count up is currently running.
            this.addBuildConditions( new Zen.DataKeyEvaluator( Zen.Slots.WinPresentationData.COUNT_UP_ACTIVE, true ) );
        }

        /**
         * Handles building the appropriate actions to skip the running count up.
         */
        public buildOnConditionsPass(): void {

            // Ensure spin button is disabled, to await the ability to interact again.
            this.put( new Zen.Console.SpinButtonChangeStateAction( Zen.Console.SpinButtonStates.STATE_DISABLED ) );

            // Await the count up's completion.
            this.put( new Zen.MessageListenAction( Zen.Slots.WinPresentationMessage.COUNT_UP_DONE ) );
            this.put( new Zen.TimerSecondsAction( "CountUpHold", Zen.Engine.getConfigSetting( "winInterruptViaSpinHoldTime", 0.0 ) ) );
        }
    }
}
