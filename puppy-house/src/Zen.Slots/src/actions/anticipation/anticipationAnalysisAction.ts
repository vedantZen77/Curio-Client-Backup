module Zen.Slots {

    /**
     * Runs anticipation analysis, then sets the result inside the game model
     */
    export class AnticipationAnalysisAction extends Zen.BaseAction {
        private _context: Zen.Slots.AnticipationContext;

        /**
         * Creates a new AnticipationAnalysisAction instance.
         * @param group The configured group to use for anticipation analysis.
         * @param spinResult The result of the current spin.
         * @param cascadeIndex (Optional) The cascade index to analyze.  If not provided, anticipation analysis will analyze the initial reel stops.
         * @param symbolIndicesToEvaluate (Optional) The indices of the symbol cells within each group to evaluate for anticipation.
         * @param symbolListOverride (Optional) A list of symbols which should be analyzed against instead of those in the provided spin result.
         */
        public constructor( context: Zen.Slots.AnticipationContext ) {
            super();

            this._context = context;
            /* DEBUG_START */
            this.debugParams = context;
            /* DEBUG_END */
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            super.destroy();
            this._context = undefined;
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {
            let anticipationResult = Zen.DataManager.getValue<Zen.Dictionary<string[]>>( Zen.Slots.AnticipationData.STATE, this._context );
            if ( ( anticipationResult !== undefined ) && ( Object.keys( anticipationResult ).length === 0 ) ) {
                anticipationResult = undefined;
            }

            Zen.DataManager.setValue( GameData.ANTICIPATION_RESULT, anticipationResult );

            this.complete();
        }
    }
}