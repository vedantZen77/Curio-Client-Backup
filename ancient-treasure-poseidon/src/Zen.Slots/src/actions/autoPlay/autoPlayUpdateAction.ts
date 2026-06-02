module Zen.Slots {

    /**
     * An action which, when executed, sends out an update of autoplay information.
     * This is typically used for the UI at the start of a spin.
     */
    export class AutoPlayUpdateAction extends Zen.BaseAction {

        private _allowedStates: string[];
        private _doIncrement: boolean;

        /**
         * Constructs an instance of an AutoPlayUpdateAction.
         * @param allowedStates The game states in which this action is allowed to run.
         * @param doIncrement Indicates if the count should be incremented by one from what the data manager provides.
         */
        public constructor( allowedStates: string[], doIncrement: boolean ) {
            super();

            this._allowedStates = allowedStates;
            this._doIncrement = doIncrement;

            /* DEBUG_START */
            this.debugParams = { doIncrement };
            /* DEBUG_END */
        }

        /**
         * Executes this action.
         */
        public execute(): void {

            const autoPlayActive: boolean = Boolean( Zen.DataManager.getValue( Zen.Slots.AutoPlayData.IS_ACTIVE ) );
            if ( autoPlayActive ) {
                const gameState: string = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
                if ( !this._allowedStates || ( this._allowedStates.indexOf( gameState ) >= 0 ) ) {

                    // Send a message out with the total spins and spins remaining.
                    const totalSpins: number = Number( Zen.DataManager.getValue( Zen.Slots.AutoPlayData.SPINS_TOTAL ) );
                    const completedSpins: number = Number( Zen.DataManager.getValue( Zen.Slots.AutoPlayData.SPINS_MADE ) );
                    let increment: number = this._doIncrement ? 1 : 0;
                    Zen.Message.postPriority( Zen.Slots.Messages.AUTOPLAY_SPIN_INFO, new Zen.Slots.AutoPlaySpinInfo( totalSpins, completedSpins + increment ) );
                }
            }

            this.complete();
        }
    }
}