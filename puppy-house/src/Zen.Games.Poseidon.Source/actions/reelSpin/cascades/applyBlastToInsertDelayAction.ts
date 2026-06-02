module Game {

    /**
     * Applies a configurable delay after blast/removal before cascade insert starts.
     * Uses turboDelayAfterBlastBeforeInsert when turbo is on (typically 0 to remove the gap),
     * otherwise delayAfterBlastBeforeInsert.
     */
    export class ApplyBlastToInsertDelayAction extends Zen.TimerSecondsAction {

        public constructor() {
            const isTurbo = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.DO_TURBO_SPIN ) === true
                || Zen.DataManager.getValue<boolean>( Game.General.Data.FORCED_TURBO_ACTIVE ) === true;
            const timings = GameDataContainer.timings;
            const duration = isTurbo
                ? ( timings && Zen.Utilities.exists( timings.turboDelayAfterBlastBeforeInsert ) ? timings.turboDelayAfterBlastBeforeInsert : 0 )
                : ( timings && Zen.Utilities.exists( timings.delayAfterBlastBeforeInsert ) ? timings.delayAfterBlastBeforeInsert : 0 );
            super( "BlastToInsertDelay", duration );
        }

        public execute(): void {
            if ( ( this._duration ?? 0 ) === 0 ) {
                this.complete();
            } else {
                super.execute();
            }
        }
    }
}
