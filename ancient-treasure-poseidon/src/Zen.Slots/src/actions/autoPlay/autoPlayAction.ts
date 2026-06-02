module Zen.Slots {

    /**
     * An action which, when executed, checks to see if auto play is enabled and if it should continue. If it is, then it sends 
     * Zen.Slots.Messages.GAME_START_ROUND, which automatically starts the next round of
     * play. Otherwise, it does nothing. This action completes immediately.
     */
    export class AutoPlayAction extends Zen.BaseAction {

        private _allowedStates: string[] = [];
        private _holdTime: number;

        /**
         * Constructs an instance of an AutoPlayAction.
         * @param allowedStates The game states in which this action is allowed to run.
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
            const autoPlayActive: boolean = Boolean( Zen.DataManager.getValue( Zen.Slots.AutoPlayData.IS_ACTIVE ) );
            if (
                autoPlayActive &&
                (
                    ( this._allowedStates === undefined ) ||
                    ( this._allowedStates.indexOf( gameState ) !== -1 )
                )
            ) {
                if ( this._holdTime > 0 ) {
                    Zen.TimerManager.startUniqueTimer( "AutoPlaySpin", this._holdTime, this.postGameStartRound.bind( this ) );
                } else {
                    this.postGameStartRound();
                }
            } else {
                this.complete();
            }
        }

        private postGameStartRound(): void {
            const autoPlayActive: boolean = Boolean( Zen.DataManager.getValue( Zen.Slots.AutoPlayData.IS_ACTIVE ) );

            if ( autoPlayActive ) {
                const totalSpins: number = Number( Zen.DataManager.getValue( Zen.Slots.AutoPlayData.SPINS_TOTAL ) );
                const completedSpins: number = Number( Zen.DataManager.getValue( Zen.Slots.AutoPlayData.SPINS_MADE ) );
                Zen.Message.postPriority( Zen.Slots.Messages.AUTOPLAY_SPIN_INFO, new Zen.Slots.AutoPlaySpinInfo( totalSpins, completedSpins ) );

                // If "auto play until stop" is engaged,
                // VClient will return undefined for totalSpins (which gets converted to NaN above),
                // and DebugClient will return -1 for totalSpins
                let continueAutoPlay: boolean;
                if ( isNaN( totalSpins ) || totalSpins === -1 ) {
                    continueAutoPlay = true;
                } else {
                    const spinsRemaining = totalSpins - completedSpins;
                    continueAutoPlay = ( spinsRemaining > 0 );
                }

                if ( continueAutoPlay ) {
                    Zen.Message.post( Zen.Slots.Messages.GAME_START_ROUND );
                } else {
                    Zen.Message.post( Zen.Slots.AutoPlayMessage.COMPLETE );
                }
            }

            this.complete();
        }
    }
}