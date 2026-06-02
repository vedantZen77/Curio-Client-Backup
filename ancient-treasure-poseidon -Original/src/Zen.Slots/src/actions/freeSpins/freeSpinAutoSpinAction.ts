module Zen.Slots {

    /**
     * An action which, when executed, automatically performs the next free spin. This action completes immediately.
     */
    export class FreeSpinAutoPlayAction extends Zen.BaseAction {

        private _allowedStates: string[] = [];
        private _holdTime: number;

        /**
         * Constructs an instance of a slot AutoPlayAction.
         */
        public constructor( allowedStates: string[], holdTime?: number ) {
            super();

            this._allowedStates = allowedStates;
            this._holdTime = holdTime;

            /* DEBUG_START */
            this.debugParams = { allowedStates, holdTime };
            /* DEBUG_END */
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            const gameState: string = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            if (
                ( this._allowedStates === undefined ) ||
                ( this._allowedStates.indexOf( gameState ) !== -1 )
            ) {
                if ( this._holdTime > 0 ) {
                    Zen.TimerManager.startUniqueTimer( "FreeSpinAutoPlaySpin", this._holdTime, this.postGameStartRound.bind( this ) );
                } else {
                    this.postGameStartRound();
                }
            } else {
                this.complete();
            }
        }

        private postGameStartRound(): void {

            // Start the round automatically.
            Zen.Message.post( Zen.Slots.Messages.GAME_START_ROUND );

            this.complete();
        }
    }
}