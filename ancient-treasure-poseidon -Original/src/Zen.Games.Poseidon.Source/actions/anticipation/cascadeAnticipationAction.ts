module Game {

    /**
     * If there is eligible anticipation, send the specified message to trigger the anticipation, then await the sequence completion.
     * Completes immediately if there is no anticipation result.
     */
    export class CascadeAnticipationAction extends Zen.BaseAction {

        private _triggerSuccessiveSymbolHit: boolean = false;
        private _cascadeIndex: number;

        /**
         * Builds a CascadeAnticipationAction
         * @param cascadeIndex The associated cascade index of this step
         */
        public constructor( cascadeIndex: number ) {
            super();
            this._cascadeIndex = cascadeIndex;
        }

        /**
         * Executes this action. Awaits anticipation completion, or completes immediately.
         */
        public execute(): void {
            let result = Zen.DataManager.getValue( Zen.Slots.GameData.ANTICIPATION_RESULT );
            if ( result === undefined ) {
                this.complete();
                return;
            }  
            
            // If we are in freespins it must be bonus anticipation, otherwise it is normal cascade anticipation
            const isInFreeSpins: boolean = Zen.DataManager.getValue( General.Data.IS_IN_FREESPINS );
            if ( isInFreeSpins ) {

                // Ensure this cascade is for the top reel. The explodePositions will have entries if this is true. If this is not true, exit.
                const bonusReelSpinResult: Zen.Slots.ISpinResult = GameUtilities.getBonusMatrixSpinResult();
                const cascade = bonusReelSpinResult.cascades[this._cascadeIndex];
                if ( cascade.explodePositions.length <= 0 ) {
                    this.complete();
                    return;
                }

                this.subscribe( Anticipation.Notifications.ON_BONUS_REEL_CASCADE_ANTICIPATION_COMPLETED, this.onAnticipationComplete.bind( this ) );
                this._triggerSuccessiveSymbolHit = this.didSuccessiveFeatureSymbolLand( cascade );
                Zen.Message.postPriority( Anticipation.Operations.DO_BONUS_REEL_CASCADE_ANTICIPATION );
            } else {
                this.subscribe( Anticipation.Notifications.ON_CASCADE_ANTICIPATION_COMPLETED, this.onAnticipationComplete.bind( this ) );
                Zen.Message.postPriority( Anticipation.Operations.DO_CASCADE_ANTICIPATION );
            }
        }

        // TODO FUTURE: It would have been nice to handle this with the anticipation analysis in the container. 
        // If there was a way to 'chain' the anticipation definitions it would make situations like this easy and with proper performance.
        // I.E. IF 'bonus reel anticipation' hits then analyze 'successive hit anticipation' for at least 1 hit.
        private didSuccessiveFeatureSymbolLand( cascade: Zen.Slots.ICascadeResult ): boolean {

            // search the current cascade. count the scatters and see if any there are any extra in the end state versus the start
            let startCount: number = 0;
            for ( const symbol of cascade.startState ) {
                if ( GameDataContainer.FEATURE_SYMBOL_NAMES.indexOf( symbol ) >= 0 ) {
                    startCount++;
                }
            }

            let endCount: number = 0;
            for ( const symbol of cascade.endState ) {
                if ( GameDataContainer.FEATURE_SYMBOL_NAMES.indexOf( symbol ) >= 0 ) {
                    endCount++;
                }
            }

            return endCount > startCount;
        }

        /**
         * Completes this action on completion of the anticipation sequence.
         * @param message The message signalling completion.
         */
        private onAnticipationComplete( message: Zen.IMessage ): boolean {

            if ( this._triggerSuccessiveSymbolHit ) {
                Zen.Message.postPriority( Anticipation.Notifications.ON_BONUS_REEL_CASCADE_ANTICIPATION_HIT );
            }
            this.complete();
            return true;
        }
    }
}