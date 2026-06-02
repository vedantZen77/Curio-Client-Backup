module Game {

    /**
     * Action to trigger the rich countup behavior at the correct time in the win presentation.
     * This variant counts both from and to values provided by the user.  However the from value
     * defaults to 0 if not explicitly provided.
     */
    export class StartWinCountupAction extends Zen.BaseAction implements IWinPresentationPhaseAction {
        private _startAmount: number;
        private _targetAmount: number;
        private _startMessage: string;

        /**
         * Identifier for the phase handled by this action.
         */
        public readonly phase: WinPresentation.Phase = WinPresentation.Phase.START_COUNTUP;

        /**
         * TRUE if this phase can be skipped.
         */
        public readonly canSkip: boolean = false;

        /**
         * Creates a new StartWinCountupAction.
         * @param targetAmount Final amount to end the countup at.
         * @param startAmount (Optional) Amount to begin the countup from.  Defaults to 0.
         * @param startMessage (Optional) Which message should be posted to start the countup. 
         */
        public constructor( targetAmount: number, startAmount: number = 0, startMessage: string = Zen.Slots.WinPresentationMessage.COUNT_UP_START ) {
            super();
            this._startAmount = startAmount;
            this._targetAmount = targetAmount;
            this._startMessage = startMessage;
        }

        /**
         * Executes this action.
         */
        public execute(): void {

            const activeBet = Zen.DataManager.getValue<number>( Zen.Slots.BetData.BET_SIZE );

            if ( this._targetAmount > 0 ) {
                Zen.Message.postPriority(
                    this._startMessage,
                    { activeBet, totalWin: this._targetAmount, startingValue: this._startAmount }
                );
            }

            this.complete();
        }
    }
}
