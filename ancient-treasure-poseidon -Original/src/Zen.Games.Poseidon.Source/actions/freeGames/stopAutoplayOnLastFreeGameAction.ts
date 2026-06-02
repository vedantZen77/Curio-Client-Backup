module Game {

    /**
     * Checks if the current Free Games offer has only one spin remaining and autoplay is active.  If both are true then this action
     * stops autoplay.  Otherwise it completes immediately.  This action is intended for starting new rounds, when that one spin
     * remaining can be assumed spun.  This covers an edge case where back to back Free Games offers do not show the rubbish bin
     * appropriately.
     */
    export class StopAutoplayOnLastFreeGameAction extends Zen.BaseAction {

        /**
         * Check free games and, conditionally, stop autoplay.
         */
        public execute(): void {

            const isAutoplayActive = Zen.DataManager.getValue<boolean>( Zen.Slots.AutoPlayData.IS_ACTIVE );
            const currentFreeGameOffer = Zen.Slots.FreeGamesUtilities.getCurrentOffer();

            if ( isAutoplayActive && Zen.Utilities.exists( currentFreeGameOffer ) && currentFreeGameOffer.gamesRemaining <= 1 ) {
                Zen.Message.postPriority( Zen.Slots.AutoPlayMessage.STOP );
            }

            this.complete();
        }
    }
}
