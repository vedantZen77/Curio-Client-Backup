module Game {

    /**
     * Plays trigger animations on feature trigger symbols.
     */
    export class PresentTriggerSequencesAction extends Zen.BaseAction {

        private _actions: Zen.IActionQueue;

        /**
         * Creates a new instance of this action.
         */
        public constructor() {
            super();

            this._actions = new Zen.ActionQueue( "PresentTriggerSequences" );

            /* DEBUG_START */
            this._actions.attachLogger( new Zen.ActionLogger( this._actions ) );
            /* DEBUG_END */
        }

        /**
         * Cleans up references held by this action.
         */
        public destroy(): void {
            super.destroy();
            if ( this._actions !== undefined ) {
                this._actions.clear();
                this._actions.destroy();
                this._actions = undefined;
            }
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            const spinResult = Zen.DataManager.getValue<Zen.Slots.ISpinResult>( Zen.Slots.SlotData.SPIN_RESULT );
            const triggerSequences = spinResult.triggerSequences ?? spinResult.cascades?.[spinResult.cascades.length - 1].triggerSequences;

            if ( !Zen.Utilities.exists( triggerSequences ) || triggerSequences.sequences.length === 0 ) {
                this.complete();
                return;
            }

            const triggerPositions = [].concat( ...triggerSequences.sequences.map( sequence => sequence.positions ) );

            this._actions.add( new SetIndexedSymbolsToAnimationStateAction(
                GameDataContainer.SYMBOL_MATRIX_NAME, Zen.Slots.SymbolAnimationStates.TRIGGER, triggerPositions
            ) );
            this._actions.add( new ApplyGameTimingAction( "triggerPresentationDuration" ) );
            this._actions.add( new Zen.CallbackAction( this.complete.bind( this ) ) );
            this._actions.execute();
        }

        /**
         * Skips this action. Does not trigger `complete` of this action.
         */
        public skip(): void {
            this._actions.skip();
            super.skip();
        }
    }
}